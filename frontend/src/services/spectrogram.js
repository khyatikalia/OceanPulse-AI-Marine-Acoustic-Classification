// services/spectrogram.js
// ---------------------------------------------------------------------------
// Thin, framework-agnostic wrapper around the backend spectrogram endpoint.
// Sends the raw WAV file to POST /api/v1/spectrogram and returns the
// base64-encoded PNG string exactly as the server delivers it.
//
// No image processing, no canvas operations — this module only handles the
// network contract so the hook and component layers stay clean.
// ---------------------------------------------------------------------------

import { ENDPOINTS, REQUEST_TIMEOUT_MS } from '../api/config.js';
import { ApiError, API_ERROR_TYPES } from '../api/errors.js';

/**
 * Uploads a WAV file to /api/v1/spectrogram.
 *
 * Uses XMLHttpRequest (not fetch) so AbortSignal wiring is trivial and
 * consistent with the existing analyzeHydrophone pattern.
 *
 * @param {File} file       The WAV recording to process.
 * @param {{ signal?: AbortSignal }} options
 * @returns {Promise<string>} Resolves with the raw base64 PNG string
 *   (no data-URI prefix — that is added by the consumer if needed).
 */
export function fetchSpectrogram(file, { signal } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new ApiError('Spectrogram request cancelled.', { type: API_ERROR_TYPES.ABORTED }));
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', ENDPOINTS.spectrogram);
    xhr.timeout = REQUEST_TIMEOUT_MS;

    const handleAbort = () => xhr.abort();
    signal?.addEventListener('abort', handleAbort);
    const cleanup = () => signal?.removeEventListener('abort', handleAbort);

    xhr.onload = () => {
      cleanup();

      let payload = null;
      try {
        payload = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        reject(
          new ApiError('The server returned an unreadable spectrogram response.', {
            type: API_ERROR_TYPES.INVALID_RESPONSE,
            status: xhr.status,
          }),
        );
        return;
      }

      const isSuccess = xhr.status >= 200 && xhr.status < 300;

      if (!isSuccess) {
        const detail = typeof payload?.detail === 'string' ? payload.detail : null;
        reject(
          new ApiError(
            detail ??
              `Spectrogram generation failed (HTTP ${xhr.status}). Check that the backend is running.`,
            { type: API_ERROR_TYPES.HTTP, status: xhr.status, detail },
          ),
        );
        return;
      }

      if (!payload || typeof payload.spectrogram !== 'string' || payload.spectrogram.length === 0) {
        reject(
          new ApiError('The server response did not contain a valid spectrogram image.', {
            type: API_ERROR_TYPES.INVALID_RESPONSE,
            status: xhr.status,
          }),
        );
        return;
      }

      resolve(payload.spectrogram);
    };

    xhr.onerror = () => {
      cleanup();
      reject(
        new ApiError(
          'Could not reach the OceanPulse server. Check your connection and confirm the backend is running.',
          { type: API_ERROR_TYPES.NETWORK },
        ),
      );
    };

    xhr.ontimeout = () => {
      cleanup();
      reject(
        new ApiError(
          'Spectrogram generation is taking longer than expected. The audio file may be very large.',
          { type: API_ERROR_TYPES.TIMEOUT },
        ),
      );
    };

    xhr.onabort = () => {
      cleanup();
      reject(new ApiError('Spectrogram request cancelled.', { type: API_ERROR_TYPES.ABORTED }));
    };

    xhr.send(formData);
  });
}

/**
 * Converts a raw base64 PNG string (as returned by the backend) into a
 * data-URI that can be set directly as an <img> src.
 *
 * @param {string} base64 Raw base64 string without prefix.
 * @returns {string}
 */
export function base64ToDataUri(base64) {
  return `data:image/png;base64,${base64}`;
}
