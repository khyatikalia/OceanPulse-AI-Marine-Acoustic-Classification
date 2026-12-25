// components/workspace/FullscreenSpectrogram.jsx
// ---------------------------------------------------------------------------
// Modal overlay that displays the spectrogram at maximum viewport size.
// Features:
//   - Smooth fade-in / fade-out animation
//   - Keyboard: Escape to close
//   - Same pan/zoom canvas as the inline viewer, reset on open
//   - Download button
//   - Accessible: focus-trapped close button, aria-modal
// ---------------------------------------------------------------------------

import { useEffect, useRef, useCallback, useState } from 'react';
import { X, Download, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';

const ZOOM_STEP = 0.2;
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 8;
const WHEEL_SENSITIVITY = 0.001;

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

export default function FullscreenSpectrogram({ dataUri, fileName, onClose }) {
  const overlayRef = useRef(null);
  const imgRef = useRef(null);
  const containerRef = useRef(null);

  // Transform state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const isDraggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Prevent body scroll while modal is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Reset transform when modal opens with a new image
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [dataUri]);

  // ── Mouse-wheel zoom ──────────────────────────────────────────────────────
  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const delta = -e.deltaY * WHEEL_SENSITIVITY * 8;
    setZoom((z) => clamp(z + delta * z, ZOOM_MIN, ZOOM_MAX));
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  // ── Pointer drag / pan ────────────────────────────────────────────────────
  const handlePointerDown = useCallback((e) => {
    if (e.button !== 0) return;
    isDraggingRef.current = true;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback((e) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
  }, []);

  const handlePointerUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  // ── Double-click reset ────────────────────────────────────────────────────
  const handleDoubleClick = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  // ── Toolbar actions ───────────────────────────────────────────────────────
  const zoomIn = () => setZoom((z) => clamp(z + ZOOM_STEP, ZOOM_MIN, ZOOM_MAX));
  const zoomOut = () => setZoom((z) => clamp(z - ZOOM_STEP, ZOOM_MIN, ZOOM_MAX));
  const reset = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  const download = useCallback(() => {
    const link = document.createElement('a');
    link.href = dataUri;
    link.download = fileName;
    link.click();
  }, [dataUri, fileName]);

  const handleOverlayClick = useCallback((e) => {
    if (e.target === overlayRef.current) onClose();
  }, [onClose]);

  const imgStyle = {
    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
    transformOrigin: 'center center',
    transition: isDraggingRef.current ? 'none' : 'transform 0.05s ease-out',
    cursor: isDraggingRef.current ? 'grabbing' : 'grab',
    maxWidth: '90vw',
    maxHeight: '78vh',
    width: 'auto',
    height: 'auto',
    objectFit: 'contain',
    imageRendering: zoom > 2 ? 'pixelated' : 'auto',
    userSelect: 'none',
    pointerEvents: 'none', // let the container handle pointer events
  };

  return (
    /* Backdrop */
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center animate-fade-in"
      style={{ background: 'rgba(8, 12, 24, 0.92)', backdropFilter: 'blur(6px)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Mel Spectrogram – fullscreen view"
    >
      {/* ── Top bar ── */}
      <div className="flex w-full max-w-5xl items-center justify-between px-6 pb-4 pt-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-sonar-300/70">
            Mel Spectrogram
          </p>
          <h2 className="mt-0.5 font-display text-lg font-normal text-white/90">
            Log-scale Frequency Analysis
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* Zoom readout */}
          <span className="font-mono text-xs font-semibold tabular-nums text-white/50">
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            onClick={zoomOut}
            title="Zoom out"
            aria-label="Zoom out"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={zoomIn}
            title="Zoom in"
            aria-label="Zoom in"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={reset}
            title="Reset zoom & pan"
            aria-label="Reset zoom and pan"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <span className="mx-1 h-5 w-px bg-white/10" />

          <button
            type="button"
            onClick={download}
            title="Download PNG"
            aria-label="Download spectrogram PNG"
            className="flex h-8 items-center gap-1.5 rounded-lg border border-sonar-500/40 bg-sonar-500/20 px-3 text-[11px] font-semibold text-sonar-300 transition hover:bg-sonar-500/30"
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </button>

          <button
            id="spec-fullscreen-close"
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen (Escape)"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/50 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ── Spectrogram canvas ── */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        className="relative flex flex-1 w-full items-center justify-center overflow-hidden select-none"
        style={{ cursor: isDraggingRef.current ? 'grabbing' : 'grab' }}
      >
        <img
          ref={imgRef}
          src={dataUri}
          alt="Mel spectrogram – log-scale frequency vs time"
          style={imgStyle}
          draggable={false}
        />
      </div>

      {/* ── Bottom hint ── */}
      <p className="py-4 text-center text-[11px] text-white/25">
        Scroll to zoom · Drag to pan · Double-click to reset · Esc to close
      </p>
    </div>
  );
}
