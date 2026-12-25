// components/landing/Stats.jsx
// ---------------------------------------------------------------------------
// Redesigned as a "Why OceanPulse" value proposition section.
// Replaces the raw counter-number approach with a more editorial,
// product-story format — three clear problem/solution pillars.
// Counter animation is preserved inside a compact metrics strip.
// ---------------------------------------------------------------------------

import { useEffect, useState } from 'react';
import { Waves, ShieldCheck, Zap } from 'lucide-react';
import useInView from '../../hooks/useInView.js';

// The animated counter — still used in the metrics row
function Counter({ value, suffix, decimals = 0, active }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active) return;
    const duration = 1400;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, value]);

  const formatted = decimals > 0
    ? display.toFixed(decimals)
    : Math.round(display).toLocaleString();

  return (
    <span className="font-mono tabular-nums">
      {formatted}{suffix}
    </span>
  );
}

const pillars = [
  {
    icon: Waves,
    title: 'Passive monitoring at scale',
    body: 'Traditional acoustic analysis requires expert hours per recording. OceanPulse reduces that to seconds — processing raw hydrophone WAV files with no pre-processing required.',
    accent: 'bg-brand-500/8',
    iconColor: 'text-brand-500',
  },
  {
    icon: ShieldCheck,
    title: 'Grounded in real science',
    body: 'The classifier is trained on two peer-reviewed archives: the Watkins Marine Mammal Sound Database and the DeepShip underwater vessel dataset.',
    accent: 'bg-sonar-500/8',
    iconColor: 'text-sonar-500',
  },
  {
    icon: Zap,
    title: 'Explainable AI output',
    body: 'Every prediction comes with a confidence score, ranked class probabilities, and a natural-language interpretation — not just a label.',
    accent: 'bg-brand-500/8',
    iconColor: 'text-brand-500',
  },
];

const metrics = [
  { value: 1700, suffix: '+', label: 'Training recordings' },
  { value: 22050, suffix: ' Hz', label: 'Sample rate' },
  { value: 3.7, suffix: 'M', label: 'CNN parameters', decimals: 1 },
  { value: 2, suffix: '', label: 'Detection classes' },
];

export default function Stats() {
  const [pillarsRef, pillarsInView] = useInView({ threshold: 0.15 });
  const [metricsRef, metricsInView] = useInView({ threshold: 0.4 });

  return (
    <section id="stats" className="bg-white" aria-label="Why OceanPulse">
      {/* ── Pillar section ── */}
      <div className="section-container py-24 sm:py-32">
        {/* Section header */}
        <div className="max-w-xl">
          <p className="section-eyebrow">Why OceanPulse</p>
          <div className="section-divider" />
          <h2 className="mt-6 text-3xl font-semibold tracking-tight text-op-text sm:text-4xl text-balance leading-[1.2]">
            Acoustic intelligence,<br />
            <span className="text-op-muted font-normal">built for the ocean.</span>
          </h2>
        </div>

        {/* Pillars */}
        <div
          ref={pillarsRef}
          className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3"
        >
          {pillars.map(({ icon: Icon, title, body, accent, iconColor }, i) => (
            <div
              key={title}
              className={`group relative rounded-2xl border border-op-border/60 p-8 transition-all duration-500 ease-out hover:-translate-y-0.5 hover:border-op-border hover:shadow-panel-md ${
                pillarsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
              style={{ transitionDelay: pillarsInView ? `${i * 80}ms` : '0ms' }}
            >
              {/* Subtle colored backdrop */}
              <div className={`absolute inset-0 rounded-2xl ${accent} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />

              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-op-bg">
                  <Icon className={`h-5 w-5 ${iconColor}`} strokeWidth={1.75} />
                </div>
                <h3 className="mt-5 text-base font-semibold leading-snug text-op-text">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-op-muted">
                  {body}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Metrics strip */}
        <div
          ref={metricsRef}
          className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-op-border bg-op-border sm:grid-cols-4"
        >
          {metrics.map(({ value, suffix, label, decimals }, i) => (
            <div
              key={label}
              className={`bg-white px-8 py-6 text-center transition-all duration-500 ${
                metricsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
              }`}
              style={{ transitionDelay: metricsInView ? `${i * 60}ms` : '0ms' }}
            >
              <p className="font-mono text-2xl font-semibold tabular-nums text-op-text">
                <Counter value={value} suffix={suffix} decimals={decimals} active={metricsInView} />
              </p>
              <p className="mt-1 text-xs font-medium text-op-muted">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
