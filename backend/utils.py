# backend/utils.py
# ---------------------------------------------------------------------------
# Shared helper utilities used across multiple modules.
# ---------------------------------------------------------------------------

try:
    import tensorflow as tf
except ImportError:
    tf = None  # Lightweight inference mode (no TensorFlow installed)


def configure_gpu_memory_growth() -> None:
    """
    Enable dynamic GPU memory growth so TensorFlow does not pre-allocate the
    entire VRAM on startup.  Safe to call on CPU-only machines — the loop body
    is simply skipped when no GPUs are detected.
    """
    if tf is None:
        return

    gpus = tf.config.list_physical_devices("GPU")
    if not gpus:
        return

    for gpu in gpus:
        try:
            tf.config.experimental.set_memory_growth(gpu, True)
        except RuntimeError as exc:
            # Memory growth must be set before GPUs have been initialised.
            # If this fails the runtime is already configured — not fatal.
            print(f"Hardware initialization flag error: {exc}")

    print("Local integrated hardware acceleration configured successfully.")
