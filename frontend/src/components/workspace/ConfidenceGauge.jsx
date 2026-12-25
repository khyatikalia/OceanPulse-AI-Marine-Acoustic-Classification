// components/workspace/ConfidenceGauge.jsx
// Circular confidence gauge — synced with backend `confidence` field

export default function ConfidenceGauge({ displayConfidence, tier, compact = false }) {
  const confidence = Math.max(0, Math.min(1, displayConfidence ?? 0));
  const pctDisplay = confidence * 100;

  const strokeColor =
    pctDisplay >= 90 ? '#2563EB'
      : pctDisplay >= 75 ? '#0EA5E9'
        : pctDisplay >= 55 ? '#64748B'
          : '#94A3B8';

  const textColor =
    pctDisplay >= 90 ? 'text-blue-600'
      : pctDisplay >= 75 ? 'text-sky-600'
        : 'text-slate-500';

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - confidence * circumference;
  const shellSize = compact ? 'h-[100px] w-[100px]' : 'h-[170px] w-[170px]';
  const valueSize = compact ? 'text-2xl' : 'text-4xl';

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className={`relative flex ${shellSize} items-center justify-center`}>
        <svg
          className="absolute inset-0 h-full w-full -rotate-90 transform"
          viewBox="0 0 144 144"
          aria-hidden="true"
        >
          <circle cx="72" cy="72" r={radius} fill="none" stroke="#EEF6FF" strokeWidth="8" />
          <circle
            cx="72"
            cy="72"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: offset,
              transition: 'stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-mono ${valueSize} font-extrabold tracking-tight ${textColor}`}>
            {pctDisplay.toFixed(1)}%
          </span>
          {tier && (
            <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {tier.tier}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
