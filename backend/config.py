# backend/config.py
# ---------------------------------------------------------------------------
# Centralised configuration for the Hydro-Acoustic inference pipeline.
# All tunable constants live here so the rest of the codebase imports from
# one place and never hard-codes values.
# ---------------------------------------------------------------------------

# ── Model persistence ───────────────────────────────────────────────────────
MODEL_PATH: str = "acoustic_classifier.keras"

# ── Output class names — must match the frontend's expected JSON keys ────────
CLASSES: list[str] = ["Container_Ship", "Marine_Mammal"]

# ── Audio processing parameters ─────────────────────────────────────────────
TARGET_SAMPLE_RATE: int = 22_050          # Hz — librosa resampling target
CHUNK_DURATION: float = 5.0              # seconds per training chunk
SAMPLES_PER_CHUNK: int = int(CHUNK_DURATION * TARGET_SAMPLE_RATE)  # 110 250

# ── Mel-spectrogram parameters ───────────────────────────────────────────────
N_MELS: int = 128
N_FFT: int = 2048
HOP_LENGTH: int = 512
SPEC_WIDTH: int = 128   # time-axis dimension after pad / crop

# ── Dataset directories (relative to the project root) ──────────────────────
BASE_DATA_DIR: str = "./real_raw_data"
SHIP_DIR: str = f"{BASE_DATA_DIR}/ships"
MAMMAL_DIR: str = f"{BASE_DATA_DIR}/mammals"

# ── Training hyper-parameters ────────────────────────────────────────────────
TEST_SIZE: float = 0.2
RANDOM_STATE: int = 42
EPOCHS: int = 15
BATCH_SIZE: int = 16
EARLY_STOPPING_PATIENCE: int = 3

# ── FastAPI server settings ──────────────────────────────────────────────────
API_HOST: str = "0.0.0.0"
API_PORT: int = 8000
API_TITLE: str = "Hydro-Acoustic Passive Sonar Inference Server"
