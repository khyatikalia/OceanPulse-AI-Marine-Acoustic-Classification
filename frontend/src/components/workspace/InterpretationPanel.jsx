// components/workspace/InterpretationPanel.jsx
// ---------------------------------------------------------------------------
// Phase 2: Interpretation Panel (Semantic Explanation, Premium Styling)
// ---------------------------------------------------------------------------

import { FileText } from 'lucide-react';

/**
 * @param {{ interpretation: string|null, isDone: boolean }} props
 */
export default function InterpretationPanel({ interpretation, isDone }) {
  if (!interpretation) return null;

  return (
    <div className={`w-full transition-all duration-700 ${isDone ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <div className="rounded-2xl bg-[#FAFCFF] border border-[#DCEAFB] p-5 shadow-[0_2px_12px_rgba(37,99,235,0.02)]">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="h-[18px] w-[18px] text-blue-600" strokeWidth={2} />
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
            Acoustic Profile Analysis
          </h3>
        </div>
        <p className="text-[0.9375rem] leading-relaxed text-slate-600 font-medium">
          {interpretation}
        </p>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-slate-400 font-medium px-1">
        Generated automatically based on the neural network's acoustic classification results.
      </p>
    </div>
  );
}
