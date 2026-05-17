import os
import torch
import torch.nn as nn
import torch.optim as optim
from torchvision import datasets, transforms
from torch.utils.data import DataLoader
from models.ganstego import AdvancedGenerator, AdvancedDecoder, AdvancedDiscriminator

def calculate_ber(extracted_msg, true_msg):
    """Calculates the Bit Error Rate. 0.0 means perfect extraction."""
    rounded_msg = torch.round(extracted_msg)
    errors = torch.abs(rounded_msg - true_msg)
    return errors.mean().item()

def polish():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"🚀 Starting 5-Epoch Polish Run on: {device}")

    # 1. Dataset Setup
    transform = transforms.Compose([
        transforms.Resize(128),
        transforms.ToTensor(),
        transforms.Normalize((0.5, 0.5, 0.5), (0.5, 0.5, 0.5))
    ])
    
    # FIX: Added download=True back in just to be safe
    dataset = datasets.STL10(root='./data', split='unlabeled', download=True, transform=transform)
    dataloader = DataLoader(dataset, batch_size=32, shuffle=True, num_workers=2) 

    # 2. Initialize Models
    gen = AdvancedGenerator().to(device)
    dec = AdvancedDecoder().to(device)
    disc = AdvancedDiscriminator().to(device)

    # 3. Load the "Rebel" Brain
    save_path = 'models/final_ganstego.pth'
    if os.path.exists(save_path):
        print("🧠 Loading the brain for polishing...")
        checkpoint = torch.load(save_path, weights_only=True)
        gen.load_state_dict(checkpoint['generator'])
        dec.load_state_dict(checkpoint['decoder'])
        disc.load_state_dict(checkpoint['discriminator'])
    else:
        print("⚠️ Model not found! Aborting Polish Run.")
        return

    # 4. Optimizers & Loss (Lower LR for careful fine-tuning)
    opt_g = optim.Adam(list(gen.parameters()) + list(dec.parameters()), lr=0.0001, betas=(0.5, 0.999)) 
    opt_d = optim.Adam(disc.parameters(), lr=0.0001, betas=(0.5, 0.999))
    
    criterion_bce = nn.BCEWithLogitsLoss()
    criterion_mse = nn.MSELoss()

    epochs = 5 
    best_avg_ber = 1.0 

    for epoch in range(epochs):
        # FIX: Track the running totals for the whole epoch
        total_epoch_ber = 0.0
        total_epoch_img_loss = 0.0
        
        for i, (imgs, _) in enumerate(dataloader):
            real_imgs = imgs.to(device)
            b_size = real_imgs.size(0)
            
            messages = torch.round(torch.rand(b_size, 256)).to(device)
            real_labels = torch.ones(b_size, 1).to(device)
            fake_labels = torch.zeros(b_size, 1).to(device)

            # ==========================================
            # TRAIN DISCRIMINATOR
            # ==========================================
            opt_d.zero_grad()
            stego_imgs = gen(real_imgs, messages)
            
            d_loss_real = criterion_bce(disc(real_imgs), real_labels)
            d_loss_fake = criterion_bce(disc(stego_imgs.detach()), fake_labels)
            d_loss = d_loss_real + d_loss_fake
            d_loss.backward()
            opt_d.step()

            # ==========================================
            # TRAIN GENERATOR & DECODER
            # ==========================================
            opt_g.zero_grad()
            
            g_loss_adv = criterion_bce(disc(stego_imgs), real_labels)
            g_loss_image = criterion_mse(stego_imgs, real_imgs)
            
            image_damage = torch.randn_like(stego_imgs) * 0.01
            extracted = dec(stego_imgs + image_damage)
            dec_loss = criterion_mse(extracted, messages)
            
            # The Balanced Math
            g_loss = g_loss_adv + (g_loss_image * 15) + (dec_loss * 15)
            g_loss.backward()
            opt_g.step()

            # Add to running totals
            current_ber = calculate_ber(extracted, messages)
            total_epoch_ber += current_ber
            total_epoch_img_loss += g_loss_image.item()

            if i % 200 == 0:
                print(f"Epoch [{epoch+1}/{epochs}] Batch [{i}/{len(dataloader)}] | "
                      f"Img Loss: {g_loss_image.item():.4f} | Dec Loss: {dec_loss.item():.4f} | "
                      f"BER: {current_ber:.4f}")

        # ==========================================
        # TRUE STATISTICAL SAVE LOGIC
        # ==========================================
        # Calculate true averages for the entire 100,000 images
        avg_ber = total_epoch_ber / len(dataloader)
        avg_img_loss = total_epoch_img_loss / len(dataloader)
        
        print(f"--- End of Epoch {epoch+1} | TRUE AVG BER: {avg_ber:.4f} | TRUE AVG IMG LOSS: {avg_img_loss:.4f} ---")
        
        # Strict Save Rule: Must beat best BER AND have excellent overall image quality
        if avg_ber < best_avg_ber and avg_img_loss < 0.005:
            best_avg_ber = avg_ber
            print(f"🌟 Strict Requirements Met! Saving mathematically perfect model... 🌟\n")
            torch.save({
                'generator': gen.state_dict(),
                'decoder': dec.state_dict(),
                'discriminator': disc.state_dict()
            }, save_path)
        elif avg_ber < best_avg_ber:
            print(f"⚠️ BER improved to {avg_ber:.4f}, BUT Img Loss ({avg_img_loss:.4f}) is too high. Rejected save to prevent waffles.\n")

    print("🎉 Polishing Complete! The AI is officially locked down.")

if __name__ == "__main__":
    polish()