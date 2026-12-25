# backend/main.py
# ---------------------------------------------------------------------------
# Application entry point.
# Responsibilities:
#   1. Configure GPU memory growth (must happen before TF allocates memory).
#   2. Load or train the model (blocks until the model is ready).
#   3. Create the FastAPI application and attach middleware + routes.
#   4. Start the uvicorn server when executed directly.
#
# Everything else — preprocessing, training, inference, config — lives in the
# sibling modules.  This file intentionally contains no business logic.
# ---------------------------------------------------------------------------

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.api import router
from backend.config import API_HOST, API_PORT, API_TITLE
from backend.model_manager import initialise_model
from backend.utils import configure_gpu_memory_growth

# ── 1. GPU setup (must run before any TensorFlow graph operations) ──────────
configure_gpu_memory_growth()

# ── 2. Model initialisation (load from disk or trigger training) ────────────
initialise_model()

# ── 3. FastAPI application ───────────────────────────────────────────────────
app = FastAPI(title=API_TITLE)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

# ── 4. Dev-server entry point ────────────────────────────────────────────────
if __name__ == "__main__":
    print("Launching FastAPI Web Service Operations...")
    # reload=False protects model state from being duplicated across worker
    # processes on Windows and avoids re-running the training pipeline.
    uvicorn.run("backend.main:app", host=API_HOST, port=API_PORT, reload=False)
