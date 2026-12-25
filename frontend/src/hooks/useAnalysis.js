import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { analyzeHydrophone } from '../api/analyzeHydrophone.js';
import { ApiError, API_ERROR_TYPES } from '../api/errors.js';
import { createPredictionView } from '../services/prediction.js';

// Shown one at a time while genuinely waiting on the server after the
// upload has finished. This is ambient/cosmetic copy for an indeterminate
// wait — it rotates on a timer, but it never claims a percentage or a
// fake "step complete" state. The real gate is the network response.
const PROCESSING_MESSAGES = [
  'Reading audio',
  'Generating spectrogram',
  'Running CNN inference',
  'Preparing prediction',
];

const ROTATION_INTERVAL_MS = 1500;

export const ANALYSIS_PHASE = {
  IDLE: 'idle',
  PREPARING: 'preparing',
  UPLOADING: 'uploading',
  PROCESSING: 'processing',
  SUCCESS: 'success',
  ERROR: 'error',
};

const IN_FLIGHT_PHASES = new Set([
  ANALYSIS_PHASE.PREPARING,
  ANALYSIS_PHASE.UPLOADING,
  ANALYSIS_PHASE.PROCESSING,
]);

export default function useAnalysis() {
  const [phase, setPhase] = useState(ANALYSIS_PHASE.IDLE);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const abortControllerRef = useRef(null);
  const resultRef = useRef(null);

  useEffect(() => {
    resultRef.current = result;
  }, [result]);

  // Rotate the ambient processing caption only while genuinely waiting on
  // the server, and stop the instant that changes.
  useEffect(() => {
    if (phase !== ANALYSIS_PHASE.PROCESSING) return undefined;
    const id = setInterval(() => {
      setMessageIndex((i) => (i + 1) % PROCESSING_MESSAGES.length);
    }, ROTATION_INTERVAL_MS);
    return () => clearInterval(id);
  }, [phase]);

  const runAnalysis = useCallback(async (file) => {
    if (!file) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setError(null);
    setUploadProgress(0);
    setMessageIndex(0);
    setPhase(ANALYSIS_PHASE.PREPARING);

    try {
      // Genuine (if brief) step — building the multipart payload before
      // any network activity begins.
      await Promise.resolve();
      if (controller.signal.aborted) return;
      setPhase(ANALYSIS_PHASE.UPLOADING);

      const response = await analyzeHydrophone(file, {
        signal: controller.signal,
        onUploadProgress: (percent) => {
          setUploadProgress(percent);
          if (percent >= 100) setPhase(ANALYSIS_PHASE.PROCESSING);
        },
      });

      setResult(response);
      setPhase(ANALYSIS_PHASE.SUCCESS);
    } catch (err) {
      const apiError =
        err instanceof ApiError
          ? err
          : new ApiError('Something went wrong while analyzing this recording.', {
              type: API_ERROR_TYPES.NETWORK,
            });

      if (apiError.type === API_ERROR_TYPES.ABORTED) {
        setPhase(resultRef.current ? ANALYSIS_PHASE.SUCCESS : ANALYSIS_PHASE.IDLE);
        return;
      }

      setError(apiError);
      setPhase(ANALYSIS_PHASE.ERROR);
    }
  }, []);

  const cancelAnalysis = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const reset = useCallback(() => {
    abortControllerRef.current?.abort();
    setPhase(ANALYSIS_PHASE.IDLE);
    setUploadProgress(0);
    setMessageIndex(0);
    setResult(null);
    setError(null);
  }, []);

  const prediction = useMemo(
    () => createPredictionView(result),
    [result],
  );

  return {
    phase,
    isInFlight: IN_FLIGHT_PHASES.has(phase),
    uploadProgress,
    processingMessage: PROCESSING_MESSAGES[messageIndex],
    result,
    prediction,
    error,
    runAnalysis,
    cancelAnalysis,
    reset,
  };
}
