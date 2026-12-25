// Small, framework-agnostic helpers supporting the waveform viewer.
// No audio analysis or data generation happens here — WaveSurfer decodes
// the real uploaded file directly; this module only manages object URLs
// and the visual color tokens used to theme the render.

/** Creates a revocable object URL for a File so WaveSurfer can stream it. */
export function createObjectUrl(file) {
  return URL.createObjectURL(file);
}

/** Revokes a previously created object URL, guarding against double-free. */
export function revokeObjectUrl(url) {
  if (!url) return;
  URL.revokeObjectURL(url);
}

// Pulled from the existing OceanPulse design tokens (tailwind.config.js /
// index.css) so the waveform matches the rest of the workspace instead of
// introducing new colors.
export const WAVEFORM_COLORS = {
  wave: '#CBD5E1', // ink-300
  progress: '#2563EB', // brand-500
  cursor: '#0F172A', // ink-900
};
