# backend/preprocessing.py
# ---------------------------------------------------------------------------
# Audio loading and mel-spectrogram feature extraction.
# Used by both the training pipeline (file-based) and the inference endpoint
# (bytes-based).  All signal-processing constants are imported from config.py
# so parameter changes propagate everywhere automatically.
# ---------------------------------------------------------------------------

import base64
import io
from typing import Union

import librosa
import matplotlib
matplotlib.use("Agg")  # Non-interactive backend — no display required
import matplotlib.pyplot as plt
import numpy as np

from backend.config import (
    TARGET_SAMPLE_RATE,
    CHUNK_DURATION,
    SAMPLES_PER_CHUNK,
    N_MELS,
    N_FFT,
    HOP_LENGTH,
    SPEC_WIDTH,
)


# ---------------------------------------------------------------------------
# Internal helper
# ---------------------------------------------------------------------------

def _compute_log_mel(audio_chunk: np.ndarray, sr: int) -> np.ndarray:
    """
    Compute a log-scaled mel-spectrogram from a fixed-length audio chunk and
    return a (N_MELS × SPEC_WIDTH) float32 array.

    Args:
        audio_chunk: 1-D float32 NumPy array of exactly SAMPLES_PER_CHUNK samples.
        sr:          Sample rate of the audio chunk.

    Returns:
        2-D NumPy array of shape (N_MELS, SPEC_WIDTH).
    """
    melspec = librosa.feature.melspectrogram(
        y=audio_chunk,
        sr=sr,
        n_mels=N_MELS,
        n_fft=N_FFT,
        hop_length=HOP_LENGTH,
    )
    log_melspec = librosa.power_to_db(melspec, ref=np.max)

    # Pad or crop the time axis to exactly SPEC_WIDTH frames
    if log_melspec.shape[1] > SPEC_WIDTH:
        log_melspec = log_melspec[:, :SPEC_WIDTH]
    elif log_melspec.shape[1] < SPEC_WIDTH:
        pad_width = SPEC_WIDTH - log_melspec.shape[1]
        log_melspec = np.pad(log_melspec, ((0, 0), (0, pad_width)), mode="constant")

    return log_melspec


# ---------------------------------------------------------------------------
# Training-time feature extraction
# ---------------------------------------------------------------------------

def process_audio_file(
    file_path: str,
    label: int,
    chunk_duration: float = CHUNK_DURATION,
    target_sr: int = TARGET_SAMPLE_RATE,
) -> tuple[list[np.ndarray], list[int]]:
    """
    Load an audio file from disk, slice it into fixed-length chunks, compute a
    log-mel spectrogram for each chunk, and return the features and labels.

    Chunks shorter than ``chunk_duration`` seconds are discarded so every
    training sample has an identical shape.

    Args:
        file_path:      Absolute or relative path to the .wav file.
        label:          Integer class label (0 = ship, 1 = marine mammal).
        chunk_duration: Length of each audio chunk in seconds.
        target_sr:      Target sample rate for librosa resampling.

    Returns:
        A tuple (X, y) where X is a list of (N_MELS, SPEC_WIDTH) arrays and
        y is a list of matching integer labels.
    """
    X: list[np.ndarray] = []
    y: list[int] = []
    samples_per_chunk = int(chunk_duration * target_sr)

    try:
        audio_data, sr = librosa.load(file_path, sr=target_sr)
    except Exception as exc:
        print(f"Skipping unreadable clip path {file_path}: {exc}")
        return X, y

    for start in range(0, len(audio_data), samples_per_chunk):
        chunk = audio_data[start : start + samples_per_chunk]
        if len(chunk) == samples_per_chunk:
            log_melspec = _compute_log_mel(chunk, target_sr)
            X.append(log_melspec)
            y.append(label)

    return X, y


# ---------------------------------------------------------------------------
# Inference-time tensor preparation
# ---------------------------------------------------------------------------

