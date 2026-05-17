# backend/models/ecc.py

def encode_repetition(bits, times=3):
    """
    Takes a list of bits [0, 1...] and repeats each bit 'times' times.
    Example: [1, 0] -> [1, 1, 1, 0, 0, 0]
    This is the data "armor" applied before hiding.
    """
    encoded = []
    for b in bits:
        encoded.extend([b] * times)
    return encoded

def decode_repetition(bits, times=3):
    """
    Takes a list of repeated bits and finds the majority vote for each chunk.
    Example [1, 1, 0, 0, 0, 1] -> [1, 0]
    This is the data "repair" applied after extraction.
    """
    decoded = []
    for i in range(0, len(bits), times):
        # Grab a chunk of 3 bits (e.g., [1, 1, 0])
        chunk = bits[i:i+times]
        
        # Skip any weird trailing bits that don't fit the 3x pattern
        if not chunk or len(chunk) != times:
            continue

        # Mathematical Majority Vote:
        # If the sum is 2 or 3, the intended bit was 1. 
        # If the sum is 0 or 1, the intended bit was 0.
        vote = sum(chunk) / len(chunk)
        if vote >= 0.5:
            decoded.append(1)
        else:
            decoded.append(0)
            
    return decoded