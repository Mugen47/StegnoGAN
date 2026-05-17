import torch
import torch.nn as nn

class AdvancedGenerator(nn.Module):
    """
    The Encoder (128x128): Hides a 256-bit message inside an image.
    Uses perfect power-of-2 scaling to eliminate pixel misalignment.
    """
    def __init__(self):
        super(AdvancedGenerator, self).__init__()
        
        # Expand 256 bits into a full 128x128 spatial map
        self.msg_embedding = nn.Sequential(
            nn.Linear(256, 128 * 128),
            nn.LeakyReLU(0.2)
        )
        
        # Encoder
        self.enc1 = nn.Sequential(nn.Conv2d(4, 32, 3, padding=1), nn.LeakyReLU(0.2))
        self.pool1 = nn.MaxPool2d(2) # 128 -> 64
        
        self.enc2 = nn.Sequential(nn.Conv2d(32, 64, 3, padding=1), nn.LeakyReLU(0.2))
        self.pool2 = nn.MaxPool2d(2) # 64 -> 32
        
        self.enc3 = nn.Sequential(nn.Conv2d(64, 128, 3, padding=1), nn.LeakyReLU(0.2))
        self.pool3 = nn.MaxPool2d(2) # 32 -> 16
        
        self.enc4 = nn.Sequential(nn.Conv2d(128, 256, 3, padding=1), nn.LeakyReLU(0.2))
        self.pool4 = nn.MaxPool2d(2) # 16 -> 8
        
        # Bottleneck
        self.bottleneck = nn.Sequential(nn.Conv2d(256, 256, 3, padding=1), nn.LeakyReLU(0.2))
        
        # Decoder (with skip connections)
        self.up4 = nn.ConvTranspose2d(256, 256, 2, stride=2) # 8 -> 16
        self.dec4 = nn.Sequential(nn.Conv2d(512, 128, 3, padding=1), nn.LeakyReLU(0.2))
        
        self.up3 = nn.ConvTranspose2d(128, 128, 2, stride=2) # 16 -> 32
        self.dec3 = nn.Sequential(nn.Conv2d(256, 64, 3, padding=1), nn.LeakyReLU(0.2))
        
        self.up2 = nn.ConvTranspose2d(64, 64, 2, stride=2) # 32 -> 64
        self.dec2 = nn.Sequential(nn.Conv2d(128, 32, 3, padding=1), nn.LeakyReLU(0.2))
        
        self.up1 = nn.ConvTranspose2d(32, 32, 2, stride=2) # 64 -> 128
        self.dec1 = nn.Sequential(nn.Conv2d(64, 32, 3, padding=1), nn.LeakyReLU(0.2))
        
        self.final_conv = nn.Sequential(nn.Conv2d(32, 3, 1), nn.Tanh())

    def forward(self, image, message):
        msg_map = self.msg_embedding(message).view(-1, 1, 128, 128)
        x = torch.cat([image, msg_map], dim=1)
        
        e1 = self.enc1(x)
        e2 = self.enc2(self.pool1(e1))
        e3 = self.enc3(self.pool2(e2))
        e4 = self.enc4(self.pool3(e3))
        
        b = self.bottleneck(self.pool4(e4))
        
        d4 = self.dec4(torch.cat([self.up4(b), e4], dim=1))
        d3 = self.dec3(torch.cat([self.up3(d4), e3], dim=1))
        d2 = self.dec2(torch.cat([self.up2(d3), e2], dim=1))
        d1 = self.dec1(torch.cat([self.up1(d2), e1], dim=1))
        
        return self.final_conv(d1)


class AdvancedDecoder(nn.Module):
    """
    The Extractor: Recovers the 256-bit message from the 128x128 stego image.
    """
    def __init__(self):
        super(AdvancedDecoder, self).__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 32, 3, padding=1, stride=2),   # 128 -> 64
            nn.LeakyReLU(0.2), nn.BatchNorm2d(32),
            nn.Conv2d(32, 64, 3, padding=1, stride=2),  # 64 -> 32
            nn.LeakyReLU(0.2), nn.BatchNorm2d(64),
            nn.Conv2d(64, 128, 3, padding=1, stride=2), # 32 -> 16
            nn.LeakyReLU(0.2), nn.BatchNorm2d(128),
            nn.Conv2d(128, 256, 3, padding=1, stride=2),# 16 -> 8
            nn.LeakyReLU(0.2), nn.BatchNorm2d(256),
            nn.Conv2d(256, 512, 3, padding=1, stride=2),# 8 -> 4
            nn.LeakyReLU(0.2), nn.BatchNorm2d(512)
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(512 * 4 * 4, 512),
            nn.LeakyReLU(0.2),
            nn.Linear(512, 256),
            nn.Sigmoid()
        )

    def forward(self, stego_image):
        return self.classifier(self.features(stego_image))


class AdvancedDiscriminator(nn.Module):
    """
    The Critic: Detects if an image has a hidden message.
    """
    def __init__(self):
        super(AdvancedDiscriminator, self).__init__()
        self.model = nn.Sequential(
            nn.Conv2d(3, 64, 3, stride=2, padding=1),   # 128 -> 64
            nn.LeakyReLU(0.2),
            nn.Conv2d(64, 128, 3, stride=2, padding=1), # 64 -> 32
            nn.BatchNorm2d(128), nn.LeakyReLU(0.2),
            nn.Conv2d(128, 256, 3, stride=2, padding=1),# 32 -> 16
            nn.BatchNorm2d(256), nn.LeakyReLU(0.2),
            nn.Conv2d(256, 512, 3, stride=2, padding=1),# 16 -> 8
            nn.BatchNorm2d(512), nn.LeakyReLU(0.2),
            nn.Flatten(),
            nn.Linear(512 * 8 * 8, 1)
        )

    def forward(self, image):
        return self.model(image)
    



def text_to_bits(text, max_len=32):
    """
    Translates a human text message into a 256-bit PyTorch tensor.
    """
    # 1. Truncate text if it's longer than 32 characters
    text = text[:max_len]
    
    # 2. Convert each character to its 8-bit binary string (e.g., 'j' -> '01101010')
    binary_string = ''.join(format(ord(char), '08b') for char in text)
    
    # 3. Pad with zeros until we hit exactly 256 bits
    padded_binary = binary_string.ljust(max_len * 8, '0')
    
    # 4. Convert to a list of floats (0.0 or 1.0) and then to a PyTorch tensor
    bits_list = [float(bit) for bit in padded_binary]
    return torch.tensor(bits_list)


def bits_to_text(bits_tensor):
    """
    Translates the neural network's raw output back into human text.
    Filters out garbage characters to ensure clean output.
    """
    # 1. Flatten the output and move to CPU
    bits = bits_tensor.detach().cpu().flatten()
    
    # 2. Threshold the raw probabilities (e.g., 0.8 becomes 1, 0.2 becomes 0)
    binary_list = [1 if bit > 0.5 else 0 for bit in bits]
    
    text = ""
    # 3. Process the bits in chunks of 8 (one byte/character at a time)
    for i in range(0, len(binary_list), 8):
        byte = binary_list[i:i+8]
        
        # Stop reading if we hit an empty byte (this was our padding)
        if sum(byte) == 0:
            break
            
        # Convert the 8 bits back to a decimal number, then to a character
        char_code = int(''.join(map(str, byte)), 2)
        
        # Security check: Only add normal, printable keyboard characters (ASCII 32 to 126)
        # This completely prevents that weird ##!#!!# garbage from printing!
        if 32 <= char_code <= 126:
            text += chr(char_code)
            
    return text




    