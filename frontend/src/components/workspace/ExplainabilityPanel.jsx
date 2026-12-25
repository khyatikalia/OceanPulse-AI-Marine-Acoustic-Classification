// components/workspace/ExplainabilityPanel.jsx

import { Brain, CheckCircle2 } from 'lucide-react';

export default function ExplainabilityPanel({ explainability, isRevealing = false, compact = false }) {
  if (!explainability) return null;

  return (
    <section
      className={`ws-section-card ${compact ? 'ws-section-card--compact' : ''} ${isRevealing ? 'ws-reveal-explain' : ''}`}
      aria-labelledby="explainability-heading"
    >
      <div className="mb-2.5 flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-50 border border-blue-100">
          <Brain className="h-4 w-4 text-blue-600" strokeWidth={2} />
        </div>
        <h2 id="explainability-heading" className="text-[0.9375rem] font-bold tracking-tight text-slate-800">
          AI Explainability
        </h2>
      </div>

      <h3 className="mb-1.5 text-[0.8125rem] font-bold text-slate-700">
        {explainability.headline}
      </h3>
      <p className="mb-2.5 text-[12px] leading-snug text-slate-600">
        {explainability.summary}
      </p>

      <div className="mb-2.5">
        <h4 className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-blue-600">
          Detected Acoustic Features
        </h4>
        <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
          {explainability.features.map((feature) => (
            <li
              key={feature}
              className="inline-flex min-w-0 items-center gap-1.5 rounded-lg border border-[#DCEAFB] bg-white/90 px-2 py-1 text-[10px] font-semibold text-slate-600"
            >
              <CheckCircle2 className="h-3 w-3 shrink-0 text-blue-500" strokeWidth={2.5} />
              <span className="truncate">{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-[#DCEAFB] bg-gradient-to-br from-blue-50/80 to-white px-2.5 py-2">
        <h4 className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Confidence Interpretation
        </h4>
        <p className="text-[11px] leading-snug text-slate-600">
          {explainability.confidenceInterpretation}
        </p>
      </div>
    </section>
  );
}
