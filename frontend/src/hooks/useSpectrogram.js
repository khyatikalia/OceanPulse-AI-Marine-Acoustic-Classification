// hooks/useSpectrogram.js
// ---------------------------------------------------------------------------
// React hook that drives the full spectrogram lifecycle:
//   idle → loading → ready | error
//
// Accepts the same File reference used by the waveform panel so no
// duplicate state is created in the parent. Fires the request exactly
// once per distinct file reference.
//
// Returns the raw base64 string (+ a convenience data-URI), lifecycle
// state, and a download helper that reuses the cached response rather
// than making a second network request.
// ---------------------------------------------------------------------------

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchSpectrogram, base64ToDataUri } from '../services/spectrogram.js';
import { API_ERROR_TYPES } from '../api/errors.js';

export const SPECTROGRAM_PHASE = {
  IDLE: 'idle',
  LOADING: 'loading',
  READY: 'ready',
  ERROR: 'error',
};

/**
 * @param {File | null} file  The WAV file to generate a spectrogram for.
 *   Pass null to stay in the idle state (e.g. before any file is uploaded).
 */
export default function useSpectrogram(file) {
  const [phase, setPhase] = useState(SPECTROGRAM_PHASE.IDLE);
  const [base64, setBase64] = useState(null);  // raw base64 from backend
  const [error, setError] = useState(null);

  // Track the last file we requested so switching back to the same file
  // shows the cached result instantly without a re-fetch.
  const lastFileRef = useRef(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    // No file — clear everything and stay idle.
    if (!file) {
      abortControllerRef.current?.abort();
      setPhase(SPECTROGRAM_PHASE.IDLE);
      setBase64(null);
      setError(null);
      lastFileRef.current = null;
      return undefined;
    }

    // Same file reference — nothing to do; the previous result is still valid.
    if (file === lastFileRef.current && phase === SPECTROGRAM_PHASE.READY) {
      return undefined;
    }

    // New file — cancel any in-flight request and start fresh.
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    lastFileRef.current = file;

    setPhase(SPECTROGRAM_PHASE.LOADING);
    setBase64(null);
    setError(null);

    fetchSpectrogram(file, { signal: controller.signal })
      .then((b64) => {
        if (controller.signal.aborted) return;
        setBase64(b64);
        setPhase(SPECTROGRAM_PHASE.READY);
      })
      .catch((err) => {
        if (err?.type === API_ERROR_TYPES.ABORTED) return;
        setError(err?.message ?? 'Failed to generate spectrogram.');
        setPhase(SPECTROGRAM_PHASE.ERROR);
      });

    return () => {
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  /**
   * Triggers a browser download of the spectrogram PNG.
   * Reuses the cached base64 string — no second network request.
   */
  const downloadSpectrogram = useCallback(() => {
    if (!base64) return;
    const link = document.createElement('a');
    link.href = base64ToDataUri(base64);
    const fileName = file?.name
      ? `spectrogram_${file.name.replace(/\.[^.]+$/, '')}.png`
      : 'mel_spectrogram.png';
    link.download = fileName;
    link.click();
  }, [base64, file]);

  return {
    phase,
    isLoading: phase === SPECTROGRAM_PHASE.LOADING,
    isReady: phase === SPECTROGRAM_PHASE.READY,
    hasError: phase === SPECTROGRAM_PHASE.ERROR,
    /** The data-URI string, suitable for use as <img src>. Null until ready. */
    dataUri: base64 ? base64ToDataUri(base64) : null,
    error,
    downloadSpectrogram,
  };
}
