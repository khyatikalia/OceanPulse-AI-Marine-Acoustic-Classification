// Central place for API configuration. The backend's CORS policy already
// allows all origins, so the frontend can call it directly cross-origin.
//
// Override the default by setting VITE_API_BASE_URL in a .env file, e.g.
// when the backend runs on a different host/port than the default 8000.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// backend/config.py has no explicit per-request timeout, and CNN inference
// on CPU can take a little while — this is a generous client-side ceiling,
// not a guess at real backend timing.
export const REQUEST_TIMEOUT_MS = 120_000;

// Existing backend routes (backend/api.py) — used verbatim, never invented.
export const ENDPOINTS = {
  analyzeHydrophone: `${API_BASE_URL}/api/v1/analyze-hydrophone`,
  spectrogram: `${API_BASE_URL}/api/v1/spectrogram`,
  health: `${API_BASE_URL}/health`,
};
