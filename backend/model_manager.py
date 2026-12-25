# backend/model_manager.py
# ---------------------------------------------------------------------------
# Singleton model manager.
# The Keras model is loaded (or trained) exactly once at process startup and
# then shared across all request handlers via get_model().  This prevents
# redundant disk I/O and avoids thread-safety issues with multiple loads.
#
# In low-memory deployments where TensorFlow is omitted, falls back to
# LightweightKerasCNN (pure NumPy + h5py) using the same .keras file.
# ---------------------------------------------------------------------------

import os
from typing import Any

from backend.config import MODEL_PATH
from backend.lightweight_model import LightweightKerasCNN

try:
    import tensorflow as tf
except ImportError:
    tf = None

# Module-level singleton — populated by initialise_model() at startup.
_model: Any = None


def initialise_model() -> None:
    """
    Load the persisted model from MODEL_PATH if it exists and is valid.
    If TensorFlow is unavailable, uses LightweightKerasCNN for low-RAM inference.
    If the file is absent or corrupt (and TensorFlow is installed), triggers
    run_training_pipeline() to rebuild and save a fresh model.
    """
    global _model

    if tf is None:
        print("TensorFlow not installed — loading lightweight NumPy CNN engine...")
        _model = LightweightKerasCNN(MODEL_PATH)
        print("Lightweight model weights loaded successfully.")
        return

    # ── Attempt to load an existing model with TensorFlow ─────────────────
    if os.path.exists(MODEL_PATH):
        try:
            print("Checking local model weights...")
            _model = tf.keras.models.load_model(MODEL_PATH)
            print("Existing model weights loaded successfully.")
            return
        except Exception as exc:
            print(f"Corrupt weights encountered: {exc}. Rebuilding arrays.")
            os.remove(MODEL_PATH)

    # ── No valid model found — train from scratch ──────────────────────────
    from backend.training import run_training_pipeline

    _model = run_training_pipeline()


def get_model() -> Any:
    """
    Return the loaded model.

    Raises:
        RuntimeError: If initialise_model() has not been called yet.
    """
    if _model is None:
        raise RuntimeError(
            "Model has not been initialised. "
            "Call initialise_model() before serving requests."
        )
    return _model
