// components/workspace/FFTPanel.jsx
// ---------------------------------------------------------------------------
// Redesigned empty state for FFT.
// ---------------------------------------------------------------------------

import { BarChart3 } from 'lucide-react';

export default function FFTPanel() {
  return (
    <div className="relative flex h-full min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-white/10 bg-white/5 px-6 py-10">
      {/* Decorative frequency-axis baseline */}
      <svg
        className="pointer-events-none absolute inset-6 h-[calc(100%-3rem)] w-[calc(100%-3rem)] text-white/10"
        viewBox="0 0 600 260"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <line x1="0" y1="260" x2="600" y2="260" stroke="currentColor" strokeWidth="1.5" />
        <line x1="0" y1="0" x2="0" y2="260" stroke="currentColor" strokeWidth="1.5" />
        {Array.from({ length: 11 }).map((_, i) => (
          <line
            key={i}
            x1={(i + 1) * 50}
            y1="260"
            x2={(i + 1) * 50}
            y2="248"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        ))}
      </svg>

      <div className="relative flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 border border-white/10">
          <BarChart3 className="h-5 w-5 text-white/60" strokeWidth={1.9} />
        </span>
        <p className="mt-4 text-[0.8125rem] font-semibold text-white/90">Frequency spectrum will appear here</p>
        <p className="mt-1 max-w-[260px] text-[0.75rem] leading-relaxed text-white/50">
          An FFT breakdown of dominant frequencies will be plotted after analysis.
        </p>
      </div>
    </div>
  );
}
