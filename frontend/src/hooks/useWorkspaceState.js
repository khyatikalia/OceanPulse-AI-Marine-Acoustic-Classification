import { ANALYSIS_PHASE } from './useAnalysis.js';

export const WORKSPACE_STATE = {
  EMPTY: 'empty',
  UPLOADED: 'uploaded',
  READY: 'ready',
  RUNNING: 'running',
  COMPLETED: 'completed',
};

const IN_FLIGHT = new Set([
  ANALYSIS_PHASE.PREPARING,
  ANALYSIS_PHASE.UPLOADING,
  ANALYSIS_PHASE.PROCESSING,
]);

/**
 * Derives the workspace UI state from file, metadata, and analysis phase.
 * All motion and interaction gating should read from this — not ad-hoc booleans.
 */
export function deriveWorkspaceState(file, metadata, analysisPhase) {
  if (!file) return WORKSPACE_STATE.EMPTY;

  if (IN_FLIGHT.has(analysisPhase)) return WORKSPACE_STATE.RUNNING;

  if (analysisPhase === ANALYSIS_PHASE.SUCCESS) return WORKSPACE_STATE.COMPLETED;

  if (metadata) return WORKSPACE_STATE.READY;

  return WORKSPACE_STATE.UPLOADED;
}

export function isAnalysisReady(workspaceState) {
  return workspaceState === WORKSPACE_STATE.READY || workspaceState === WORKSPACE_STATE.COMPLETED;
}
