FROM python:3.11-slim

WORKDIR /app

# System audio library required by soundfile / librosa
RUN apt-get update && apt-get install -y --no-install-recommends \
    libsndfile1 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements-deploy.txt .
RUN pip install --no-cache-dir -r requirements-deploy.txt

COPY backend/ ./backend/
COPY acoustic_classifier.keras .

# Matplotlib cache dir in writable location (important for HF Spaces non-root user)
ENV MPLCONFIGDIR=/tmp/matplotlib

EXPOSE 7860

CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-7860}"]
