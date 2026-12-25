# backend/model_manager.py
# ---------------------------------------------------------------------------
# Singleton model manager.
# The Keras model is loaded (or trained) exactly once at process startup and
# then shared across all request handlers via get_model().  This prevents
# redundant disk I/O and avoids thread-safety issues with multiple loads.
# ---------------------------------------------------------------------------

import os

import tensorflow as tf

from backend.config import MODEL_PATH
from backend.training import run_training_pipeline

# Module-level singleton — populated by initialise_model() at startup.
_model: tf.keras.Model | None = None


def initialise_model() -> None:
    """
    Load the persisted model from MODEL_PATH if it exists and is valid.
    If the file is absent or corrupt, trigger run_training_pipeline() to
    rebuild and save a fresh model, then store it in the module singleton.

    Must be called once before any call to get_model().
    """
    global _model

    # ── Attempt to load an existing model ─────────────────────────────────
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
    _model = run_training_pipeline()


def get_model() -> tf.keras.Model:
    """
    Return the loaded Keras model.

    Raises:
        RuntimeError: If initialise_model() has not been called yet.
    """
    if _model is None:
        raise RuntimeError(
            "Model has not been initialised. "
            "Call initialise_model() before serving requests."
        )
    return _model
