// components/landing/FeatureCards.jsx
// ---------------------------------------------------------------------------
// Redesigned as a "Capabilities" section with a tighter, asymmetric bento-
// style layout. Featured card (Real-time Classification) takes a full row,
// the remaining capabilities sit in a 2-col then 3-col grid below it.
// All 6 features are preserved.
// ---------------------------------------------------------------------------

import { Signal, Layers, CloudOff, BrainCircuit, Fish, Ship } from 'lucide-react';
import useInView from '../../hooks/useInView.js';

const primary = {
  icon: Signal,
  title: 'Real-time Classification',
  description:
    'Upload a WAV recording. Hit Analyze. Results arrive in under a second — not minutes. The full pipeline from audio waveform to AI prediction runs end-to-end on your local stack without a cloud round-trip.',
  tag: 'Core capability',
};

const secondary = [
  {
    icon: Layers,
    title: 'Mel Spectrogram Viewer',
    description: 'Every recording is visualized as an interactive log-scale spectrogram. Zoom, pan, and download.',
  },
  {
    icon: BrainCircuit,
    title: 'Deep Learning CNN',
    description: 'Convolutional neural network trained on labeled acoustic archives from two peer-reviewed datasets.',
  },
  {
    icon: CloudOff,
    title: 'Offline Inference',
    description: 'The trained model runs entirely locally. Classification works without a constant network connection.',
  },
  {
    icon: Fish,
    title: 'Marine Mammal Detection',
    description: 'Identifies cetacean vocalizations — clicks, whistles, and calls — amid ambient ocean noise.',
  },
  {
    icon: Ship,
    title: 'Vessel Noise Detection',
    description: 'Recognizes commercial container ship acoustic signatures, including low-frequency engine harmonics.',
  },
];

export default function FeatureCards() {
  const [ref, inView] = useInView({ threshold: 0.08 });

  return (
    <section
      id="pipeline"
      className="relative bg-op-bg py-24 sm:py-32"
      aria-label="Platform capabilities"
    >
      <div className="section-container">
        {/* Header */}
        <div className="max-w-xl">
          <p className="section-eyebrow">Capabilities</p>
          <div className="section-divider" />
          <h2 className="mt-6 text-3xl font-semibold tracking-tight text-op-text sm:text-4xl text-balance leading-[1.2]">
            Built for real<br />
            <span className="text-op-muted font-normal">acoustic monitoring.</span>
          </h2>
        </div>

        <div ref={ref} className="mt-14 space-y-4">
          {/* ── Featured card — full width ── */}
          <div
            className={`group relative overflow-hidden rounded-2xl border border-op-border bg-white p-8 shadow-panel transition-all duration-700 hover:border-brand-200 hover:shadow-panel-md sm:p-10 ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {/* Subtle brand gradient in corner */}
            <div className="pointer-events-none absolute right-0 top-0 h-48 w-48 rounded-full bg-brand-500/5 blur-3xl" />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-10">
              <div className="shrink-0">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-op-border bg-op-bg transition-all duration-200 group-hover:border-brand-200 group-hover:bg-brand-50">
                  <Signal className="h-6 w-6 text-brand-500" strokeWidth={1.75} />
                </div>
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-xl font-semibold text-op-text">{primary.title}</h3>
                  <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-500">
                    {primary.tag}
                  </span>
                </div>
                <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-op-muted">
                  {primary.description}
                </p>
              </div>
            </div>
          </div>

          {/* ── Secondary grid ── */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {secondary.map(({ icon: Icon, title, description }, i) => (
              <div
                key={title}
                className={`group rounded-2xl border border-op-border/60 bg-white p-6 shadow-panel transition-all duration-500 ease-out hover:-translate-y-0.5 hover:border-op-border hover:shadow-panel-md ${
                  inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
                style={{ transitionDelay: inView ? `${80 + i * 55}ms` : '0ms' }}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-op-border bg-op-bg transition-all duration-200 group-hover:border-brand-200 group-hover:bg-brand-50">
                  <Icon className="h-[18px] w-[18px] text-op-muted transition-colors duration-200 group-hover:text-brand-500" strokeWidth={1.75} />
                </div>
                <h3 className="mt-4 text-[0.9375rem] font-semibold text-op-text">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-op-muted">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
