// components/landing/TechnologyRow.jsx
// ---------------------------------------------------------------------------
// Redesigned as a clean two-column table-style layout — left: stack name
// + role label, right: description. Inspired by Vercel's "Built on" sections.
// All 6 technologies preserved.
// ---------------------------------------------------------------------------

import { Cpu, Zap, Atom, AudioLines, Ship, Database } from 'lucide-react';
import useInView from '../../hooks/useInView.js';

const technologies = [
  {
    icon: Cpu,
    name: 'TensorFlow',
    role: 'ML Framework',
    description: 'Trains and serves the convolutional neural network that powers every prediction.',
  },
  {
    icon: Zap,
    name: 'FastAPI',
    role: 'API Layer',
    description: 'High-performance Python API that wraps model inference and spectrogram generation.',
  },
  {
    icon: Atom,
    name: 'React',
    role: 'Frontend',
    description: 'The console interface, visualization panels, and real-time AI reveal experience.',
  },
  {
    icon: AudioLines,
    name: 'Librosa',
    role: 'Audio Processing',
    description: 'Converts raw waveforms into Mel spectrograms. Handles all audio feature extraction.',
  },
  {
    icon: Ship,
    name: 'DeepShip Dataset',
    role: 'Training Data',
    description: 'A labeled archive of real underwater vessel-noise recordings used in model training.',
  },
  {
    icon: Database,
    name: 'Watkins Dataset',
    role: 'Training Data',
    description: 'A peer-reviewed bioacoustic archive of marine mammal vocalizations from WHOI.',
  },
];

export default function TechnologyRow() {
  const [ref, inView] = useInView({ threshold: 0.1 });

  return (
    <section id="technology" className="bg-white py-24 sm:py-32" aria-label="Technology stack">
      <div className="section-container">
        {/* Header */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="section-eyebrow">Technology</p>
            <div className="section-divider" />
            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-op-text sm:text-4xl text-balance leading-[1.2]">
              Built on a proven,<br />
              <span className="text-op-muted font-normal">open-source stack.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-op-muted lg:text-right">
            No proprietary infrastructure. Every component is open-source, auditable, and reproducible.
          </p>
        </div>

        {/* Tech table */}
        <div ref={ref} className="mt-16 divide-y divide-op-border/60 border-y border-op-border/60">
          {technologies.map(({ icon: Icon, name, role, description }, i) => (
            <div
              key={name}
              className={`group flex flex-col gap-4 py-5 transition-all duration-500 ease-out sm:flex-row sm:items-center sm:gap-8 ${
                inView ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'
              }`}
              style={{ transitionDelay: inView ? `${i * 55}ms` : '0ms' }}
            >
              {/* Icon + name */}
              <div className="flex items-center gap-4 sm:w-48 sm:shrink-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-op-border bg-op-bg transition-all duration-200 group-hover:border-brand-200 group-hover:bg-brand-50">
                  <Icon className="h-[18px] w-[18px] text-op-muted transition-colors duration-200 group-hover:text-brand-500" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-op-text">{name}</p>
                  <p className="text-xs font-medium text-op-muted/70">{role}</p>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm leading-relaxed text-op-muted sm:flex-1">
                {description}
              </p>

              {/* Hover accent line */}
              <div className="hidden h-4 w-px bg-op-border group-hover:bg-brand-200 transition-colors duration-200 sm:block" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
