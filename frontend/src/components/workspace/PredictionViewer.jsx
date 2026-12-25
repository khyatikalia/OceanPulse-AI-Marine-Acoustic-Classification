// components/workspace/PredictionViewer.jsx
// ---------------------------------------------------------------------------
// Stage 4 — AI Prediction Dashboard.
// Blue-first Ocean palette. No fake loading timers.
// ---------------------------------------------------------------------------

import { ANALYSIS_PHASE } from '../../hooks/useAnalysis.js';
import usePrediction from '../../hooks/usePrediction.js';
import ConfidenceGauge from './ConfidenceGauge.jsx';
import PredictionRanking from './PredictionRanking.jsx';
import InterpretationPanel from './InterpretationPanel.jsx';
import { AlertTriangle, Cpu } from 'lucide-react';

// Detection hero — horizontal layout, slides up
function DetectionHero({ classMeta }) {
  if (!classMeta) return null;
  return (
    <div
      className={`
        flex items-center gap-5 rounded-2xl border p-5
        ${classMeta.bgClass} ${classMeta.borderClass}
        animate-slide-up
      `}
      style={{ animationDelay: '0ms', animationDuration: '500ms' }}
    >
      <div
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-3xl shadow-ws-1"
        style={{ border: '1px solid rgba(0,0,0,0.05)' }}
        role="img"
        aria-label={classMeta.label}
      >
        {classMeta.emoji}
      </div>
      <div>
        <p className="ws-label">Primary Detection</p>
        <p className={`mt-0.5 text-xl font-bold tracking-tight ${classMeta.colorClass}`}>
          {classMeta.label}
        </p>
      </div>
    </div>
  );
}

// ── Main PredictionViewer ──────────────────────────────────────────────────────

export default function PredictionViewer({ result, phase }) {
  const {
    isAnimating,
    isDone,
    isActive,
    prediction,
    classMeta,
    displayConfidence,
    trueConfidence,
    confidenceTier,
    interpretation,
  } = usePrediction(result, phase);

  const isError = phase === ANALYSIS_PHASE.ERROR;

  // Status badge
  let badge = null;
  if (!isActive && !isError) badge = <span className="ws-status ws-status-idle">Awaiting</span>;
  else if (isAnimating)      badge = <span className="ws-status ws-status-active">Computing</span>;
  else if (isDone)           badge = <span className="ws-status ws-status-success">Complete</span>;
  else if (isError)          badge = <span className="ws-status ws-status-error">Failed</span>;

  // ── Panel header shared across all states ─────────────────────────────────
  const Header = () => (
    <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
          <Cpu className="h-4 w-4 text-primary-600" strokeWidth={2} />
        </div>
        <h2 className="ws-heading text-[0.9375rem]">AI Dashboard</h2>
      </div>
      {badge}
    </div>
  );

  // ── Error state ───────────────────────────────────────────────────────────
  if (isError) {
    return (
      <div className="ws-panel p-6 animate-slide-up h-full">
        <Header />
        <div className="flex flex-col items-center rounded-xl border border-rose-200 bg-rose-50 py-10 text-center mt-4">
          <AlertTriangle className="h-8 w-8 text-rose-600" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-semibold text-rose-700">Analysis failed</p>
          <p className="mt-1 max-w-[16rem] text-xs leading-relaxed text-rose-600/70">
            The server could not process this recording. Check that the backend is running, then retry.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-slide-up flex flex-col h-full">
      <Header />

      {/* Animating → Done: staggered reveal */}
      <div className="flex flex-col space-y-6 flex-1">
        {/* 1. Detection hero — immediate */}
        <DetectionHero classMeta={classMeta} />

        {/* 2. Confidence gauge + class probabilities side by side */}
        <div
          className="flex flex-col gap-6 sm:flex-row sm:items-start lg:gap-8 animate-fade-in-up"
          style={{ animationDelay: '50ms', animationFillMode: 'both' }}
        >
          {/* Gauge */}
          <div className="flex justify-center sm:justify-start shrink-0">
            <ConfidenceGauge
              displayConfidence={displayConfidence}
              trueConfidence={trueConfidence}
              tier={confidenceTier}
              classMeta={classMeta}
            />
          </div>

          {/* Probability bars */}
          <div
            className="flex-1 animate-fade-in-up min-w-0"
            style={{ animationDelay: '150ms', animationFillMode: 'both' }}
          >
            {prediction?.rankedClasses && (
              <PredictionRanking
                rankedClasses={prediction.rankedClasses}
                animationDone={isDone}
              />
            )}
          </div>
        </div>

        {/* 3. Interpretation — last, fades in after confidence */}
        {isDone && interpretation && (
          <div
            className="animate-fade-in mt-auto pt-2"
            style={{ animationDelay: '300ms', animationFillMode: 'both' }}
          >
            <InterpretationPanel interpretation={interpretation} isDone={isDone} />
          </div>
        )}
      </div>
    </div>
  );
}
