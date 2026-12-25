// components/landing/HowItWorks.jsx
// ---------------------------------------------------------------------------
// Premium "How It Works" section — redesigned as an alternating numbered
// process with large step numbers as typographic elements, connected by a
// vertical timeline line. This replaces the horizontal icon-card flow.
//
// All 4 pipeline steps are preserved.
// ---------------------------------------------------------------------------

import { UploadCloud, AudioWaveform, Cpu, Target } from 'lucide-react';
import useInView from '../../hooks/useInView.js';

const steps = [
  {
    number: '01',
    icon: UploadCloud,
    title: 'Upload a recording',
    description:
      'Drag and drop a WAV hydrophone recording into the console. OceanPulse reads the real audio metadata — duration, sample rate, channel count — directly from the file. No pre-processing or format conversion needed.',
    detail: 'Accepts standard PCM WAV · 22.05 kHz recommended',
  },
  {
    number: '02',
    icon: AudioWaveform,
    title: 'Generate the spectrogram',
    description:
      'The backend converts the audio waveform into a Mel spectrogram using Librosa. This frequency-over-time representation is the visual language the neural network reads — the same way humans read a score.',
    detail: '128 Mel bins · log-scale amplitude · interactive zoom',
  },
  {
    number: '03',
    icon: Cpu,
    title: 'CNN inference',
    description:
      'A convolutional neural network scans the spectrogram for learned acoustic patterns. The model was trained on thousands of labeled recordings from two peer-reviewed archives and runs fully offline.',
    detail: 'TensorFlow · 3.7M parameters · <1 second inference',
  },
  {
    number: '04',
    icon: Target,
    title: 'Explainable result',
    description:
      'The prediction is returned with a confidence score, ranked class probabilities, and a natural-language interpretation. Every result is traceable — not a black box.',
    detail: 'Marine mammal vocalization · Container ship noise',
  },
];

export default function HowItWorks() {
  const [ref, inView] = useInView({ threshold: 0.1 });

  return (
    <section
      id="how-it-works"
      className="relative bg-[#060A14] py-24 sm:py-32"
      aria-label="How it works"
    >
      {/* Subtle top border glow */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="section-container">
        {/* Section header */}
        <div className="max-w-xl">
          <p className="section-eyebrow--light section-eyebrow">Pipeline</p>
          <div className="mt-4 h-px w-12 bg-gradient-to-r from-sonar-500 to-transparent" />
          <h2 className="mt-6 font-display text-3xl font-normal leading-[1.2] tracking-tight text-white sm:text-4xl text-balance">
            From raw audio to{' '}
            <em className="text-white/60">acoustic intelligence</em>
            {' '}in four steps.
          </h2>
        </div>

        {/* Steps */}
        <div ref={ref} className="mt-20 space-y-0">
          {steps.map(({ number, icon: Icon, title, description, detail }, i) => {
            const isEven = i % 2 === 1;
            return (
              <div
                key={number}
                className={`group relative grid grid-cols-1 gap-8 border-t border-white/[0.07] py-12 transition-all duration-700 ease-out lg:grid-cols-12 lg:gap-12 ${
                  inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
                style={{ transitionDelay: inView ? `${i * 100}ms` : '0ms' }}
              >
                {/* Step number — large typographic element */}
                <div className={`flex items-start lg:col-span-2 ${isEven ? 'lg:order-3' : ''}`}>
                  <span className="font-mono text-[4rem] font-bold leading-none tracking-tighter text-white/[0.06] group-hover:text-white/[0.1] transition-colors duration-500 select-none">
                    {number}
                  </span>
                </div>

                {/* Icon column */}
                <div className={`hidden items-start pt-1 lg:flex lg:col-span-1 lg:justify-center ${isEven ? 'lg:order-2' : ''}`}>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm group-hover:border-sonar-500/30 group-hover:bg-sonar-500/8 transition-all duration-300">
                    <Icon className="h-5 w-5 text-white/50 group-hover:text-sonar-300 transition-colors duration-300" strokeWidth={1.75} />
                  </div>
                </div>

                {/* Content */}
                <div className={`lg:col-span-9 ${isEven ? 'lg:order-1' : ''}`}>
                  {/* Mobile icon */}
                  <div className="mb-4 flex items-center gap-3 lg:hidden">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                      <Icon className="h-[18px] w-[18px] text-white/50" strokeWidth={1.75} />
                    </div>
                    <span className="font-mono text-xs font-semibold text-white/30">{number}</span>
                  </div>

                  <h3 className="text-xl font-semibold tracking-tight text-white">
                    {title}
                  </h3>
                  <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-white/50">
                    {description}
                  </p>
                  <p className="mt-4 font-mono text-xs text-sonar-500/70">
                    {detail}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Final bottom border */}
          <div className="border-t border-white/[0.07]" />
        </div>
      </div>

      {/* Bottom border glow */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </section>
  );
}
