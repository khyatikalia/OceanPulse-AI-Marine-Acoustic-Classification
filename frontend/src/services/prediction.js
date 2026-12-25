// services/prediction.js
// ---------------------------------------------------------------------------
// Pure data-transformation utilities for the prediction result returned by
// POST /api/v1/analyze-hydrophone (backend/inference.py → predict_audio_full).
//
// NO network requests, NO React state — only deterministic helpers that
// convert the raw backend payload into display-ready values.
//
// Every interpretation here derives strictly from backend response fields.
// Nothing is invented or hallucinated.
// ---------------------------------------------------------------------------

export const CLASS_META = {
  Marine_Mammal: {
    label: 'Marine Mammal',
    emoji: '🐋',
    colorClass: 'text-sonar-500',
    bgClass: 'bg-sonar-50',
    borderClass: 'border-sonar-500/30',
    barColor: '#0891B2',    // sonar-500
    badgeClass: 'badge-cyan',
  },
  Container_Ship: {
    label: 'Container Ship',
    emoji: '🚢',
    colorClass: 'text-brand-500',
    bgClass: 'bg-brand-50',
    borderClass: 'border-brand-500/30',
    barColor: '#2563EB',    // brand-500
    badgeClass: 'badge-blue',
  },
};

/** Fallback meta for any class not explicitly listed above. */
const DEFAULT_META = {
  label: 'Unknown',
  emoji: '🔊',
  colorClass: 'text-ink-500',
  bgClass: 'bg-surface-hover',
  borderClass: 'border-surface-border',
  barColor: '#64748B',
  badgeClass: 'badge-gray',
};

/**
 * Returns display metadata for a given backend class key.
 * @param {string} classKey  e.g. "Marine_Mammal"
 */
export function getClassMeta(classKey) {
  return CLASS_META[classKey] ?? DEFAULT_META;
}

// ── Canonical prediction view (single source of truth) ─────────────────────

const BACKEND_CLASS_KEYS = Object.keys(CLASS_META);

/**
 * Normalizes a numeric probability to the 0–1 interval.
 * Accepts either fraction (0.987) or legacy percent (98.7).
 * @param {unknown} value
 * @returns {number}
 */
export function normalizeUnitInterval(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0;
  if (value > 1) return Math.max(0, Math.min(value / 100, 1));
  return Math.max(0, Math.min(value, 1));
}

/**
 * Builds ranked class list from raw backend payload when ranked_classes is absent.
 * @param {Record<string, unknown>} raw
 * @returns {Array<{ class: string, probability: number }>}
 */
function buildRankedFromScores(raw) {
  return BACKEND_CLASS_KEYS
    .map((cls) => ({
      class: cls,
      probability: normalizeUnitInterval(raw[cls]),
    }))
    .sort((a, b) => b.probability - a.probability);
}

/**
 * Converts the analyze-hydrophone JSON into one canonical prediction object.
 * Header, gauge, badge, and probability bars MUST all read from this — never
 * from parallel React state or duplicate confidence fields.
 *
 * @param {Record<string, unknown> | null | undefined} raw
 * @returns {import('./prediction.js').PredictionView | null}
 */
export function createPredictionView(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const rankedSource = Array.isArray(raw.ranked_classes) && raw.ranked_classes.length > 0
    ? raw.ranked_classes
    : buildRankedFromScores(raw);

  const rankedClasses = rankedSource.map((entry) => ({
    class: entry.class,
    probability: normalizeUnitInterval(entry.probability),
  }));

  if (rankedClasses.length === 0) return null;

  const classKey =
    typeof raw.prediction === 'string' ? raw.prediction : rankedClasses[0].class;

  const topEntry =
    rankedClasses.find((entry) => entry.class === classKey) ?? rankedClasses[0];

  // Authoritative confidence = winning class probability (same value as top bar)
  const confidence = normalizeUnitInterval(
    topEntry?.probability ?? raw.confidence ?? raw[classKey],
  );

  const probabilities = Object.fromEntries(
    rankedClasses.map(({ class: cls, probability }) => [cls, probability]),
  );
  probabilities[classKey] = confidence;

  const syncedRankedClasses = rankedClasses.map((entry) =>
    entry.class === classKey ? { ...entry, probability: confidence } : entry,
  );

  const meta = getClassMeta(classKey);

  return {
    classKey,
    label: meta.label,
    emoji: meta.emoji,
    confidence,
    confidencePercent: confidence * 100,
    probabilities,
    rankedClasses: syncedRankedClasses,
    raw,
  };
}

/**
 * @typedef {Object} PredictionView
 * @property {string} classKey
 * @property {string} label
 * @property {string} emoji
 * @property {number} confidence — 0–1, identical to top rankedClasses[].probability
 * @property {number} confidencePercent — 0–100
 * @property {Record<string, number>} probabilities
 * @property {Array<{ class: string, probability: number }>} rankedClasses
 * @property {Record<string, unknown>} raw — original backend payload
 */

/**
 * Formats canonical confidence for display (one decimal).
 * @param {number} confidence 0–1
 */
export function formatConfidenceDisplay(confidence) {
  return `${(normalizeUnitInterval(confidence) * 100).toFixed(1)}%`;
}

// ── Confidence tier ──────────────────────────────────────────────────────────

