// components/workspace/SpectrogramViewer.jsx
// ---------------------------------------------------------------------------
// Production-quality Mel Spectrogram viewer — Phase 2.
//
// New in this revision:
//   • Synchronized playback cursor — a thin vertical line that tracks
//     WaveSurfer's currentTime in real-time. Positioned relative to the
//     image so it moves correctly at any zoom / pan level.
//   • Click-to-seek — single-clicking the spectrogram (without dragging)
//     calls seekToTime() so WaveSurfer jumps to that position. Drag moves
//     the pan viewport as before; only pointer-up after zero movement seeks.
//   • isPlaying indicator badge in the toolbar area.
//
// States (unchanged from Phase 1):
//   idle    — no file provided
//   loading — POST /api/v1/spectrogram in-flight
//   ready   — PNG received and displayed
//   error   — network failure or invalid response
//
// Interactions (ready state):
//   • Mouse-wheel zoom centred at cursor
//   • Click-drag pan
//   • Single click → seek playback to clicked time position
//   • Double-click → reset pan / zoom to 1×
//   • Toolbar: Zoom In / Out / Reset / Fit / Download / Fullscreen
//   • Fullscreen modal
// ---------------------------------------------------------------------------

import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Layers, RefreshCw } from 'lucide-react';
import useSpectrogram, { SPECTROGRAM_PHASE } from '../../hooks/useSpectrogram.js';
import SpectrogramToolbar from './SpectrogramToolbar.jsx';
import FullscreenSpectrogram from './FullscreenSpectrogram.jsx';

// ── Constants ────────────────────────────────────────────────────────────────
const ZOOM_STEP        = 0.25;
const ZOOM_MIN         = 0.5;
const ZOOM_MAX         = 10;
const WHEEL_SENSITIVITY = 0.0008;
// Pointer must move more than this many px to be treated as a pan, not a click
const DRAG_THRESHOLD_PX = 5;

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

// ── Skeleton loader ───────────────────────────────────────────────────────────
function SpectrogramSkeleton() {
  return (
    <div className="flex h-full min-h-[300px] flex-col overflow-hidden rounded-inner border border-surface-border bg-surface-hover/40">
      <div className="flex flex-1 flex-col gap-0.5 p-3">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="shimmer-bg flex-1 rounded"
            style={{ opacity: 1 - i * 0.055, animationDelay: `${i * 60}ms` }}
          />
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-surface-border px-4 py-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="shimmer-bg h-2 w-8 rounded" />
        ))}
      </div>
      <div className="flex items-center justify-center gap-2 border-t border-surface-border py-3">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sonar-500" />
        <p className="text-xs font-semibold tracking-wide text-ink-400">
          Generating Mel Spectrogram…
        </p>
      </div>
    </div>
  );
}

// ── Idle placeholder ──────────────────────────────────────────────────────────
function SpectrogramIdle() {
  return (
    <div className="relative flex h-full min-h-[300px] flex-col items-center justify-center overflow-hidden rounded-inner border border-dashed border-surface-border bg-surface-hover/60 px-6 py-10">
      <svg
        className="pointer-events-none absolute inset-6 h-[calc(100%-3rem)] w-[calc(100%-3rem)] text-ink-300/40"
        viewBox="0 0 600 260"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={`h-${i}`} x1="0" y1={(i + 1) * 32.5} x2="600" y2={(i + 1) * 32.5} stroke="currentColor" strokeWidth="1" />
        ))}
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={`v-${i}`} x1={(i + 1) * 50} y1="0" x2={(i + 1) * 50} y2="260" stroke="currentColor" strokeWidth="1" />
        ))}
      </svg>
      <div className="relative flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-panel">
          <Layers className="h-5 w-5 text-ink-400" strokeWidth={1.9} />
        </span>
        <p className="mt-4 text-sm font-semibold text-ink-700">Mel spectrogram will appear here</p>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-400">
          Upload a WAV recording and click <strong>Analyze</strong> to generate the
          log-scale frequency visualization.
        </p>
      </div>
    </div>
  );
}

