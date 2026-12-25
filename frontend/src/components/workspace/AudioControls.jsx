// components/workspace/AudioControls.jsx
// ---------------------------------------------------------------------------
// Playback controls for the waveform viewer.
//
// Phase 2 improvements:
//   • active:scale-[0.95] press feedback on all icon buttons
//   • active:scale-[0.97] press feedback on the primary play/pause button
//   • Visible focus rings on every interactive element
//   • aria-live="polite" on the time counter for screen reader announcements
//   • Better volume slider ARIA labeling
//   • Improved visual hierarchy: time display more prominent
// ---------------------------------------------------------------------------

import { Play, Pause, Square, Volume2, VolumeX, RotateCcw, RotateCw } from 'lucide-react';
import { formatDuration } from '../../utils/audioFile.js';

const SKIP_SECONDS = 5;

export default function AudioControls({
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  disabled,
  onTogglePlayPause,
  onStop,
  onSkip,
  onVolumeChange,
  onToggleMute,
}) {
  const volumePct = isMuted ? 0 : Math.round(volume * 100);

  return (
    <div className="mt-3 flex flex-col gap-3 border-t border-surface-border pt-3 sm:mt-4 sm:pt-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">

        {/* ── Transport controls ── */}
        <div className="flex items-center gap-1.5">
          {/* Skip back */}
          <button
            type="button"
            onClick={() => onSkip(-SKIP_SECONDS)}
            disabled={disabled}
            className="
              inline-flex h-9 w-9 items-center justify-center
              rounded-lg border border-surface-border bg-white text-ink-500
              transition-all duration-100
              hover:border-ink-300 hover:bg-surface-hover hover:text-ink-700
              active:scale-[0.92] active:bg-surface-hover
              disabled:cursor-not-allowed disabled:opacity-40
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500
            "
            aria-label={`Back ${SKIP_SECONDS} seconds`}
            title={`Back ${SKIP_SECONDS}s (←)`}
          >
            <RotateCcw className="h-4 w-4" strokeWidth={2} />
          </button>

          {/* Play / Pause — primary action */}
          <button
            type="button"
            onClick={onTogglePlayPause}
            disabled={disabled}
            className="
              btn-primary h-10 w-10 !rounded-full !p-0
              active:scale-[0.94]
              disabled:cursor-not-allowed
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500
            "
            aria-label={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            title={`${isPlaying ? 'Pause' : 'Play'} (Space)`}
            aria-pressed={isPlaying}
          >
            {isPlaying ? (
              <Pause className="h-[18px] w-[18px]" strokeWidth={2} fill="currentColor" />
            ) : (
              <Play className="ml-0.5 h-[18px] w-[18px]" strokeWidth={2} fill="currentColor" />
            )}
          </button>

          {/* Skip forward */}
          <button
            type="button"
            onClick={() => onSkip(SKIP_SECONDS)}
            disabled={disabled}
            className="
              inline-flex h-9 w-9 items-center justify-center
              rounded-lg border border-surface-border bg-white text-ink-500
              transition-all duration-100
              hover:border-ink-300 hover:bg-surface-hover hover:text-ink-700
              active:scale-[0.92] active:bg-surface-hover
              disabled:cursor-not-allowed disabled:opacity-40
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500
            "
            aria-label={`Forward ${SKIP_SECONDS} seconds`}
            title={`Forward ${SKIP_SECONDS}s (→)`}
          >
            <RotateCw className="h-4 w-4" strokeWidth={2} />
          </button>

          {/* Stop / Return to start */}
          <button
            type="button"
            onClick={onStop}
            disabled={disabled}
            className="
              inline-flex h-9 w-9 items-center justify-center
              rounded-lg border border-surface-border bg-white text-ink-500
              transition-all duration-100
              hover:border-ink-300 hover:bg-surface-hover hover:text-ink-700
              active:scale-[0.92] active:bg-surface-hover
              disabled:cursor-not-allowed disabled:opacity-40
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500
            "
            aria-label="Stop and return to start"
            title="Stop"
          >
            <Square className="h-3.5 w-3.5" strokeWidth={2} fill="currentColor" />
          </button>
        </div>

        {/* ── Time display ── */}
        {/* aria-live="polite" so screen readers announce current time changes
            but only during natural pauses (polite = waits for other speech).
            aria-atomic="true" reads the whole string rather than just the diff. */}
        <div
          className="mono flex items-center justify-center gap-1 text-xs tabular-nums sm:justify-end"
          aria-live="polite"
          aria-atomic="true"
          aria-label={`Playback position: ${formatDuration(currentTime)} of ${formatDuration(duration)}`}
        >
          <span className="text-sm font-semibold text-ink-700">{formatDuration(currentTime)}</span>
          <span className="text-ink-300">/</span>
          <span className="text-ink-400">{formatDuration(duration)}</span>
        </div>

        {/* ── Volume ── */}
        <div className="flex items-center justify-center gap-2 sm:justify-end">
          <button
            type="button"
            onClick={onToggleMute}
            disabled={disabled}
            className="
              inline-flex h-8 w-8 items-center justify-center
              rounded-lg border border-surface-border bg-white text-ink-500
              transition-all duration-100
              hover:border-ink-300 hover:bg-surface-hover hover:text-ink-700
              active:scale-[0.92]
              disabled:cursor-not-allowed disabled:opacity-40
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500
            "
            aria-label={isMuted ? 'Unmute' : `Mute (currently ${volumePct}%)`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <Volume2 className="h-3.5 w-3.5" strokeWidth={2} />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={(event) => onVolumeChange(Number(event.target.value))}
            disabled={disabled}
            className="h-1 w-20 cursor-pointer disabled:cursor-not-allowed"
            aria-label={`Volume: ${volumePct}%`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={volumePct}
            aria-valuetext={`${volumePct}%`}
          />
        </div>
      </div>

      {/* Keyboard shortcut hint — screen-reader accessible via title attrs above */}
      <p className="text-right text-[10px] text-ink-300" aria-hidden="true">
        Space · ← →
      </p>
    </div>
  );
}