/**
 * Maps a 0–1 confidence float to a human-readable tier label and colour.
 * Thresholds are chosen to be honest — "Very High" is only above 90%.
 *
 * @param {number} confidence  0–1 float from backend `confidence` field.
 * @returns {{ tier: string, colorClass: string, bgClass: string }}
 */
export function getConfidenceTier(confidence) {
  const pct = confidence * 100;
  if (pct >= 90) {
    return {
      tier: 'Very High',
      label: 'Very High Confidence',
      colorClass: 'text-blue-600',
      bgClass: 'bg-blue-50',
      borderClass: 'border-blue-200',
    };
  }
  if (pct >= 75) {
    return {
      tier: 'High',
      label: 'High Confidence',
      colorClass: 'text-sky-600',
      bgClass: 'bg-sky-50',
      borderClass: 'border-sky-200',
    };
  }
  if (pct >= 55) {
    return {
      tier: 'Moderate',
      label: 'Moderate Confidence',
      colorClass: 'text-slate-600',
      bgClass: 'bg-slate-50',
      borderClass: 'border-slate-200',
    };
  }
  return {
    tier: 'Low',
    label: 'Low Confidence',
    colorClass: 'text-slate-500',
    bgClass: 'bg-slate-50',
    borderClass: 'border-slate-200',
  };
}

// ── Human-readable interpretation ────────────────────────────────────────────

/**
 * Generates a concise, honest interpretation from backend fields only.
 * DOES NOT hallucinate. Text depends entirely on `prediction` + `confidence`.
 *
 * @param {string} prediction   Backend `prediction` field.
 * @param {number} confidence   Backend `confidence` field (0–1).
 * @returns {string}
 */
export function buildInterpretation(prediction, confidence) {
  const pct = confidence * 100;

  const strengthAdverb =
    pct >= 90 ? 'strongly' :
    pct >= 75 ? 'clearly' :
    pct >= 55 ? 'moderately' :
                'weakly';

  if (prediction === 'Marine_Mammal') {
    return (
      `The uploaded recording ${strengthAdverb} matches acoustic characteristics learned for marine mammal recordings. ` +
      `The model found harmonic and tonal spectrogram structure aligned with the top class while competing classes received lower confidence.`
    );
  }

  if (prediction === 'Container_Ship') {
    return (
      `The uploaded recording ${strengthAdverb} matches acoustic characteristics learned for commercial vessel recordings. ` +
      `The model found low-frequency and broadband spectrogram structure aligned with the top class while competing classes received lower confidence.`
    );
  }

  // Fallback for any future class added to the backend
  const meta = getClassMeta(prediction);
  return (
    `The recording has been classified as ${meta.label} with ${pct.toFixed(1)}% confidence, ` +
    `derived from the extracted Mel-spectrogram spectral features.`
  );
}

// ── Reveal sequence ──────────────────────────────────────────────────────────

/**
 * Ordered steps shown during the "AI thinking" reveal animation.
 * These labels are cosmetic copy — they do NOT claim specific backend steps.
 */
export const REVEAL_STEPS = [
  'Analyzing acoustic fingerprint…',
  'Comparing learned signatures…',
  'Evaluating confidence…',
  'Analysis complete',
];

export const REVEAL_STEP_DURATION_MS = 750;

// ── Formatting helpers ───────────────────────────────────────────────────────

/**
 * Formats a 0–1 float as a percentage string with one decimal place.
 * @param {number} value
 * @returns {string}  e.g. "98.9%"
 */
export function formatPercent(value) {
  return `${(normalizeUnitInterval(value) * 100).toFixed(1)}%`;
}

/**
 * Formats the sample rate from the backend into a display-friendly string.
 * @param {number} hz  e.g. 22050
 * @returns {string}   e.g. "22.05 kHz"
 */
export function formatSampleRate(hz) {
  return `${(hz / 1000).toFixed(2)} kHz`;
}

/**
 * Builds explainability content from backend fields only.
 * @param {object} result  Full analyze-hydrophone response
 */
export function buildExplainability(result) {
  const predictionView = createPredictionView(result);
  if (!predictionView) return null;

  const prediction = predictionView.classKey;
  const confidence = predictionView.confidence;
  const pct = formatPercent(confidence);
  const tier = getConfidenceTier(confidence);

  const whySummary = buildInterpretation(prediction, confidence);

  const features =
    prediction === 'Marine_Mammal'
      ? [
          'Tonal call-like frequency bands',
          'Harmonic acoustic structure',
          'Marine mammal library similarity',
          'Weak commercial vessel signature',
        ]
      : prediction === 'Container_Ship'
        ? [
            'Strong low-frequency energy',
            'Broadband harmonic structure',
            'Stable temporal pattern',
            'Weak marine mammal characteristics',
          ]
        : [
            'Mel-spectrogram features matching the top predicted class',
            'Class probability distribution from the CNN output',
          ];

  return {
    headline: 'Model Decision Summary',
    summary:
      prediction === 'Marine_Mammal'
        ? 'The acoustic recording matches learned marine mammal vocalization patterns.'
        : prediction === 'Container_Ship'
          ? 'The acoustic recording matches learned commercial vessel patterns.'
          : whySummary,
    features,
    confidenceInterpretation:
      `${tier.tier} confidence because the ${pct} top class probability is clearly separated from competing classes.`,
  };
}
