// components/landing/CTA.jsx
// ---------------------------------------------------------------------------
// Dark CTA section — matches the hero's color palette, creating bookend
// symmetry on the landing page. Strong headline, two clear action buttons.
// ---------------------------------------------------------------------------

import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

function GithubMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.93.58.1.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.07.78 2.16 0 1.56-.01 2.82-.01 3.2 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export default function CTA() {
  return (
    <section
      id="cta"
      className="relative overflow-hidden bg-[#060A14] py-24 sm:py-32"
      aria-label="Get started"
    >
      {/* Top border glow */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Radial light source — subtle brand glow behind the headline */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        aria-hidden="true"
      >
        <div className="h-[600px] w-[600px] rounded-full bg-brand-500/10 blur-[120px]" />
      </div>

      <div className="section-container relative">
        <div className="mx-auto max-w-3xl text-center">
          {/* Eyebrow */}
          <p className="section-eyebrow--light section-eyebrow">
            Ready to analyze
          </p>

          {/* Headline */}
          <h2 className="mt-6 font-display text-4xl font-normal leading-[1.15] tracking-tight text-white sm:text-5xl text-balance">
            Hear what's hiding<br />
            <em className="text-white/55">beneath the surface.</em>
          </h2>

          {/* Body */}
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/45 sm:text-lg">
            Drop in a real hydrophone recording and watch the AI classify it in under a second.
            No signup. No cloud dependency. No black box.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/console"
              className="group inline-flex items-center gap-2 rounded-xl bg-brand-500 px-8 py-4 text-base font-semibold text-white shadow-[0_4px_24px_rgba(37,99,235,0.4)] transition-all hover:bg-brand-600 hover:shadow-[0_8px_32px_rgba(37,99,235,0.5)] active:scale-[0.97]"
            >
              Open Console — it's free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2.25} />
            </Link>

            <a
              href="#"
              className="btn-ghost-dark rounded-xl px-8 py-4 text-base"
            >
              <GithubMark className="h-4 w-4" />
              View Source
            </a>
          </div>

          {/* Trust signal */}
          <p className="mt-8 text-xs font-medium text-white/25">
            Open source · No account required · Runs on your machine
          </p>
        </div>
      </div>
    </section>
  );
}
