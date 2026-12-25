// components/workspace/PredictionPanel.jsx
// ---------------------------------------------------------------------------
// Phase 3: Premium Cohesive AI Results Experience
// ---------------------------------------------------------------------------

import { useState } from 'react';
import usePrediction from '../../hooks/usePrediction.js';
import ConfidenceGauge from './ConfidenceGauge.jsx';
import PredictionRanking from './PredictionRanking.jsx';
import InterpretationPanel from './InterpretationPanel.jsx';
import ExplainabilityPanel from './ExplainabilityPanel.jsx';
import RecommendationsPanel from './RecommendationsPanel.jsx';
import { AlertTriangle, ChevronDown, ChevronUp, Settings2 } from 'lucide-react';
import { buildExplainability, formatConfidenceDisplay, formatSampleRate } from '../../services/prediction.js';

const STATIC_PIPELINE_SPECS = [
  { label: 'Architecture',       value: '2D-CNN Classifier' },
  { label: 'Feature Extraction', value: 'Log-Mel Spectrogram' },
  { label: 'Framework',          value: 'TensorFlow / Keras' },
  { label: 'Target Platform',    value: 'Linux / Edge' },
];

export function TechnicalDetailsPanel({ result, isRevealing = false }) {
  const [isTechOpen, setIsTechOpen] = useState(false);
  const inferenceTime = result?.inference_time_ms ? `${result.inference_time_ms.toFixed(2)} ms` : '—';
  const sampleRate = result?.sample_rate ? formatSampleRate(result.sample_rate) : '—';
  const inputShape = result?.input_shape ?? '—';
  const tensorShape = result?.tensor_shape ?? '—';
  const modelName = result?.model_name ?? '—';

  return (
    <div className={`w-full ${isRevealing ? 'ws-reveal-tech' : ''}`}>
      <button
        type="button"
        onClick={() => setIsTechOpen(!isTechOpen)}
        className="flex w-full items-center justify-between rounded-xl border border-[#DCEAFB] bg-white/85 px-4 py-3 text-sm font-semibold text-slate-500 shadow-[0_8px_24px_rgba(37,99,235,0.04)] transition-colors duration-200 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        aria-expanded={isTechOpen}
      >
        <div className="flex items-center gap-2.5">
          <Settings2 className="h-[18px] w-[18px] text-slate-400" strokeWidth={2} />
          <span>Technical Details</span>
        </div>
        {isTechOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>

      {isTechOpen && (
        <div className="mt-3 grid grid-cols-1 gap-4 animate-slide-up duration-200 md:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-[#DCEAFB] bg-white shadow-[0_2px_8px_rgba(37,99,235,0.02)]">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#DCEAFB] bg-slate-50">
                  <th className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-500" colSpan="2">
                    System Parameters
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                <tr>
                  <td className="px-3 py-2 text-slate-400">Model Name</td>
                  <td className="px-3 py-2 text-right ws-mono font-bold text-blue-600">{modelName}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-400">Inference</td>
                  <td className="px-3 py-2 text-right ws-mono text-slate-700">{inferenceTime}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-400">Sample Rate</td>
                  <td className="px-3 py-2 text-right ws-mono text-slate-700">{sampleRate}</td>
                </tr>
                {STATIC_PIPELINE_SPECS.map(({ label, value }) => (
                  <tr key={label}>
                    <td className="px-3 py-2 text-slate-400">{label}</td>
                    <td className="px-3 py-2 text-right text-slate-700">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#DCEAFB] bg-white shadow-[0_2px_8px_rgba(37,99,235,0.02)]">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#DCEAFB] bg-slate-50">
                  <th className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-500" colSpan="2">
                    Tensor Configurations
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                <tr>
                  <td className="px-3 py-2 text-slate-400">Input Audio</td>
                  <td className="px-3 py-2 text-right ws-mono font-bold text-blue-600">{inputShape}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-400">Mel Spectrogram</td>
                  <td className="px-3 py-2 text-right ws-mono font-bold text-blue-600">{tensorShape}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PredictionPanel({
  result,
  phase,
  layout,
  isRevealing = false,
  compact = false,
  showTechnicalDetails = true,
}) {
  const {
    isDone,
    isActive,
    prediction,
    classMeta,
    displayConfidence,
    trueConfidence,
    confidenceTier,
    interpretation,
  } = usePrediction(result, phase);

  if (layout === 'error') {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center animate-fade-in">
        <AlertTriangle className="h-12 w-12 text-rose-500 mb-5" strokeWidth={1.5} />
        <h3 className="text-xl font-bold text-slate-800 tracking-tight">Analysis Failed</h3>
        <p className="mt-2 text-[0.9375rem] text-slate-500 max-w-sm leading-relaxed">
          The server could not process this recording. Check that the backend is running, then retry.
        </p>
      </div>
    );
  }

  const explainability = buildExplainability(result);

  return (
    <div className={`flex w-full flex-col ${compact ? 'ws-ai-panel divide-y divide-blue-100/70' : 'divide-y divide-slate-100/80'}`}>
      
      {/* 1. Prediction (The Centered Hero) */}
      {classMeta && (
        <div
          className={`flex flex-col items-center text-center ${compact ? 'pb-3 pt-1.5' : 'py-4'} ${isRevealing ? 'ws-reveal-prediction' : ''}`}
        >
          <div className={`${compact ? 'mb-1 text-3xl' : 'mb-4 text-6xl'} select-none drop-shadow-sm`}>{classMeta.emoji}</div>
          <h2 className="mb-1 text-xs font-bold uppercase tracking-widest text-slate-400">
            Primary Detection
          </h2>
          <h1 className={`${compact ? 'text-[1.7rem]' : 'text-4xl md:text-5xl'} mb-1 font-black leading-none tracking-tight text-slate-900`}>
            {classMeta.label}
          </h1>
          <div className="mt-1 flex flex-col items-center justify-center gap-1 sm:flex-row sm:items-baseline sm:gap-2">
            <span className={`${compact ? 'text-2xl' : 'text-3xl'} font-extrabold text-blue-600 tracking-tight`}>
              {formatConfidenceDisplay(displayConfidence)}
            </span>
            <span className="text-[13px] font-bold text-blue-400 uppercase tracking-wider">
              {confidenceTier?.label}
            </span>
          </div>
        </div>
      )}

      {/* 2. Supporting Confidence Ring & Probability Distribution */}
      <div className={`${compact ? 'grid-cols-[104px_minmax(0,1fr)] gap-3 py-3' : 'grid-cols-1 md:grid-cols-12 gap-7 py-7'} grid items-center`}>
        {/* Confidence (Secondary) */}
        <div className={`${compact ? '' : 'md:col-span-5'} flex justify-center ${isRevealing ? 'ws-reveal-gauge' : ''}`}>
          <ConfidenceGauge
            displayConfidence={displayConfidence}
            trueConfidence={trueConfidence}
            tier={confidenceTier}
            classMeta={classMeta}
            compact={compact}
          />
        </div>

        {/* Probability Distribution */}
        <div className={`${compact ? '' : 'md:col-span-7'} w-full ${isRevealing ? 'ws-reveal-bars' : ''}`}>
          <h3 className="mb-2 px-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Probability Distribution
          </h3>
          {prediction?.rankedClasses && (
            <PredictionRanking
              rankedClasses={prediction.rankedClasses}
              animationDone={isActive}
            />
          )}
        </div>
      </div>

      {/* 3. Explainability */}
      {isDone && explainability && (
        <div className={compact ? 'py-3' : 'py-7'}>
          <ExplainabilityPanel explainability={explainability} isRevealing={isRevealing} compact={compact} />
        </div>
      )}

      {/* 4. Recommended Actions */}
      {isDone && prediction && (
        <div className={compact ? 'py-3' : 'py-7'}>
          <RecommendationsPanel prediction={prediction} isRevealing={isRevealing} compact={compact} />
        </div>
      )}

      {/* 5. AI Assistant Interpretation */}
      {!compact && isDone && interpretation && (
        <div className={`${compact ? 'py-5' : 'py-7'} ${isRevealing ? 'ws-reveal-interpretation' : ''}`}>
          <InterpretationPanel interpretation={interpretation} isDone={isDone} />
        </div>
      )}

      {showTechnicalDetails && (
        <div className={compact ? 'pt-3' : 'pt-6'}>
          <TechnicalDetailsPanel result={result} isRevealing={isRevealing} />
        </div>
      )}

    </div>
  );
}