// ── Error state ───────────────────────────────────────────────────────────────
function SpectrogramError({ message, onRetry }) {
  return (
    <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-4 rounded-inner border border-status-danger/20 bg-red-50/60 px-6 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100">
        <AlertTriangle className="h-5 w-5 text-status-danger" strokeWidth={1.9} />
      </span>
      <div>
        <p className="text-sm font-semibold text-status-danger">Spectrogram generation failed</p>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-500">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg border border-status-danger/30 bg-white px-4 py-2 text-xs font-semibold text-status-danger shadow-panel transition hover:bg-red-50 active:scale-[0.97]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}

// ── Axis labels overlay ───────────────────────────────────────────────────────
function AxisLabels() {
  const freqLabels = ['8k', '4k', '2k', '1k', '500', '250', '0'];
  return (
    <>
      <div className="pointer-events-none absolute bottom-0 left-0 top-0 flex w-8 flex-col items-end justify-between py-1 pr-1">
        {freqLabels.map((label) => (
          <span key={label} className="font-mono text-[9px] leading-none text-ink-400/70">
            {label}
          </span>
        ))}
      </div>
      <div
        className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2"
        style={{ writingMode: 'vertical-rl', transform: 'translateY(-50%) rotate(180deg)' }}
      >
        <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-ink-300">Hz</span>
      </div>
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-4">
        <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-ink-300">Time →</span>
      </div>
    </>
  );
}

// ── Playback cursor overlay ──────────────────────────────────────────────────
// Rendered INSIDE the transform wrapper so it moves perfectly with pan/zoom.
function PlaybackCursor({ currentTime, duration, isPlaying }) {
  if (!duration || currentTime == null) return null;
  const pct = clamp((currentTime / duration) * 100, 0, 100);

  return (
    <div
      aria-hidden="true"
      role="presentation"
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: `${pct}%`,
        width: '2px',
        transform: 'translateX(-50%)',
        background: isPlaying
          ? 'rgba(103, 232, 249, 0.95)'  // sonar-300 — bright when playing
          : 'rgba(103, 232, 249, 0.55)', // dimmer when paused
        boxShadow: isPlaying
          ? '0 0 8px 2px rgba(103, 232, 249, 0.5), 0 0 2px 0 rgba(103, 232, 249, 0.9)'
          : '0 0 4px 1px rgba(103, 232, 249, 0.25)',
        pointerEvents: 'none',
        zIndex: 20,
        transition: 'left 0.05s linear, background 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      {/* Cursor top pip */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: 'rgba(103, 232, 249, 0.95)',
          boxShadow: '0 0 4px 2px rgba(103, 232, 249, 0.5)',
        }}
      />
    </div>
  );
}

// ── Main viewer ───────────────────────────────────────────────────────────────
/**
 * @param {{
 *   file: File|null,
 *   currentTime: number,
 *   duration: number,
 *   seekToTime: (seconds: number) => void,
 *   isPlaying: boolean,
 * }} props
 */
