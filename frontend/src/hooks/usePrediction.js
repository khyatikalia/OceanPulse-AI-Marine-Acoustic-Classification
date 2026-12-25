// hooks/usePrediction.js
// ---------------------------------------------------------------------------
// Derives display metadata from the canonical PredictionView.
// NO duplicate confidence state — all values come from createPredictionView.
// ---------------------------------------------------------------------------

import { useMemo } from 'react';
import { ANALYSIS_PHASE } from './useAnalysis.js';
import {
  createPredictionView,
  getClassMeta,
  getConfidenceTier,
  buildInterpretation,
} from '../services/prediction.js';

/**
 * @param {Record<string, unknown> | null | undefined} rawResult
 * @param {string} analysisPhase
 */
export default function usePrediction(rawResult, analysisPhase) {
  const prediction = useMemo(
    () => createPredictionView(rawResult),
    [rawResult],
  );

  const confidenceTier = prediction
    ? getConfidenceTier(prediction.confidence)
    : null;

  const classMeta = prediction ? getClassMeta(prediction.classKey) : null;
  const interpretation =
    prediction && analysisPhase === ANALYSIS_PHASE.SUCCESS
      ? buildInterpretation(prediction.classKey, prediction.confidence)
      : null;

  const isReady = Boolean(prediction);
  const isAnimating = analysisPhase === ANALYSIS_PHASE.PROCESSING
    || analysisPhase === ANALYSIS_PHASE.UPLOADING
    || analysisPhase === ANALYSIS_PHASE.PREPARING;
  const isDone = analysisPhase === ANALYSIS_PHASE.SUCCESS;
  const isActive = isReady && (isDone || isAnimating);

  return {
    prediction,
    classMeta,
    displayConfidence: prediction?.confidence ?? 0,
    trueConfidence: prediction?.confidence ?? 0,
    confidenceTier,
    interpretation,
    isReady,
    isActive,
    isAnimating,
    isDone,
  };
}
