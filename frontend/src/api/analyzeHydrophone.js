import { ENDPOINTS, REQUEST_TIMEOUT_MS } from './config.js';
import { ApiError, API_ERROR_TYPES } from './errors.js';

/**
 * Uploads a WAV file to the existing /api/v1/analyze-hydrophone endpoint.
 *
 * Uses XMLHttpRequest (rather than fetch) specifically so upload progress
 * can be reported from real `upload.onprogress` events — no timers, no
 * simulated percentages.
 *
 * Resolves with the parsed JSON response (the flat dict described in
 * backend/inference.py — Container_Ship, Marine_Mammal, prediction,
 * confidence, etc.), or rejects with an ApiError describing exactly what
 * went wrong.
 *
 * @param {File} file
 * @param {{ onUploadProgress?: (percent: number) => void, signal?: AbortSignal }} options
 */
export function analyzeHydrophone(file, { onUploadProgress, signal } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new ApiError('Analysis cancelled.', { type: API_ERROR_TYPES.ABORTED }));
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', ENDPOINTS.analyzeHydrophone);
    xhr.timeout = REQUEST_TIMEOUT_MS;

    const handleAbort = () => xhr.abort();
    signal?.addEventListener('abort', handleAbort);
    const cleanup = () => signal?.removeEventListener('abort', handleAbort);

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || !onUploadProgress) return;
      onUploadProgress(Math.round((event.loaded / event.total) * 100));
    };

    xhr.onload = () => {
      cleanup();

      let payload = null;
      try {
        payload = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        reject(
          new ApiError('The server returned a response that could not be read.', {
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
            detail
              ? 'The server could not analyze this recording.'
              : `The server responded with an unexpected error (status ${xhr.status}).`,
            { type: API_ERROR_TYPES.HTTP, status: xhr.status, detail },
          ),
        );
        return;
      }

      if (!payload || typeof payload !== 'object' || typeof payload.prediction !== 'string') {
        reject(
          new ApiError('The server response was missing expected analysis data.', {
            type: API_ERROR_TYPES.INVALID_RESPONSE,
            status: xhr.status,
          }),
        );
        return;
      }

      resolve(payload);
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
        new ApiError('The analysis is taking longer than expected. Please try again.', {
          type: API_ERROR_TYPES.TIMEOUT,
        }),
      );
    };

    xhr.onabort = () => {
      cleanup();
      reject(new ApiError('Analysis cancelled.', { type: API_ERROR_TYPES.ABORTED }));
    };

    xhr.send(formData);
  });
}
