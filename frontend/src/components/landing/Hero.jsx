// components/landing/Hero.jsx
// ---------------------------------------------------------------------------
// Full-viewport hero. Dark ocean image, deep gradient overlay, large editorial
// headline, subtle animated waveform motif, and two clear CTAs.
//
// Parallax scrolling preserved. No layout changes to other sections.
// ---------------------------------------------------------------------------

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import heroImage from '../../assets/hero-ocean.jpg';

// Animated acoustic waveform bars — pure CSS, decorative
function WaveformDecoration() {
  const bars = [4, 8, 14, 10, 18, 12, 20, 16, 22, 14, 18, 10, 16, 8, 12, 6, 10, 14, 8, 12];
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 overflow-hidden" aria-hidden="true">
      {/* Acoustic waveform SVG */}
      <svg
        className="absolute inset-x-0 bottom-0 h-28 w-full text-white/[0.06]"
        viewBox="0 0 1440 112"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0,56 C60,56 80,20 120,20 C160,20 180,90 220,90 C260,90 280,30 320,30
             C360,30 380,70 420,70 C460,70 480,40 520,40 C560,40 580,80 620,80
             C660,80 680,25 720,25 C760,25 780,65 820,65 C860,65 880,35 920,35
             C960,35 980,75 1020,75 C1060,75 1080,22 1120,22 C1160,22 1180,68 1220,68
             C1260,68 1280,42 1320,42 C1360,42 1380,60 1440,56"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      {/* Fade-to-dark at the bottom */}
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#060A14] to-transparent" />
    </div>
  );
}

// Status pill — top of hero
function StatusPill() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 backdrop-blur-sm">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 animate-ping" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
      </span>
      <span className="text-xs font-medium tracking-wide text-white/70">
        Live Demo · AI Inference Active
      </span>
    </div>
  );
}

export default function Hero() {
  const imgRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const offset = window.scrollY;
        if (imgRef.current) {
          imgRef.current.style.transform = `translate3d(0, ${offset * 0.16}px, 0) scale(1.08)`;
        }
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section
      id="top"
      className="relative flex min-h-screen items-center overflow-hidden bg-[#060A14]"
      aria-label="Introduction"
    >
      {/* Ocean image */}
      <img
        ref={imgRef}
        src={heroImage}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full scale-[1.08] object-cover will-change-transform"
      />

      {/* Layered overlays: darker at bottom for text legibility */}
      <div className="absolute inset-0 bg-[#060A14]/40" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#060A14]/30 via-transparent to-[#060A14]/90" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#060A14]/30 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 section-container pt-24 pb-32 lg:pt-32">
        <div className="mx-auto max-w-3xl">
          {/* Status pill */}
          <div className="animate-fade-in-up mb-8">
            <StatusPill />
          </div>

          {/* Headline */}
          <h1 className="animate-fade-in-up delay-100 font-display text-5xl font-normal leading-[1.1] tracking-tight text-white text-balance sm:text-6xl lg:text-7xl">
            Listen to the Ocean.{' '}
            <span className="italic text-white/70">Understand</span>{' '}
            what moves beneath.
          </h1>

          {/* Subheadline */}
          <p className="animate-fade-in-up delay-200 mt-6 max-w-xl text-lg leading-relaxed text-white/55 sm:text-xl">
            OceanPulse uses deep learning to analyze passive acoustic recordings —
            separating marine mammal vocalizations from commercial vessel noise
            in real time.
          </p>

          {/* CTAs */}
          <div className="animate-fade-in-up delay-300 mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/console"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-7 py-3.5 text-base font-semibold text-white shadow-[0_4px_24px_rgba(37,99,235,0.4)] transition-all hover:bg-brand-600 hover:shadow-[0_8px_32px_rgba(37,99,235,0.5)] active:scale-[0.97]"
            >
              Open Console
              <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-0.5" strokeWidth={2.25} />
            </Link>
            <a
              href="#how-it-works"
              className="btn-ghost-dark justify-center rounded-xl px-7 py-3.5 text-base"
            >
              How it works
            </a>
          </div>

          {/* Metrics strip */}
          <div className="animate-fade-in-up delay-400 mt-16 flex flex-wrap items-center gap-8 border-t border-white/[0.08] pt-8">
            {[
              { value: '1,700+', label: 'Training recordings' },
              { value: '22.05 kHz', label: 'Sample rate' },
              { value: '3.7M', label: 'CNN parameters' },
              { value: '2 classes', label: 'Marine mammal / Vessel' },
            ].map(({ value, label }) => (
              <div key={label}>
                <p className="text-xl font-semibold tracking-tight text-white">{value}</p>
                <p className="mt-0.5 text-xs text-white/45">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom waveform decoration */}
      <WaveformDecoration />

      {/* Scroll indicator */}
      <div className="animate-fade-in delay-500 absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-white/30">Scroll</span>
        <span className="h-6 w-px bg-gradient-to-b from-white/30 to-transparent" />
      </div>
    </section>
  );
}
