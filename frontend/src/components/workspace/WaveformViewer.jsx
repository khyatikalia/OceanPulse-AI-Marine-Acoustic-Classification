// components/workspace/WaveformViewer.jsx
// ---------------------------------------------------------------------------
// Displays the WaveSurfer waveform and playback controls.
//
// NOTE: The useWaveform hook has been LIFTED to VisualizationPanel so that
// playback state (currentTime, duration, seekToTime) is available to the
// spectrogram tab for synchronization. This component receives the hook
// return value as the `playback` prop instead of calling the hook itself.
// ---------------------------------------------------------------------------

import { useEffect } from 'react';
import { AudioWaveform, AlertCircle } from 'lucide-react';
import AudioControls from './AudioControls.jsx';

const SKIP_SECONDS = 5;

function isTypingIntoField(target) {
  const tag = target?.tagName?.toLowerCase();
  return tag === 'input' || tag === 'textarea' || target?.isContentEditable;
}

export default function WaveformViewer({ file, playback }) {
  const {
    containerRef,
    isReady,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    error,
    togglePlayPause,
    stop,
    skip,
    setVolume,
    toggleMute,
  } = playback;

  // Space → play/pause, Left/Right arrows → skip backward/forward.
  // Only active while a recording is loaded, and ignored while the user is
  // typing into any input elsewhere on the page.
  useEffect(() => {
    if (!file) return undefined;

    const handleKeyDown = (event) => {
      if (isTypingIntoField(event.target)) return;

      if (event.code === 'Space') {
        event.preventDefault();
        togglePlayPause();
      } else if (event.code === 'ArrowLeft') {
        event.preventDefault();
        skip(-SKIP_SECONDS);
      } else if (event.code === 'ArrowRight') {
        event.preventDefault();
        skip(SKIP_SECONDS);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [file, togglePlayPause, skip]);

  if (!file) {
    return (
      <div
        className="relative flex h-full min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-inner border border-dashed border-surface-border bg-surface-hover/60 px-6 py-10"
        role="region"
        aria-label="Waveform viewer — no file loaded"
      >
        <svg
          className="pointer-events-none absolute inset-x-6 top-1/2 h-16 w-[calc(100%-3rem)] -translate-y-1/2 text-ink-300/70"
          viewBox="0 0 600 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line x1="0" y1="30" x2="600" y2="30" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 6" strokeLinecap="round" />
        </svg>

        <div className="relative flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-panel">
            <AudioWaveform className="h-5 w-5 text-ink-400" strokeWidth={1.9} />
          </span>
          <p className="mt-4 text-sm font-semibold text-ink-700">No recording loaded.</p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-400">
            Upload an audio file to visualize its amplitude over time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex h-full min-h-0 flex-col rounded-inner border border-surface-border bg-surface-hover/40 px-4 py-4 sm:px-5 sm:py-5"
      role="region"
      aria-label="Audio waveform viewer"
    >
      <div className="relative flex min-h-0 flex-1 items-center">
        {!isReady && !error && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex items-center gap-2 text-xs font-medium text-ink-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400" />
              Decoding waveform…
            </div>
          </div>
        )}

        {error && (
          <div className="flex w-full flex-col items-center justify-center gap-2 py-10 text-center">
            <AlertCircle className="h-5 w-5 text-status-danger" strokeWidth={2} />
            <p className="text-xs font-semibold text-status-danger">{error}</p>
          </div>
        )}

        <div
          ref={containerRef}
          className={`w-full transition-opacity duration-500 ${isReady ? 'opacity-100' : 'opacity-0'} ${error ? 'hidden' : ''}`}
        />
      </div>

      <AudioControls
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        isMuted={isMuted}
        disabled={!isReady}
        onTogglePlayPause={togglePlayPause}
        onStop={stop}
        onSkip={skip}
        onVolumeChange={setVolume}
        onToggleMute={toggleMute}
      />
    </div>
  );
}
