// components/workspace/AnalysisSummaryCard.jsx

import { ClipboardList, CheckCircle2 } from 'lucide-react';
import { formatPercent, formatSampleRate, getClassMeta } from '../../services/prediction.js';
import { formatDuration } from '../../utils/audioFile.js';

export default function AnalysisSummaryCard({ result, audioDuration, isRevealing = false }) {
  if (!result) return null;

  const meta = getClassMeta(result.prediction);
  const inferenceTime = result.inference_time_ms != null
    ? `${Number(result.inference_time_ms).toFixed(1)} ms`
    : '—';
  const sampleRate = result.sample_rate ? formatSampleRate(result.sample_rate) : '—';
  const duration = audioDuration != null ? formatDuration(audioDuration) : '—';

  const rows = [
    { label: 'Prediction', value: meta.label, highlight: true },
    { label: 'Confidence', value: formatPercent(result.confidence ?? 0), highlight: true },
    { label: 'Inference Time', value: inferenceTime },
    { label: 'Sample Rate', value: sampleRate },
    { label: 'Model', value: result.model_name ?? '—' },
    { label: 'Audio Duration', value: duration },
  ];

  return (
    <section
      className={`ws-section-card ws-summary-card ${isRevealing ? 'ws-reveal-summary' : ''}`}
      aria-labelledby="summary-heading"
    >
      <div className="flex items-center gap-2.5 mb-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 border border-blue-100">
          <ClipboardList className="h-[18px] w-[18px] text-blue-600" strokeWidth={2} />
        </div>
        <h2 id="summary-heading" className="text-lg font-bold tracking-tight text-slate-800">
          Analysis Summary
        </h2>
      </div>

      <dl className="grid gap-0 divide-y divide-[#DCEAFB]/80 rounded-xl border border-[#DCEAFB] bg-white/70 overflow-hidden">
        {rows.map(({ label, value, highlight }) => (
          <div key={label} className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5">
            <dt className="text-[13px] font-medium text-slate-500">{label}</dt>
            <dd className={`text-right text-[13px] font-semibold ${highlight ? 'text-blue-600 ws-mono' : 'text-slate-800 ws-mono'}`}>
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" strokeWidth={2.5} />
        <p className="text-[13px] font-medium text-blue-800">
          Analysis completed successfully.
        </p>
      </div>
    </section>
  );
}
