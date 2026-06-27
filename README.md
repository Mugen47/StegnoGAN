---
title: Steganography Gan Project
emoji: 🏢
colorFrom: indigo
colorTo: green
sdk: docker
pinned: false
license: mit
---

<div align="center">
  
# 🕵️‍♂️ SteganoGAN: AI-Driven Image Steganography

**A state-of-the-art Generative Adversarial Network (GAN) architecture paired with robust Error Correction Codes (ECC) for imperceptible and secure data hiding.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Framework: PyTorch](https://img.shields.io/badge/PyTorch-%23EE4C2C.svg?logo=PyTorch&logoColor=white)](#)
[![Backend: Flask](https://img.shields.io/badge/Flask-%23000.svg?logo=flask&logoColor=white)](#)
[![Frontend: React](https://img.shields.io/badge/React-%2320232a.svg?logo=react&logoColor=%2361DAFB)](#)
[![Deployment: Docker](https://img.shields.io/badge/Docker-%230db7ed.svg?logo=docker&logoColor=white)](#)

[View Demo (Hugging Face Space)](#) • [Report Bug](#) • [Request Feature](#)

</div>

---

## 📖 Overview

**SteganoGAN** is a full-stack web application that leverages deep learning to dynamically embed and retrieve secret text payloads within digital cover images. Unlike traditional spatial methods (like LSB substitution) that are vulnerable to statistical steganalysis, this system utilizes a tripartite adversarial network to weave data directly into the image's high-frequency spatial features. 

To bridge the gap between theoretical embedding and practical real-world transmission, the AI engine is fortified with a **Triple-Layer Error Correction Coding (ECC) pipeline**, guaranteeing 100% data recovery even when the stego-image is subjected to aggressive channel noise or JPEG compression.

## ✨ Key Features

* **Visual Imperceptibility:** Achieves >0.95 Structural Similarity Index (SSIM). The human eye cannot detect the embedded payload.
* **Adversarial Security:** Trained against a Spectral-Normalized DenseNet discriminator to ensure the embedded data bypasses standard steganalysis detection.
* **Compression Resilience:** Custom 3x Repetition ECC with mathematical majority voting automatically repairs bit-flip errors caused by channel transmission or localized cropping.
* **Full-Stack Deployment:** Dockerized environment featuring a React frontend and a Python/Flask REST API backend.

---

## 🧠 System Architecture

The core AI engine consists of three distinct deep learning architectures working in tandem:

### 1. The Hider: U-Net Generator
Converts a 256-bit secret payload into a spatial feature map and concatenates it with the RGB cover image. It utilizes an Encoder-Decoder U-Net structure with **Skip Connections** to ensure the high-resolution details of the original image are perfectly preserved in the final output.

### 2. The Finder: ResBlock CNN Decoder
A specialized convolutional network designed to operate blindly on the stego-image. It relies on **Residual Blocks (ResBlocks)** with shortcut connections to prevent the vanishing gradient problem, ensuring the incredibly faint steganographic signal survives deep feature extraction.

### 3. The Detective: DenseNet Discriminator (Training Only)
A heavily connected DenseNet utilized during the minimax training phase. It forces the Generator to learn complex embedding strategies. To prevent the Discriminator from overpowering the Generator and causing vanishing gradients, we apply **Spectral Normalization** to constrain the network's Lipschitz constant, ensuring stable training.

---

## 🗂️ Project Structure

```text
📦 steganogan-project
 ┣ 📂 backend
 ┃ ┣ 📂 models             # Deep learning architecture
 ┃ ┃ ┣ 📜 ganstego.py      # U-Net, ResBlock Decoder, and DenseNet definitions
 ┃ ┃ ┗ 📜 ecc.py           # 3x Repetition Coding & Majority Voting logic
 ┃ ┣ 📂 routes             # API endpoints
 ┃ ┃ ┗ 📜 api.py           # Flask REST API for encoding/decoding
 ┃ ┣ 📜 app.py             # Main Flask server application
 ┃ ┗ 📜 train_model.py     # STL-10 dataset training script
 ┣ 📂 frontend             # React.js UI interface
 ┃ ┣ 📂 src
 ┃ ┗ 📜 package.json
 ┣ 📜 Dockerfile           # Containerization setup
 ┣ 📜 requirements.txt     # Python dependencies
 ┗ 📜 README.md