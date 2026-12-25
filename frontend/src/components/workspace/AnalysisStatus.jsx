import { Loader2, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { ANALYSIS_PHASE } from '../../hooks/useAnalysis.js';

export default function AnalysisStatus({
  phase,
  uploadProgress,
  processingMessage,
  error,
  onCancel,
  onRetry,
}) {
  if (phase === ANALYSIS_PHASE.IDLE) return null;

  if (phase === ANALYSIS_PHASE.PREPARING) {
    return (
      <StatusShell>
        <SpinnerRow label="Preparing audio…" onCancel={onCancel} />
      </StatusShell>
    );
  }

  if (phase === ANALYSIS_PHASE.UPLOADING) {
    return (
      <StatusShell>
        <SpinnerRow label="Uploading recording…" onCancel={onCancel} />
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-border">
          <div
            className="h-full rounded-full bg-brand-500 transition-[width] duration-200 ease-out"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
        <p className="mono mt-1.5 text-right text-[0.6875rem] text-ink-400">{uploadProgress}%</p>
      </StatusShell>
    );
  }

  if (phase === ANALYSIS_PHASE.PROCESSING) {
    return (
      <StatusShell>
        <SpinnerRow label={processingMessage} onCancel={onCancel} />
        <div className="shimmer-bg mt-2.5 h-1.5 w-full rounded-full" />
      </StatusShell>
    );
  }

  if (phase === ANALYSIS_PHASE.SUCCESS) {
    return (
      <StatusShell tone="success">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" strokeWidth={2.1} />
          <p className="text-sm font-semibold text-status-success">Analysis Complete</p>
        </div>
        <p className="mt-1 pl-6 text-xs leading-relaxed text-ink-500">
          The server finished processing this recording.
        </p>
      </StatusShell>
    );
  }

  if (phase === ANALYSIS_PHASE.ERROR) {
    return (
      <StatusShell tone="error">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-status-danger" strokeWidth={2.1} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-status-danger">Analysis Failed</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-600">{error?.message}</p>
            {error?.detail && (
              <p className="mono mt-1.5 truncate text-[0.6875rem] text-ink-400" title={error.detail}>
                {error.detail}
              </p>
            )}
          </div>
        </div>
        <button type="button" onClick={onRetry} className="btn-secondary mt-3 w-full">
          Try Again
        </button>
      </StatusShell>
    );
  }

  return null;
}

function StatusShell({ tone = 'neutral', children }) {
  const toneClasses = {
    neutral: 'border-surface-border bg-surface-hover',
    success: 'border-status-success/25 bg-status-success/5',
    error: 'border-status-danger/25 bg-status-danger/5',
  };

  return (
    <div className={`animate-fade-in mt-4 rounded-inner border px-3.5 py-3 ${toneClasses[tone]}`}>
      {children}
    </div>
  );
}

function SpinnerRow({ label, onCancel }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-brand-500" strokeWidth={2.25} />
        <p className="truncate text-xs font-semibold text-ink-700">{label}</p>
      </div>
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="icon-btn h-6 w-6 shrink-0"
          aria-label="Cancel analysis"
          title="Cancel"
        >
          <X className="h-3 w-3" strokeWidth={2.25} />
        </button>
      )}
    </div>
  );
}
