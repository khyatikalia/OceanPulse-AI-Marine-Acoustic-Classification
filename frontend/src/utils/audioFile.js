// Client-side helpers for the upload workflow.
// Nothing in this file talks to the backend — metadata is read directly out
// of the selected file using the Web Audio API. Prediction, spectrogram, and
// waveform generation are out of scope for this phase.

const VALID_MIME_TYPES = ['audio/wav', 'audio/x-wav', 'audio/wave', 'audio/vnd.wave'];

/**
 * Determines whether a File looks like a .wav file.
 *
 * Some browsers/operating systems report an empty or generic MIME type for
 * .wav files, so the file extension is treated as the authoritative signal
 * and the MIME type is used only as a secondary check.
 */
export function isWavFile(file) {
  if (!file) return false;
  const nameMatches = file.name.toLowerCase().endsWith('.wav');
  const typeMatches = VALID_MIME_TYPES.includes((file.type || '').toLowerCase());
  return nameMatches || typeMatches;
}

/** Formats a byte count as a human-readable size (e.g. "3.2 MB"). */
export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;

  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unitIndex]}`;
}

/** Formats a duration in seconds as m:ss (e.g. "3:07"). */
export function formatDuration(seconds) {
  if (!Number.isFinite(seconds)) return '—:—';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/** Formats a sample rate in Hz with thousands separators (e.g. "44,100 Hz"). */
export function formatSampleRate(hz) {
  if (!Number.isFinite(hz)) return '—';
  return `${hz.toLocaleString('en-US')} Hz`;
}

/** Formats a channel count as a friendly label. */
export function formatChannels(count) {
  if (count === 1) return 'Mono';
  if (count === 2) return 'Stereo';
  if (Number.isFinite(count)) return `${count} channels`;
  return '—';
}

/**
 * Decodes a File in the browser and returns its true audio metadata
 * (duration, sample rate, channel count). This also acts as the real
 * content-validation step — a file with a .wav extension that isn't
 * actually valid audio will fail here.
 */
export async function readAudioMetadata(file) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error('This browser does not support the Web Audio API.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const audioContext = new AudioContextClass();

  try {
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    return {
      duration: audioBuffer.duration,
      sampleRate: audioBuffer.sampleRate,
      channels: audioBuffer.numberOfChannels,
    };
  } finally {
    audioContext.close();
  }
}
