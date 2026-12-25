// components/layout/Footer.jsx
// ---------------------------------------------------------------------------
// Premium footer. Dark palette to match CTA section above it.
// ---------------------------------------------------------------------------

import { AudioWaveform } from 'lucide-react';

function GithubMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.93.58.1.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.07.78 2.16 0 1.56-.01 2.82-.01 3.2 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

const linkGroups = [
  {
    heading: 'Project',
    links: [
      { label: 'GitHub', href: '#', icon: GithubMark },
      { label: 'Documentation', href: '#' },
    ],
  },
  {
    heading: 'Built with',
    links: [
      { label: 'TensorFlow', href: 'https://www.tensorflow.org' },
      { label: 'FastAPI', href: 'https://fastapi.tiangolo.com' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#060A14]">
      <div className="section-container py-14">
        <div className="flex flex-col gap-12 sm:flex-row sm:justify-between">
          <div className="max-w-xs">
            <a href="#top" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/10">
                <AudioWaveform className="h-4 w-4 text-brand-500" strokeWidth={2.25} />
              </span>
              <span className="text-[1.05rem] font-semibold tracking-tight text-white">
                OceanPulse
              </span>
            </a>
            <p className="mt-3 text-sm leading-relaxed text-white/50">
              AI-powered Passive Acoustic Monitoring
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:flex sm:gap-16">
            {linkGroups.map((group) => (
              <div key={group.heading}>
                <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-white/30">
                  {group.heading}
                </h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        target={link.href.startsWith('http') ? '_blank' : undefined}
                        rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="flex items-center gap-1.5 text-sm font-medium text-white/60 transition-colors hover:text-white"
                      >
                        {link.icon ? <link.icon className="h-3.5 w-3.5" /> : null}
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 border-t border-white/[0.07] pt-8 flex items-center justify-between">
          <p className="text-xs text-white/40">
            &copy; {new Date().getFullYear()} OceanPulse. All rights reserved.
          </p>
          <p className="text-xs text-white/40">
            Open Source
          </p>
        </div>
      </div>
    </footer>
  );
}
