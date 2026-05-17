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

def train():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"🚀 Starting True Balanced Training on: {device}")
    print("📊 Terminal Dashboard Enabled: Monitoring ALL Losses\n")

    # 1. Dataset Setup (Resizing 96x96 to 128x128 for perfect matrix math)
    transform = transforms.Compose([
        transforms.Resize(128),
        transforms.ToTensor(),
        transforms.Normalize((0.5, 0.5, 0.5), (0.5, 0.5, 0.5))
    ])
    
    print("Downloading/Loading 100,000 STL-10 Images...")
    dataset = datasets.STL10(root='./data', split='unlabeled', download=True, transform=transform)
    dataloader = DataLoader(dataset, batch_size=32, shuffle=True, num_workers=2) 

    # 2. Initialize Models (Fresh Start!)
    gen = AdvancedGenerator().to(device)
    dec = AdvancedDecoder().to(device)
    disc = AdvancedDiscriminator().to(device)

    # 3. Optimizers & Loss
    opt_g = optim.Adam(list(gen.parameters()) + list(dec.parameters()), lr=0.0002, betas=(0.5, 0.999))
    opt_d = optim.Adam(disc.parameters(), lr=0.0002, betas=(0.5, 0.999))
    
    criterion_bce = nn.BCEWithLogitsLoss()
    criterion_mse = nn.MSELoss()

    epochs = 20 
    best_avg_ber = 1.0 

    os.makedirs('models', exist_ok=True)

    for epoch in range(epochs):
        # Tracking true averages for the entire epoch
        total_d_real = 0.0
        total_d_fake = 0.0
        total_g_adv = 0.0
        total_g_img = 0.0
        total_dec = 0.0
        total_ber = 0.0
        
        for i, (imgs, _) in enumerate(dataloader):
            real_imgs = imgs.to(device)
            b_size = real_imgs.size(0)
            
            messages = torch.round(torch.rand(b_size, 256)).to(device)
            real_labels = torch.ones(b_size, 1).to(device)
            fake_labels = torch.zeros(b_size, 1).to(device)

            # ==========================================
            # TRAIN DISCRIMINATOR (The Critic)
            # ==========================================
            opt_d.zero_grad()
            stego_imgs = gen(real_imgs, messages)
            
            d_loss_real = criterion_bce(disc(real_imgs), real_labels)
            d_loss_fake = criterion_bce(disc(stego_imgs.detach()), fake_labels)
            d_loss = d_loss_real + d_loss_fake
            d_loss.backward()
            opt_d.step()

            # ==========================================
            # TRAIN GENERATOR & DECODER (The Artist & The Cryptographer)
            # ==========================================
            opt_g.zero_grad()
            
            g_loss_adv = criterion_bce(disc(stego_imgs), real_labels)
            g_loss_image = criterion_mse(stego_imgs, real_imgs)
            
            # 1% PNG Survival Armor
            image_damage = torch.randn_like(stego_imgs) * 0.01
            extracted = dec(stego_imgs + image_damage)
            dec_loss = criterion_mse(extracted, messages)
            
            # The Balanced Math
            g_loss = g_loss_adv + (g_loss_image * 15) + (dec_loss * 15)
            g_loss.backward()
            opt_g.step()

            # ==========================================
            # METRICS UPDATES
            # ==========================================
            current_ber = calculate_ber(extracted, messages)
            
            total_d_real += d_loss_real.item()
            total_d_fake += d_loss_fake.item()
            total_g_adv += g_loss_adv.item()
            total_g_img += g_loss_image.item()
            total_dec += dec_loss.item()
            total_ber += current_ber

            # The Terminal Dashboard
            if i % 200 == 0:
                print(f"E[{epoch+1}/{epochs}] B[{i}/{len(dataloader)}] | "
                      f"Critic: [Real:{d_loss_real.item():.4f} Fake:{d_loss_fake.item():.4f}] | "
                      f"Gen: [Adv:{g_loss_adv.item():.4f} Img:{g_loss_image.item():.4f}] | "
                      f"Dec Loss: {dec_loss.item():.4f} | BER: {current_ber:.4f}")

        # ==========================================
        # TRUE STATISTICAL SAVE LOGIC
        # ==========================================
        num_batches = len(dataloader)
        avg_img = total_g_img / num_batches
        avg_ber = total_ber / num_batches
        
        print(f"\n--- End of Epoch {epoch+1} Summary ---")
        print(f"TRUE AVG Img Loss: {avg_img:.4f} | TRUE AVG BER: {avg_ber:.4f}")
        
        # Strict Save Rule: Must beat best BER AND have perfect image quality (< 0.005)
        if avg_ber < best_avg_ber and avg_img < 0.005:
            best_avg_ber = avg_ber
            print(f"🌟 PERFECT STATS MET! Overwriting models/final_ganstego.pth with new brain 🌟\n")
            torch.save({
                'generator': gen.state_dict(),
                'decoder': dec.state_dict(),
                'discriminator': disc.state_dict()
            }, 'models/final_ganstego.pth')
        elif avg_img >= 0.005:
            print(f"⚠️ REJECTED: BER was {avg_ber:.4f}, but Img Loss ({avg_img:.4f}) is too high (Waffle Protection Active).\n")
        else:
            print(f"ℹ️ NO SAVE: BER ({avg_ber:.4f}) did not beat the best score ({best_avg_ber:.4f}).\n")

    print("🎉 Training Complete! Your AI is officially locked down and balanced.")

if __name__ == "__main__":
    train()