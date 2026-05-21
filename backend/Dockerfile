FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first (layer caching)
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code from root
COPY agents/ ./agents/
COPY data/ ./data/
COPY backend/ ./backend/

# Create directories
RUN mkdir -p /app/backend/static/tts /app/data/tracking /app/data/receipts

# Cloud Run uses PORT environment variable
ENV PORT=8080
EXPOSE 8080

# PYTHONPATH to ensure modules are found correctly
ENV PYTHONPATH=/app

CMD exec uvicorn backend.main:app \
    --host 0.0.0.0 \
    --port ${PORT} \
    --workers 2 \
    --loop asyncio \
    --timeout-keep-alive 30
