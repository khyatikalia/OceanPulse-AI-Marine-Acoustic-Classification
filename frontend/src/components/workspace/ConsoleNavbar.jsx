// components/workspace/ConsoleNavbar.jsx
// ---------------------------------------------------------------------------
// Phase 2: Premium Workspace Navbar
// ---------------------------------------------------------------------------

import { Link } from 'react-router-dom';
import { ArrowLeft, Waves } from 'lucide-react';

export default function ConsoleNavbar() {
  return (
    <header className="sticky top-0 z-50 w-full bg-[#FAFCFF]/80 backdrop-blur-xl border-b border-[#DCEAFB]">
      <nav
        className="mx-auto flex w-full max-w-[1800px] items-center justify-between gap-4 px-6 py-0 lg:px-8"
        style={{ height: '60px' }}
        aria-label="Workspace navigation"
      >
        {/* Brand */}
        <div className="flex items-center gap-4">
          <Link to="/" className="flex shrink-0 items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-b from-blue-500 to-blue-600 shadow-[0_2px_10px_rgba(37,99,235,0.2)] transition-transform group-hover:scale-105">
              <Waves className="h-4 w-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-[1.0625rem] font-bold tracking-tight text-slate-800">
              OceanPulse
            </span>
          </Link>

          {/* Separator */}
          <div className="h-5 w-px bg-slate-200" />

          {/* Context breadcrumb */}
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-semibold text-slate-500">Acoustic Workspace</span>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Live system indicator */}
          <div className="hidden items-center gap-2.5 sm:flex px-3 py-1.5 rounded-full bg-blue-50/50 border border-blue-100/50">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
            </span>
            <span className="text-[12px] font-semibold text-blue-600">System Ready</span>
          </div>

          <div className="h-5 w-px bg-slate-200 hidden sm:block" />

          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-semibold text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={2} />
            <span className="hidden sm:inline">Return Home</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