def audio_bytes_to_input_tensor(
    audio_bytes: bytes,
    target_sr: int = TARGET_SAMPLE_RATE,
    duration: float = CHUNK_DURATION,
) -> np.ndarray:
    """
    Convert raw audio bytes (from an HTTP upload) into a model-ready input
    tensor of shape (1, N_MELS, SPEC_WIDTH, 1).

    Only the first ``duration`` seconds of the file are used, matching the
    fixed chunk size the model was trained on.

    Args:
        audio_bytes: Raw bytes of the uploaded audio file.
        target_sr:   Sample rate to resample the audio to.
        duration:    Number of seconds to read from the file.

    Returns:
        NumPy array of shape (1, N_MELS, SPEC_WIDTH, 1) ready for
        ``model.predict()``.
    """
    audio, sr = librosa.load(io.BytesIO(audio_bytes), sr=target_sr, duration=duration)
    log_melspec = _compute_log_mel(audio, sr)

    # Add channel dimension → (N_MELS, SPEC_WIDTH, 1)
    # Add batch dimension  → (1, N_MELS, SPEC_WIDTH, 1)
    input_tensor = np.expand_dims(np.expand_dims(log_melspec, axis=-1), axis=0)
    return input_tensor


# ---------------------------------------------------------------------------
# Spectrogram visualisation — produces the exact matrix fed into the CNN
# ---------------------------------------------------------------------------

def audio_bytes_to_spectrogram_png(
    audio_bytes: bytes,
    target_sr: int = TARGET_SAMPLE_RATE,
    duration: float = CHUNK_DURATION,
    dpi: int = 150,
) -> str:
    """
    Generate a high-resolution PNG image of the log-mel spectrogram that is
    fed into the CNN and return it as a Base64-encoded string.

    The spectrogram is produced by calling the same ``_compute_log_mel``
    function used by ``audio_bytes_to_input_tensor``, so the visualisation
    is guaranteed to match the model input exactly — same sample rate,
    n_fft, hop_length, n_mels, normalization, and pad/crop logic.

    Args:
        audio_bytes: Raw bytes of an uploaded audio file.
        target_sr:   Sample rate to resample the audio to (must match CNN).
        duration:    Seconds of audio to process (must match CNN chunk size).
        dpi:         PNG resolution.  150 gives ~1000 × 500 px at default size.

    Returns:
        Base64-encoded PNG string (no data-URI prefix — frontend adds that).

    Raises:
        Exception: Propagates librosa decode errors to the API layer.
    """
    # ── 1. Decode audio and compute the exact log-mel matrix ─────────────
    audio, sr = librosa.load(io.BytesIO(audio_bytes), sr=target_sr, duration=duration)
    log_melspec: np.ndarray = _compute_log_mel(audio, sr)

    # ── 2. Render using matplotlib with a scientific colour map ──────────
    fig, ax = plt.subplots(figsize=(6, 3), dpi=dpi)
    fig.patch.set_facecolor("#0f172a")   # dark background (slate-900)
    ax.set_facecolor("#0f172a")

    img = ax.imshow(
        log_melspec,
        aspect="auto",
        origin="lower",
        interpolation="nearest",
        cmap="magma",          # perceptually uniform, looks professional
        vmin=log_melspec.min(),
        vmax=log_melspec.max(),
    )

    # Colour bar
    cbar = fig.colorbar(img, ax=ax, pad=0.02)
    cbar.set_label("dB", color="#94a3b8", fontsize=7, labelpad=6)
    cbar.ax.yaxis.set_tick_params(color="#94a3b8", labelsize=6)
    plt.setp(plt.getp(cbar.ax.axes, "yticklabels"), color="#94a3b8")

    # Axis labels
    ax.set_xlabel("Time frame", color="#94a3b8", fontsize=7)
    ax.set_ylabel("Mel band", color="#94a3b8", fontsize=7)
    ax.tick_params(colors="#94a3b8", labelsize=6)
    for spine in ax.spines.values():
        spine.set_edgecolor("#334155")

    ax.set_title(
        f"Log-Mel Spectrogram · {N_MELS} bands · {SPEC_WIDTH} frames",
        color="#e2e8f0",
        fontsize=7,
        pad=6,
    )

    plt.tight_layout(pad=0.5)

    # ── 3. Serialise to PNG bytes and Base64-encode ───────────────────────
    buf = io.BytesIO()
    fig.savefig(buf, format="png", facecolor=fig.get_facecolor(), bbox_inches="tight")
    plt.close(fig)          # release memory — critical for long-running servers
    buf.seek(0)

    return base64.b64encode(buf.read()).decode("utf-8")
