// components/workspace/SpectrogramToolbar.jsx
// ---------------------------------------------------------------------------
// Compact toolbar row rendered above the spectrogram image.
// Exposes: Zoom In, Zoom Out, Reset, Fit, Download, Fullscreen.
// Receives all actions as props — contains zero state of its own.
// ---------------------------------------------------------------------------

import { ZoomIn, ZoomOut, Maximize2, Download, RefreshCw, Minimize2 } from 'lucide-react';

const ICON_SIZE = 'h-3.5 w-3.5';

function ToolbarButton({ id, onClick, title, children, disabled = false, highlight = false }) {
  return (
    <button
      id={id}
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      className={`
        inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2.5
        text-[11px] font-semibold leading-none
        transition-all duration-150
        disabled:pointer-events-none disabled:opacity-40
        ${
          highlight
            ? 'border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100'
            : 'border-[#DCEAFB] bg-white text-slate-500 hover:border-blue-200 hover:bg-blue-50/70 hover:text-slate-800'
        }
      `}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="h-5 w-px bg-[#DCEAFB]" aria-hidden="true" />;
}

export default function SpectrogramToolbar({
  onZoomIn,
  onZoomOut,
  onReset,
  onFit,
  onDownload,
  onFullscreen,
  isFullscreen = false,
  canDownload = false,
  zoom,
}) {
  const zoomLabel = `${Math.round(zoom * 100)}%`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCEAFB] bg-white/85 px-2.5 py-2 shadow-[0_4px_16px_rgba(15,23,42,0.035)]">
      {/* Left — zoom controls */}
      <div className="flex items-center gap-1.5 rounded-lg bg-slate-50/80 p-1">
        <span className="px-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Zoom</span>
        <ToolbarButton id="spec-zoom-out" onClick={onZoomOut} title="Zoom out (scroll down)">
          <ZoomOut className={ICON_SIZE} />
        </ToolbarButton>

        {/* Zoom readout */}
        <span className="min-w-[48px] rounded-md border border-[#DCEAFB] bg-white px-2 py-1 text-center font-mono text-[11px] font-semibold text-slate-500 tabular-nums">
          {zoomLabel}
        </span>

        <ToolbarButton id="spec-zoom-in" onClick={onZoomIn} title="Zoom in (scroll up)">
          <ZoomIn className={ICON_SIZE} />
        </ToolbarButton>

        <Divider />

        <ToolbarButton id="spec-reset" onClick={onReset} title="Reset zoom & pan (double-click)">
          <RefreshCw className={ICON_SIZE} />
          <span className="hidden sm:inline">Reset</span>
        </ToolbarButton>

        <ToolbarButton id="spec-fit" onClick={onFit} title="Fit to screen">
          <Minimize2 className={ICON_SIZE} />
          <span className="hidden sm:inline">Fit</span>
        </ToolbarButton>
      </div>

      {/* Right — utility actions */}
      <div className="flex items-center gap-1.5 rounded-lg bg-slate-50/80 p-1">
        <ToolbarButton
          id="spec-download"
          onClick={onDownload}
          title="Download spectrogram PNG"
          disabled={!canDownload}
          highlight
        >
          <Download className={ICON_SIZE} />
          <span className="hidden sm:inline">Download</span>
        </ToolbarButton>

        <ToolbarButton
          id="spec-fullscreen"
          onClick={onFullscreen}
          title={isFullscreen ? 'Exit fullscreen (Esc)' : 'View fullscreen'}
        >
          <Maximize2 className={ICON_SIZE} />
          <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
        </ToolbarButton>
      </div>
    </div>
  );
}
