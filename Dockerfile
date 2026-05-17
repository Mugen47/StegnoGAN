# --- Stage 1: Build the React Frontend ---
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# --- Stage 2: Setup the Python Backend & Serve ---
FROM python:3.10-slim
WORKDIR /app

# Install Node.js in the final container so we can serve the frontend easily
RUN apt-get update && apt-get install -y curl && \
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && \
    apt-get install -y nodejs && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt

# Global installation of a simple static file server proxy
RUN npm install -g serve

# Copy backend code and the compiled frontend build
COPY backend/ ./backend
COPY --from=frontend-builder /app/frontend/build ./frontend-build

# Expose the standard Hugging Face port
EXPOSE 7860

# Start both the Flask API and the frontend wrapper
CMD python backend/app.py & serve -s frontend-build -l 7860