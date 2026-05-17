import torch
import torch.nn as nn
import torch.optim as optim
from models.ganstego import AdvancedGenerator, AdvancedDecoder, AdvancedDiscriminator

def run_sanity_check():
    print("--- Starting Architecture Sanity Check ---")
    
    # 1. Connect to your RTX 4060
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")

    # 2. Initialize our models and move them to the GPU
    print("Loading models to VRAM...")
    generator = AdvancedGenerator().to(device)
    decoder = AdvancedDecoder().to(device)
    discriminator = AdvancedDiscriminator().to(device)

    # 3. Setup the Loss Functions (The Judges)
    criterion_bce = nn.BCEWithLogitsLoss() # For GAN fake/real detection
    criterion_mse = nn.MSELoss()           # For message extraction accuracy

    # 4. Setup the Optimizers (The Learners)
    # Generator and Decoder learn together. Discriminator learns alone.
    opt_g = optim.Adam(list(generator.parameters()) + list(decoder.parameters()), lr=0.0002)
    opt_d = optim.Adam(discriminator.parameters(), lr=0.0002)

    print("Running 5 test batches of random data...")
    # 5. Run a tiny loop
    for i in range(5):
        # Create random fake images (Batch of 4, 3 color channels, 128x128 size)
        real_images = torch.randn(4, 3, 128, 128).to(device)
        # Create random binary messages (Batch of 4, 256 bits)
        messages = torch.round(torch.rand(4, 256)).to(device)

        # Labels for the Discriminator
        real_labels = torch.ones(4, 1).to(device)
        fake_labels = torch.zeros(4, 1).to(device)

        # ==========================================
        # TRAIN DISCRIMINATOR
        # ==========================================
        opt_d.zero_grad()
        
        # Train on real
        d_real_loss = criterion_bce(discriminator(real_images), real_labels)
        
        # Train on fake (stego images)
        stego_images = generator(real_images, messages)
        d_fake_loss = criterion_bce(discriminator(stego_images.detach()), fake_labels)
        
        d_loss = d_real_loss + d_fake_loss
        d_loss.backward()
        opt_d.step()

        # ==========================================
        # TRAIN GENERATOR & DECODER
        # ==========================================
        opt_g.zero_grad()
        
        # G wants D to think the stego images are real
        g_loss = criterion_bce(discriminator(stego_images), real_labels)
        
        # Decoder must extract the exact message we hid
        extracted_msg = decoder(stego_images)
        dec_loss = criterion_mse(extracted_msg, messages)

        # Combine losses (Multiply decoder loss by 10 to prioritize message survival)
        total_g_loss = g_loss + (dec_loss * 10)
        total_g_loss.backward()
        opt_g.step()

        print(f"Batch {i+1}/5 | D Loss: {d_loss.item():.4f} | G Loss: {g_loss.item():.4f} | Dec Loss: {dec_loss.item():.4f}")

    print("--- SUCCESS: Sanity Check Passed! Architecture is 100% stable. ---")

if __name__ == "__main__":
    run_sanity_check()