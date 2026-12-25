// components/workspace/ProcessingOverlay.jsx
// ---------------------------------------------------------------------------
// Phase 2: Premium Processing overlay (Soft Shadows, Branded Animations)
// ---------------------------------------------------------------------------

import { UploadCloud, Cpu, Loader2, X } from 'lucide-react';
import { ANALYSIS_PHASE } from '../../hooks/useAnalysis.js';

export default function ProcessingOverlay({ phase, uploadProgress, processingMessage, isVisible, onCancel }) {
  if (!isVisible) return null;

  const isUploading = phase === ANALYSIS_PHASE.UPLOADING;

  return (
    <div className="flex flex-col items-center justify-center p-10 bg-white rounded-[20px] border border-[#DCEAFB] shadow-[0_20px_50px_rgba(37,99,235,0.08)] max-w-md w-full animate-fade-in-up">
      <div className="flex items-center gap-4 mb-6">
        {isUploading ? (
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 border border-blue-100">
            <UploadCloud className="h-6 w-6 text-blue-600" />
            <svg className="absolute inset-0 h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="46" fill="none" stroke="#EEF6FF" strokeWidth="4" />
              <circle
                cx="50" cy="50" r="46" fill="none" stroke="#2563EB" strokeWidth="4"
                strokeDasharray="289" strokeDashoffset={289 - (uploadProgress / 100) * 289}
                className="transition-all duration-300"
              />
            </svg>
          </div>
        ) : (
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF6FF] border border-[#DCEAFB]">
            <Cpu className="h-6 w-6 text-blue-600 animate-[pulse_1.5s_infinite]" />
            <Loader2 className="absolute -inset-1.5 h-20 w-20 text-blue-200 animate-[spin_3s_linear_infinite]" />
          </div>
        )}
      </div>

      <div className="text-center space-y-2.5 mb-8">
        <h3 className="text-xl font-bold text-slate-800 tracking-tight">
          {isUploading ? 'Uploading audio' : 'Analyzing signatures'}
        </h3>
        <p className="text-[0.9375rem] text-slate-500 font-medium h-5 capitalize">
          {isUploading
            ? `Transmitting to server… ${Math.round(uploadProgress)}%`
            : processingMessage || 'Running deep learning inference…'}
        </p>
      </div>

      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center justify-center gap-2 px-5 py-2 text-[13px] font-semibold text-slate-400 hover:text-rose-600 bg-white border border-[#DCEAFB] rounded-xl hover:bg-rose-50/50 hover:border-rose-200 transition-colors duration-200 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          <X className="h-4 w-4" />
          Cancel Analysis
        </button>
      )}
    </div>
  );
}
