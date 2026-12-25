# backend/api.py
# ---------------------------------------------------------------------------
# FastAPI router definitions.
# All HTTP route handlers live here.  The router is registered on the main
# FastAPI application instance in main.py.
#
# API contract (unchanged):
#   POST /api/v1/analyze-hydrophone  — classify a .wav file
#   GET  /health                     — liveness probe
#
# New endpoint:
#   POST /api/v1/spectrogram         — return log-mel spectrogram as Base64 PNG
# ---------------------------------------------------------------------------

from fastapi import APIRouter, File, HTTPException, UploadFile

from backend.inference import predict_audio_full
from backend.preprocessing import audio_bytes_to_spectrogram_png

router = APIRouter()


@router.post("/api/v1/analyze-hydrophone")
async def analyze_hydrophone(
    file: UploadFile = File(...),
) -> dict:
    """
    Classify an uploaded hydrophone recording.

    Response is backward-compatible — always includes Container_Ship and
    Marine_Mammal keys.  Also includes enriched dashboard metadata:
      prediction, confidence, inference_time_ms, model_name,
      input_shape, sample_rate, tensor_shape, ranked_classes.
    """
    try:
        audio_bytes: bytes = await file.read()
        result = predict_audio_full(audio_bytes)
        return result
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Inference failed: {exc}",
        ) from exc


@router.get("/health")
async def health() -> dict[str, str]:
    """
    Liveness probe endpoint.

    Returns:
        {"status": "ok"} when the service is running.
    """
    return {"status": "ok"}


@router.post("/api/v1/spectrogram")
async def generate_spectrogram(
    file: UploadFile = File(...),
) -> dict[str, str]:
    """
    Generate a log-mel spectrogram image from an uploaded audio file.

    Uses the exact same preprocessing parameters as the CNN (sample rate,
    n_fft, hop_length, n_mels, pad/crop) so the visualisation matches the
    model input precisely.

    The prediction endpoint is intentionally kept separate so the spectrogram
    can be fetched independently — before, after, or without running inference.

    Request body (multipart/form-data):
        file: audio/wav

    Response (200 OK):
        {
          "spectrogram": "<base64-encoded PNG string>"
        }

    Raises:
        HTTPException 400: If the file is empty.
        HTTPException 500: If audio decoding or rendering fails.
    """
    try:
        audio_bytes: bytes = await file.read()

        if len(audio_bytes) == 0:
            raise HTTPException(status_code=400, detail="Empty file received.")

        spectrogram_b64: str = audio_bytes_to_spectrogram_png(audio_bytes)
        return {"spectrogram": spectrogram_b64}

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Spectrogram generation failed: {exc}",
        ) from exc
