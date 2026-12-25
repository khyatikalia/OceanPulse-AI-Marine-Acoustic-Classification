// components/workspace/RecommendationsPanel.jsx

import {
  Archive,
  AudioWaveform,
  ClipboardList,
  Database,
  FileBarChart,
  Headphones,
  Radio,
  Satellite,
  Ship,
  TrendingUp,
  Waves,
} from 'lucide-react';

const RECOMMENDATIONS_BY_CLASS = {
  Marine_Mammal: [
    [Radio, 'Continue Passive Monitoring', 'Record additional calls for behavioural analysis.'],
    [TrendingUp, 'Compare Against Marine Mammal Library', 'Check similarity with known whale/dolphin vocalizations.'],
    [Satellite, 'Notify Marine Research Team', 'Potential biologically significant detection.'],
    [Headphones, 'Review Full Recording', 'Inspect waveform and spectrogram manually.'],
    [Archive, 'Archive Detection', 'Store as validated marine acoustic event.'],
  ],
  Container_Ship: [
    [Ship, 'Compare With Shipping Database', 'Compare against historical vessel signatures.'],
    [AudioWaveform, 'Inspect Spectrogram', 'Review propeller harmonic structure.'],
    [Waves, 'Continue Passive Monitoring', 'Track nearby vessel activity.'],
    [FileBarChart, 'Export Detection Report', 'Generate a structured inference report.'],
    [ClipboardList, 'Flag for Manual Validation', 'Verify if additional vessel signatures exist.'],
  ],
};

const FALLBACK_RECOMMENDATIONS = [
  [FileBarChart, 'Export Detection Report', 'Generate a structured inference report.'],
  [Database, 'Compare With Reference Library', 'Match this result against validated acoustic samples.'],
  [Radio, 'Continue Passive Monitoring', 'Track whether similar signatures persist.'],
  [AudioWaveform, 'Inspect Spectrogram', 'Review frequency characteristics in detail.'],
];

export default function RecommendationsPanel({ prediction, isRevealing = false, compact = false }) {
  const items = RECOMMENDATIONS_BY_CLASS[prediction?.classKey] ?? FALLBACK_RECOMMENDATIONS;

  return (
    <section
      className={`ws-section-card ${compact ? 'ws-section-card--compact' : ''} ${isRevealing ? 'ws-reveal-recommendations' : ''}`}
      aria-labelledby="recommendations-heading"
    >
      <div className="mb-2.5 flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-lg border border-blue-100 bg-blue-50">
          <ClipboardList className="h-4 w-4 text-blue-600" strokeWidth={2} />
        </div>
        <h2 id="recommendations-heading" className="text-[0.9375rem] font-bold tracking-tight text-slate-800">
          Recommended Next Actions
        </h2>
      </div>

      <ul className="grid gap-1">
        {items.map(([Icon, title, description]) => (
          <li key={title} className="ws-rec-card group">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 transition-colors group-hover:border-blue-200 group-hover:bg-blue-100">
              <Icon className="h-3.5 w-3.5 text-blue-600" strokeWidth={2.25} />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-semibold leading-tight text-slate-800">{title}</p>
              <p className="truncate text-[10px] leading-tight text-slate-500">{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
