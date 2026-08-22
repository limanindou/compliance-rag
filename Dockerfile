# Use an official lightweight Python image optimized for ML workloads
FROM python:3.10-slim

# Set working directory inside the container
WORKDIR /app

# Install system dependencies required for building python packages & sqlite (needed for Chroma)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    git \
    && rm -rf /var/lib/apt/lists/*

# Upgrade pip
RUN pip install --no-cache-dir --upgrade pip

# Copy and install requirements first (to leverage Docker layer caching)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Set environment variables for Hugging Face caching
ENV PYTHONUNBUFFERED=1
ENV HF_HOME=/app/.cache/huggingface

# OPTIONAL: Download the model weights during the build so they are baked into the image
# (If it's a gated model like Gemma, you can pass your token via docker build --build-arg HF_TOKEN=your_token)
ARG HF_TOKEN
RUN python -c "from huggingface_hub import snapshot_download; snapshot_download('google/gemma-2-2b-it', token='$HF_TOKEN')"

# Copy the source code directory into the container
COPY src/ ./src/

# Copy the pre-generated vector database into the container 
COPY vector_db/ ./vector_db/

# Expose the FastAPI application port
EXPOSE 8000

# Command to run the FastAPI application using Uvicorn
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]