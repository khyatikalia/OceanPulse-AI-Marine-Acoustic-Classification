# backend/inference.py
# ---------------------------------------------------------------------------
# Prediction pipeline for a single audio upload.
# Returns both the original flat class→probability dict (backward-compatible)
# AND a rich metadata envelope used by the AI dashboard.
# ---------------------------------------------------------------------------

import time
from typing import Any

import numpy as np

from backend.config import (
    CLASSES,
    MODEL_PATH,
    N_MELS,
    SPEC_WIDTH,
    TARGET_SAMPLE_RATE,
)
from backend.model_manager import get_model
from backend.preprocessing import audio_bytes_to_input_tensor

# Human-readable model name shown in the dashboard
MODEL_DISPLAY_NAME = "2D-CNN Acoustic Classifier v1"


def predict_audio(audio_bytes: bytes) -> dict[str, float]:
    """
    Run acoustic classification and return a flat {class: probability} dict.

    This signature is UNCHANGED — existing callers (frontend, tests) continue
    to work without modification.

    Returns:
        e.g. {"Container_Ship": 0.042, "Marine_Mammal": 0.958}
    """
    result = predict_audio_full(audio_bytes)
    # Strip metadata — return only the class probabilities
    return {cls: result[cls] for cls in CLASSES}


def predict_audio_full(audio_bytes: bytes) -> dict[str, Any]:
    """
    Run acoustic classification and return an enriched response that includes:
      - All class probabilities (same keys as predict_audio)
      - prediction        — top class name
      - confidence        — top class probability (0–1)
      - inference_time_ms — wall-clock time of model.predict() in milliseconds
      - model_name        — human-readable model identifier
      - input_shape       — shape string of the input tensor
      - sample_rate       — audio sample rate used
      - tensor_shape      — shape string of the numpy tensor fed to the model
      - ranked_classes    — list of {class, probability} sorted by probability desc

    Existing JSON keys (Container_Ship, Marine_Mammal) are preserved so the
    original frontend endpoint remains 100% backward-compatible.
    """
    input_tensor: np.ndarray = audio_bytes_to_input_tensor(audio_bytes)

    model = get_model()

    # ── Time only the model.predict() call ───────────────────────────────
    t0 = time.perf_counter()
    raw_predictions: np.ndarray = model.predict(input_tensor, verbose=0)[0]
    inference_ms = round((time.perf_counter() - t0) * 1000, 2)

    # ── Build class probability dict ─────────────────────────────────────
    class_scores: dict[str, float] = {
        CLASSES[i]: float(raw_predictions[i]) for i in range(len(CLASSES))
    }

    # ── Ranked list (supports future multi-class models automatically) ────
    ranked = sorted(
        [{"class": cls, "probability": prob} for cls, prob in class_scores.items()],
        key=lambda x: x["probability"],
        reverse=True,
    )

    top = ranked[0]

    return {
        # ── Original keys (backward-compatible) ──────────────────────────
        **class_scores,
        # ── Dashboard metadata ────────────────────────────────────────────
        "prediction":        top["class"],
        "confidence":        top["probability"],
        "inference_time_ms": inference_ms,
        "model_name":        MODEL_DISPLAY_NAME,
        "input_shape":       f"{N_MELS} × {SPEC_WIDTH} × 1",
        "sample_rate":       TARGET_SAMPLE_RATE,
        "tensor_shape":      str(input_tensor.shape),
        "ranked_classes":    ranked,
    }
