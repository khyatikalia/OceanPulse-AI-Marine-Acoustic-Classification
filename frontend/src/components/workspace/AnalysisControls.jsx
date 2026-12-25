// components/workspace/AnalysisControls.jsx
// ---------------------------------------------------------------------------
// Phase 4: Compact action bar with morphing button transition
// ---------------------------------------------------------------------------

import { AlertCircle, Play, X, RefreshCw, Loader2 } from 'lucide-react';
import { ANALYSIS_PHASE } from '../../hooks/useAnalysis.js';

export default function AnalysisControls({
  ready,
  phase,
  isInFlight,
  error,
  onAnalyze,
  onCancel,
  onRetry,
  compact = false
}) {
  const isError = phase === ANALYSIS_PHASE.ERROR;
  const isSuccess = phase === ANALYSIS_PHASE.SUCCESS;

  if (compact) {
    return (
      <div className="flex items-center gap-4 pl-2">
        {isError && (
          <div className="flex max-w-[240px] sm:max-w-none items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-100">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" strokeWidth={2} />
            <span className="text-[13px] font-semibold text-rose-700 truncate">{error?.message || 'Analysis failed'}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          {isSuccess && !isInFlight && (
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-[12px] bg-blue-50 border border-blue-100">
              <span className="flex h-2 w-2 relative">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
              </span>
              <span className="text-[13px] font-semibold text-blue-700">Complete</span>
            </div>
          )}

          <button
            type="button"
            onClick={isError ? onRetry : onAnalyze}
            disabled={(!ready && !isError) || isInFlight}
            className={`ws-btn-primary ${isInFlight ? 'ws-btn-primary--loading' : ''}`}
            aria-busy={isInFlight}
          >
            {isInFlight ? (
              <>
                <Loader2 className="animate-spin h-4 w-4" />
                <span>Analyzing...</span>
              </>
            ) : isError ? (
              <>
                <RefreshCw className="h-4 w-4" />
                <span>Retry</span>
              </>
            ) : isSuccess ? (
              <>
                <RefreshCw className="h-4 w-4" />
                <span>Run Again</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" fill="currentColor" />
                <span>Run Analysis</span>
              </>
            )}
          </button>

          {isInFlight && (
            <button
              type="button"
              onClick={onCancel}
              className="ws-icon-btn h-10 w-10 text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 animate-fade-in"
              aria-label="Cancel analysis"
              title="Cancel Analysis"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // Fallback if not compact
  return (
    <div className="ws-panel p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <span className="ws-heading text-[0.9375rem] text-slate-800">Analysis</span>
        </div>
      </div>
      <div className="relative">
        <button
          type="button"
          disabled={!ready || isInFlight}
          onClick={() => (isError ? onRetry?.() : onAnalyze?.())}
          className="ws-btn-primary-full ws-btn-primary"
        >
          {isInFlight ? 'Analyzing…' : 'Run Analysis'}
        </button>
      </div>
    </div>
  );
}
