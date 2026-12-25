// components/workspace/PredictionRanking.jsx
// ---------------------------------------------------------------------------
// Phase 3: Horizontal bar chart for class probabilities with icons
// ---------------------------------------------------------------------------

import { getClassMeta } from '../../services/prediction.js';

function getConfidenceColorClass(probability) {
  if (probability > 0.8) return { barClass: 'bg-gradient-to-r from-blue-500 to-blue-600', textClass: 'text-blue-600' };
  if (probability > 0.5) return { barClass: 'bg-gradient-to-r from-sky-400 to-sky-500', textClass: 'text-sky-500' };
  return { barClass: 'bg-slate-300', textClass: 'text-slate-500' };
}

export default function PredictionRanking({ rankedClasses, animationProgress = 1, animationDone }) {
  if (!rankedClasses || rankedClasses.length === 0) return null;

  const progress = typeof animationDone === 'boolean'
    ? (animationDone ? 1 : 0)
    : Math.max(0, Math.min(1, animationProgress));

  return (
    <div className="flex w-full flex-col gap-2.5">
      {rankedClasses.map((item, index) => {
        const pct = item.probability * 100;
        const val = pct.toFixed(1);
        const animatedWidth = pct * progress;
        const { barClass, textClass } = getConfidenceColorClass(item.probability);
        const meta = getClassMeta(item.class);

        return (
          <div key={item.class} className="relative w-full">
            <div className="mb-1 flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-base select-none shrink-0">{meta.emoji}</span>
                <span className="truncate text-[13px] font-semibold text-slate-700">
                  {meta.label !== 'Unknown' ? meta.label : item.class}
                </span>
              </div>
              <span className={`shrink-0 font-mono text-[13px] font-bold tracking-tight ${textClass}`}>
                {val}%
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-50 border border-slate-100">
              <div
                className={`h-full rounded-full transition-all ease-out ${barClass}`}
                style={{
                  width: `${animatedWidth}%`,
                  transitionDuration: '600ms',
                  transitionDelay: `${index * 60}ms`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
