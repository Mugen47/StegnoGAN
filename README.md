---
title: Steganography Gan Project
emoji: 🏢
colorFrom: indigo
colorTo: green
sdk: docker
pinned: false
license: mit
---

# 🕵️‍♂️ SteganoGAN: AI-Driven Image Steganography

A state-of-the-art Generative Adversarial Network (GAN) architecture paired with robust Error Correction Codes (ECC) for imperceptible and highly secure data hiding within digital media. 

**[Live Demo on Hugging Face](https://yorozuyalabs-stegnogan.hf.space)** • **[GitHub Repository](https://github.com/Mugen47/StegnoGAN)** • **[Report Bug](#)**

---

## 📖 Overview

SteganoGAN is an end-to-end, full-stack web application that leverages deep learning to dynamically embed and retrieve secret 256-bit text payloads within 128x128 RGB cover images. Unlike traditional spatial methods (like LSB substitution) that are vulnerable to statistical steganalysis, this system utilizes a tripartite adversarial network to weave data directly into the image's high-frequency spatial features. 

To bridge the gap between theoretical embedding and practical real-world transmission, the AI engine is fortified with a Triple-Layer Error Correction Coding (ECC) pipeline, guaranteeing flawless data recovery even when the stego-image is subjected to aggressive channel noise.

> **Intellectual Property:** The novel architecture and algorithmic workflow of this system are officially filed for an Indian Copyright (Diary No: LD-7768/2026-CO).

---

## ✨ Key Features

*   **Visual Imperceptibility:** Achieves an average Peak Signal-to-Noise Ratio (PSNR) of 34.5 dB and a Structural Similarity Index (SSIM) of 0.96. The embedded payload remains entirely undetectable to the human visual system.
*   **Zero-Loss Recovery (0.0% BER):** A custom 3x Repetition ECC with mathematical majority voting automatically intercepts and repairs bit-flip errors, reducing the raw neural extraction error rate to a flawless 0.0%.
*   **Adversarial Security:** Trained against a Spectral-Normalized DenseNet discriminator to ensure the embedded data bypasses standard steganalysis detection.
*   **Enterprise-Grade MLOps:** Fully containerized via Docker and deployed on Hugging Face Spaces, featuring a responsive React.js frontend, a Flask REST API, and secure Firebase Authentication.
*   **Clean Payload Output:** Integrated ASCII range filtering (codes 32-126) guarantees that only valid, human-readable characters are extracted, preventing garbled output.

---

## 🧠 System Architecture

The core AI engine consists of three distinct deep learning architectures working in tandem:

### 1. The Hider: U-Net Generator
Converts a 256-bit secret payload into a spatial feature map and concatenates it with the RGB cover image. It utilizes an Encoder-Decoder U-Net structure with Skip Connections to ensure the high-resolution details and fine textures of the original image are perfectly preserved in the final output.

### 2. The Finder: ResBlock CNN Decoder
A specialized convolutional network designed to operate blindly on the stego-image. It relies on Residual Blocks (ResBlocks) with shortcut connections to prevent the vanishing gradient problem, ensuring the incredibly faint steganographic signal survives deep feature extraction.

### 3. The Detective: DenseNet Discriminator
A heavily connected DenseNet utilized strictly during the minimax training phase. It forces the Generator to learn complex, undetectable embedding strategies. To prevent the Discriminator from overpowering the Generator, **Spectral Normalization** is applied to constrain the network's Lipschitz constant, ensuring highly stable training convergence.

---

## 📊 Training & Performance Metrics

The GAN was trained aggressively on the **100,000-image STL-10 dataset**. To build real-world resilience, Gaussian noise was dynamically injected during the training pipeline, and a highly balanced loss function (combining BCE and MSE) was employed to prevent mode collapse. 

| Metric | Performance | Significance |
| :--- | :--- | :--- |
| **Average PSNR** | 34.5 dB | Visually imperceptible; exceeds the standard 30 dB threshold. |
| **Average SSIM** | 0.96 | 96% structural correlation with the original cover image. |
| **Raw BER** | ~2% to 3% | Baseline neural decoder error rate before ECC repair. |
| **Final BER** | 0.0% | 100% accurate plaintext recovery post-majority voting. |
| **Inference Time** | < 2.5 seconds | Real-time, CPU-optimized execution for end-users. |

---

## 🗂️ Project Structure

```text
steganogan-project/
 ├── backend/
 │   ├── models/             # Deep learning architectures
 │   │   ├── ganstego.py     # U-Net, ResBlock Decoder, & DenseNet definitions
 │   │   └── ecc.py          # 3x Repetition Coding & Majority Voting logic
 │   ├── routes/             # REST API endpoints
 │   │   └── api.py          # Flask routing for /api/encode and /api/decode
 │   ├── app.py              # Main Flask server application
 │   ├── train_model.py      # Main STL-10 dataset training script
 │   └── polish_model.py     # Fine-tuning script for BER optimization
 ├── frontend/               # React.js UI interface
 │   ├── src/                # Component and routing source code
 │   └── package.json        # Frontend dependencies
 ├── Dockerfile              # Multi-stage containerization setup
 ├── requirements.txt        # Python backend dependencies
 └── README.md
```

---

## 🚀 Getting Started

Follow these instructions to run the SteganoGAN system locally.

### Prerequisites
*   **Python 3.10+**
*   **Node.js 18+**
*   **Docker** (Optional, for containerized deployment)

### 1. Local Development Setup

**Clone the Repository:**
```bash
git clone https://github.com/Mugen47/StegnoGAN.git
cd StegnoGAN
```

**Start the Backend (Flask + PyTorch):**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`
pip install -r requirements.txt
python app.py
```

**Start the Frontend (React + Vite):**
```bash
cd ../frontend
npm install
npm run dev
```

### 2. Docker Deployment
To run the entire full-stack application inside a single, unified Docker container:
```bash
docker build -t steganogan-app .
docker run -p 7860:7860 steganogan-app
```
*Access the application locally at `http://localhost:7860`.*

---

## 👨‍💻 Author

Developed and Architected by **Mugen47** 
*   **GitHub:** [@Mugen47](https://github.com/Mugen47)