export default function SpectrogramViewer({ file, currentTime = 0, duration = 0, seekToTime, isPlaying = false }) {
  const { phase, isLoading, isReady, hasError, dataUri, error, downloadSpectrogram } =
    useSpectrogram(file);

  // ── Pan / zoom state ─────────────────────────────────────────────────────
  const [zoom, setZoom]           = useState(1);
  const [pan,  setPan]            = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef          = useRef(null);   // outer pan/zoom container
  const imgWrapperRef         = useRef(null);   // inner transformed wrapper (img + cursor)
  const isDraggingRef         = useRef(false);
  const lastPosRef            = useRef({ x: 0, y: 0 });
  const pointerDownPosRef     = useRef({ x: 0, y: 0 });
  const hadSignificantDragRef = useRef(false);

  // Reset transform when a new spectrogram arrives
  useEffect(() => {
    if (isReady) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
  }, [isReady, dataUri]);

  // ── Wheel zoom ─────────────────────────────────────────────────────────
  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const delta = -e.deltaY * WHEEL_SENSITIVITY * 8;
    setZoom((z) => clamp(z + delta * z, ZOOM_MIN, ZOOM_MAX));
  }, []);

  useEffect(() => {
    if (!isReady) return;
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel, isReady]);

  // ── Pointer: drag-to-pan + click-to-seek ───────────────────────────────
  const handlePointerDown = useCallback((e) => {
    if (e.button !== 0) return;
    isDraggingRef.current = true;
    hadSignificantDragRef.current = false;
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback((e) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    const totalDx = Math.abs(e.clientX - pointerDownPosRef.current.x);
    const totalDy = Math.abs(e.clientY - pointerDownPosRef.current.y);
    if (totalDx > DRAG_THRESHOLD_PX || totalDy > DRAG_THRESHOLD_PX) {
      hadSignificantDragRef.current = true;
    }
    setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
  }, []);

  const handlePointerUp = useCallback(
    (e) => {
      if (!isDraggingRef.current) return;

      const wasTap = !hadSignificantDragRef.current;
      isDraggingRef.current = false;
      hadSignificantDragRef.current = false;

      // Single tap without drag → seek to clicked time position
      if (wasTap && seekToTime && duration > 0 && imgWrapperRef.current) {
        const rect = imgWrapperRef.current.getBoundingClientRect();
        const fraction = (e.clientX - rect.left) / rect.width;
        seekToTime(clamp(fraction, 0, 1) * duration);
      }
    },
    [seekToTime, duration],
  );

  const handlePointerLeave = useCallback(() => {
    isDraggingRef.current = false;
    hadSignificantDragRef.current = false;
  }, []);

  // ── Double-click: reset view ────────────────────────────────────────────
  const handleDoubleClick = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  // ── Toolbar actions ─────────────────────────────────────────────────────
  const zoomIn  = useCallback(() => setZoom((z) => clamp(z + ZOOM_STEP, ZOOM_MIN, ZOOM_MAX)), []);
  const zoomOut = useCallback(() => setZoom((z) => clamp(z - ZOOM_STEP, ZOOM_MIN, ZOOM_MAX)), []);
  const resetView = useCallback(() => { setZoom(1); setPan({ x: 0, y: 0 }); }, []);
  const fitToScreen = useCallback(() => { setZoom(1); setPan({ x: 0, y: 0 }); }, []);

  // ── Render ──────────────────────────────────────────────────────────────
  if (phase === SPECTROGRAM_PHASE.IDLE) return <SpectrogramIdle />;
  if (isLoading) return <SpectrogramSkeleton />;
  if (hasError) return <SpectrogramError message={error} />;

  const canSeek = Boolean(seekToTime && duration > 0);

  // Image styles — NO transform here (transform is on the wrapper div now)
  const imgStyle = {
    maxWidth: '100%',
    maxHeight: '100%',
    width: 'auto',
    height: 'auto',
    objectFit: 'contain',
    imageRendering: zoom > 2 ? 'crisp-edges' : 'auto',
    userSelect: 'none',
    display: 'block',
    pointerEvents: 'none',
  };

  // Transform wrapper: img + cursor move together
  const imgWrapperStyle = {
    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
    transformOrigin: 'center center',
    transition: isDraggingRef.current ? 'none' : 'transform 0.08s ease-out',
    position: 'relative',
    lineHeight: 0,
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  const fileName = file?.name
    ? `spectrogram_${file.name.replace(/\.[^.]+$/, '')}.png`
    : 'mel_spectrogram.png';

  return (
    <>
      <div className="flex h-full min-h-0 flex-col animate-fade-in">
        {/* Toolbar */}
        <SpectrogramToolbar
          zoom={zoom}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onReset={resetView}
          onFit={fitToScreen}
          onDownload={downloadSpectrogram}
          onFullscreen={() => setIsFullscreen(true)}
          canDownload={isReady}
          isFullscreen={false}
          isPlaying={isPlaying}
          hasPlayback={canSeek}
        />

        {/* Image canvas with axis decorations */}
        <div
          className="relative flex-1 overflow-hidden rounded-inner border border-surface-border bg-[#0b0f1a]"
          role="figure"
          aria-label="Mel spectrogram — log-scale frequency versus time"
        >
          <AxisLabels />

          {/* Pannable / zoomable / seekable area */}
          <div
            ref={containerRef}
            className="absolute inset-0 ml-8 mb-5 flex items-center justify-center overflow-hidden select-none"
            style={{ cursor: isDraggingRef.current ? 'grabbing' : (canSeek ? 'crosshair' : 'grab') }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerLeave}
            onDoubleClick={handleDoubleClick}
            aria-label={
              canSeek
                ? 'Spectrogram. Click to seek audio playback. Drag to pan, scroll to zoom, double-click to reset.'
                : 'Spectrogram. Drag to pan, scroll to zoom, double-click to reset.'
            }
          >
            {/* ── Transform wrapper: img + cursor move as a single unit ── */}
            <div ref={imgWrapperRef} style={imgWrapperStyle}>
              <img
                src={dataUri}
                alt="Mel spectrogram – log-scale frequency vs time visualization"
                style={imgStyle}
                draggable={false}
              />

              {/* Synchronized playback cursor — inside the transform so it
                  moves correctly at any zoom/pan level */}
              <PlaybackCursor
                currentTime={currentTime}
                duration={duration}
                isPlaying={isPlaying}
              />
            </div>
          </div>

          {/* Interaction hint */}
          <div className="pointer-events-none absolute bottom-2 right-3 flex items-center gap-1.5 rounded-md bg-black/40 px-2 py-1 backdrop-blur-sm">
            <span className="font-mono text-[9px] text-white/40">
              {canSeek ? 'click to seek · scroll · drag · dbl-click' : 'scroll · drag · dbl-click'}
            </span>
          </div>
        </div>

        {/* Bottom metadata strip */}
        <div className="mt-2 flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 rounded-badge border border-sonar-500/30 bg-sonar-50 px-2 py-0.5 text-[10px] font-semibold text-sonar-500">
              Log-Mel
            </span>
            <span className="inline-flex items-center gap-1 rounded-badge border border-surface-border bg-surface-hover px-2 py-0.5 text-[10px] font-semibold text-ink-400">
              128 Mel bins · 22.05 kHz
            </span>
            {/* Now-playing indicator */}
            {isPlaying && (
              <span className="inline-flex items-center gap-1 rounded-badge border border-sonar-500/30 bg-sonar-50 px-2 py-0.5 text-[10px] font-semibold text-sonar-500 animate-fade-in">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inset-0 rounded-full bg-sonar-500 animate-ping opacity-75" />
                  <span className="relative rounded-full h-1.5 w-1.5 bg-sonar-500" />
                </span>
                Playing
              </span>
            )}
          </div>
          <span className="text-[10px] text-ink-300">{file?.name ?? ''}</span>
        </div>
      </div>

      {/* Fullscreen modal */}
      {isFullscreen && (
        <FullscreenSpectrogram
          dataUri={dataUri}
          fileName={fileName}
          onClose={() => setIsFullscreen(false)}
        />
      )}
    </>
  );
}
