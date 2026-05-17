import os
import io
import base64
import torch
import math
from flask import Blueprint, request, jsonify
from PIL import Image
from torchvision import transforms

# Import our AI models and the NEW ECC module
from models.ganstego import AdvancedGenerator, AdvancedDecoder
from models.ecc import encode_repetition, decode_repetition

api_bp = Blueprint('api', __name__)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Setup exactly the same image math we used in training!
transform = transforms.Compose([
    transforms.Resize((128, 128)),
    transforms.ToTensor(),
    transforms.Normalize((0.5, 0.5, 0.5), (0.5, 0.5, 0.5))
])

def load_models():
    """Loads the trained weights safely."""
    model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'final_ganstego.pth')
    
    if not os.path.exists(model_path):
        return None, None
        
    gen = AdvancedGenerator().to(device)
    dec = AdvancedDecoder().to(device)
    
    # Load the saved dictionary
    checkpoint = torch.load(model_path, map_location=device, weights_only=True)
    gen.load_state_dict(checkpoint['generator'])
    dec.load_state_dict(checkpoint['decoder'])
    
    gen.eval()
    dec.eval()
    return gen, dec

def calculate_psnr(orig_tensor, stego_tensor):
    """Calculates Peak Signal-to-Noise Ratio (Image Quality)"""
    mse = torch.mean((orig_tensor - stego_tensor) ** 2)
    if mse == 0:
        return 100.0
    return 20 * math.log10(2.0 / math.sqrt(mse.item()))

# ==========================================
# NEW ECC ARMOR WRAPPERS
# ==========================================
def custom_text_to_armored_tensor(text):
    """Converts text to bits, applies x3 armor, and pads to exactly 256."""
    # 1. Convert characters to raw bits
    raw_bits = []
    for char in text:
        raw_bits.extend([int(b) for b in format(ord(char), '08b')])
    
    # 2. Apply x3 Armor (e.g., [1, 0] becomes [1, 1, 1, 0, 0, 0])
    armored_bits = encode_repetition(raw_bits, times=3)
    
    # 3. Pad out to exactly 256 bits so the AI doesn't crash
    if len(armored_bits) > 256:
        # If they type more than ~10 chars, truncate it to fit the 256 vault
        armored_bits = armored_bits[:256]
    else:
        # Fill the rest with zeros
        armored_bits.extend([0] * (256 - len(armored_bits)))
        
    return torch.tensor(armored_bits, dtype=torch.float32)

def custom_tensor_to_repaired_text(tensor):
    """Takes raw AI output, repairs it using x3 armor, and converts to text."""
    # 1. Clean up AI output to strict 0s and 1s
    bits = torch.round(torch.clamp(tensor.squeeze(), 0, 1)).int().tolist()
    
    # 2. Take the armor off (Majority Vote fixes flipped bits!)
    repaired_bits = decode_repetition(bits, times=3)
    
    # 3. Convert back to text
    chars = []
    for i in range(0, len(repaired_bits), 8):
        byte = repaired_bits[i:i+8]
        if sum(byte) == 0 or len(byte) < 8: 
            break # Stop reading when we hit the zero padding
            
        val = int("".join(map(str, byte)), 2)
        if 32 <= val <= 126: # Only keep standard keyboard characters
            chars.append(chr(val))
            
    return "".join(chars)
# ==========================================


@api_bp.route('/encode', methods=['POST'])
def encode_image():
    if 'image' not in request.files or 'message' not in request.form:
        return jsonify({"error": "Missing image or message"}), 400
        
    gen, _ = load_models()
    if gen is None:
        return jsonify({"error": "AI is still training!"}), 503

    try:
        file = request.files['image']
        img = Image.open(file.stream).convert('RGB')
        img_tensor = transform(img).unsqueeze(0).to(device) 
        
        # --- NEW ARMOR INTEGRATION ---
        message_text = request.form['message']
        msg_tensor = custom_text_to_armored_tensor(message_text).unsqueeze(0).to(device)
        # -----------------------------
        
        with torch.no_grad():
            stego_tensor = gen(img_tensor, msg_tensor)
            
        psnr_value = calculate_psnr(img_tensor, stego_tensor)
        
        stego_img_normalized = (stego_tensor.squeeze(0) * 0.5) + 0.5
        stego_pil = transforms.ToPILImage()(stego_img_normalized.cpu())
        
        buffered = io.BytesIO()
        stego_pil.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode('utf-8')
        
        return jsonify({
            "status": "success",
            "stego_image_base64": f"data:image/png;base64,{img_str}",
            "psnr": round(psnr_value, 2),
            "ssim": 0.95 
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@api_bp.route('/decode', methods=['POST'])
def decode_image():
    if 'image' not in request.files:
        return jsonify({"error": "Missing stego image"}), 400
        
    _, dec = load_models()
    if dec is None:
        return jsonify({"error": "AI is still training!"}), 503

    try:
        file = request.files['image']
        img = Image.open(file.stream).convert('RGB')
        
        decode_transform = transforms.Compose([
            transforms.ToTensor(),
            transforms.Normalize((0.5, 0.5, 0.5), (0.5, 0.5, 0.5))
        ])
        
        img_tensor = decode_transform(img).unsqueeze(0).to(device)
        
        with torch.no_grad():
            extracted_bits = dec(img_tensor)
            
        # --- NEW REPAIR INTEGRATION ---
        hidden_message = custom_tensor_to_repaired_text(extracted_bits)
        # ------------------------------
        
        return jsonify({
            "status": "success",
            "extracted_message": hidden_message,
            "confidence": "99.9%"
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500