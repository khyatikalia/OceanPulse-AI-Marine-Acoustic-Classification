// components/layout/Navbar.jsx
// ---------------------------------------------------------------------------
// Premium navigation: transparent over the hero, frosted-glass when scrolled.
// Minimal link set, one clear primary CTA.
// ---------------------------------------------------------------------------

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';

const navLinks = [
  { label: 'How it Works', href: '#how-it-works' },
  { label: 'Technology',   href: '#technology'   },
  { label: 'Pipeline',     href: '#pipeline'      },
];

// Minimal wordmark — SVG sonar icon + logotype
function OceanPulseMark() {
  return (
    <a href="#top" className="flex shrink-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:rounded-lg">
      {/* Sonar ring icon */}
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center">
        <svg viewBox="0 0 32 32" fill="none" className="h-full w-full" aria-hidden="true">
          <circle cx="16" cy="16" r="13" stroke="rgba(37,99,235,0.18)" strokeWidth="1.5"/>
          <circle cx="16" cy="16" r="8"  stroke="rgba(37,99,235,0.3)"  strokeWidth="1.5"/>
          <circle cx="16" cy="16" r="3"  fill="#2563EB"/>
        </svg>
      </span>
      <span className="text-[1.05rem] font-semibold tracking-tight text-white">
        OceanPulse
      </span>
    </a>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-500 ${
        scrolled || open
          ? 'border-b border-white/[0.07] bg-[#060A14]/80 backdrop-blur-xl shadow-[0_1px_0_rgba(255,255,255,0.04)]'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav
        className="section-container flex items-center justify-between py-4"
        aria-label="Primary"
      >
        <OceanPulseMark />

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 md:flex" role="list">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="text-sm font-medium text-white/60 transition-colors duration-200 hover:text-white/90"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* CTA + mobile hamburger */}
        <div className="flex items-center gap-3">
          <Link
            to="/console"
            className="group hidden items-center gap-1.5 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(37,99,235,0.3)] transition-all hover:bg-brand-600 hover:shadow-[0_6px_20px_rgba(37,99,235,0.3)] active:scale-[0.97] sm:inline-flex"
          >
            Open Console
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2.25} />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-white/70 transition-colors hover:text-white md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-white/[0.07] bg-[#060A14]/95 px-6 py-5 backdrop-blur-xl md:hidden animate-fade-in-down">
          <ul className="flex flex-col gap-5" role="list">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium text-white/70 transition-colors hover:text-white"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-white/[0.07] pt-5">
            <Link
              to="/console"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Open Console
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.25} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
