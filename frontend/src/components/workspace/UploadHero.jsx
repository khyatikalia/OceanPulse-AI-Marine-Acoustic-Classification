// components/workspace/UploadHero.jsx
// ---------------------------------------------------------------------------
// Phase 2: Premium Upload Hero (Minimal, Soft Shadows, Blue Highlights)
// ---------------------------------------------------------------------------

import { useRef, useState } from 'react';
import { UploadCloud, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

export default function UploadHero({ status, errorMessage, onFileSelect, file, compact = false }) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);
  const isReading = status === 'reading';
  const isReady = status === 'ready';

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) onFileSelect(f);
  };
  const handleChange = (e) => {
    const f = e.target.files?.[0];
    if (f) onFileSelect(f);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col items-center text-center w-full">
      {/* Compact selected state — upload card stays visible after selection */}
      {compact && file ? (
        <div className="w-full max-w-[500px] rounded-[16px] border border-[#DCEAFB] bg-white px-5 py-4 shadow-[0_8px_30px_rgba(15,23,42,0.04)] animate-fade-in-up">
          <div className="flex items-center gap-3.5 text-left">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 border border-blue-100">
              {isReading ? (
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" strokeWidth={2.5} />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-blue-600" strokeWidth={2.5} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[0.875rem] font-semibold text-slate-800 truncate">{file.name}</p>
              <p className="text-[0.75rem] font-medium text-slate-500 mt-0.5">
                {isReading ? 'Reading file…' : isReady ? 'Ready for analysis' : 'Processing upload…'}
              </p>
            </div>
            <label className="shrink-0 text-[0.75rem] font-semibold text-blue-600 hover:text-blue-700 cursor-pointer transition-colors">
              Replace
              <input
                ref={inputRef}
                type="file"
                accept=".wav,audio/wav,audio/x-wav,audio/wave"
                onChange={handleChange}
                className="sr-only"
              />
            </label>
          </div>
        </div>
      ) : (
      <>
      {/* Drop zone */}
      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        aria-label="Upload audio file — drag and drop or click to browse"
        className="block w-full max-w-[500px] cursor-pointer group"
        style={{ outline: 'none' }}
      >
        <div
          className={`
            relative flex flex-col items-center justify-center gap-7 rounded-[20px] px-10 py-[72px]
            transition-all duration-400 ease-out bg-white
            ${isDragging ? 'scale-[1.02]' : errorMessage ? '' : 'hover:scale-[1.01] hover:shadow-[0_12px_40px_rgba(37,99,235,0.06)]'}
          `}
          style={{
            border: isDragging
              ? '2px dashed #60A5FA'
              : errorMessage
                ? '2px dashed #FCA5A5'
                : '2px dashed #DCEAFB',
            boxShadow: isDragging
              ? '0 20px 40px -8px rgba(37,99,235,0.12), 0 0 0 6px rgba(59,130,246,0.1)'
              : errorMessage
                ? '0 8px 30px rgba(225,29,72,0.04)'
                : '0 8px 30px rgba(15,23,42,0.04)',
          }}
        >
          {/* Icon Container */}
          <div
            className="flex h-[72px] w-[72px] items-center justify-center rounded-[20px] transition-all duration-400"
            style={{
              background: isDragging ? '#EEF6FF' : '#FAFCFF',
              border: isDragging ? '1px solid #BFDBFE' : '1px solid #DCEAFB',
              transform: isDragging ? 'scale(1.1) translateY(-4px)' : 'scale(1)',
              boxShadow: isDragging ? '0 8px 20px rgba(37,99,235,0.1)' : '0 2px 8px rgba(15,23,42,0.02)'
            }}
          >
            {isReading ? (
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" strokeWidth={2.5} />
            ) : (
              <UploadCloud
                className="h-8 w-8 transition-colors duration-300"
                style={{ color: isDragging ? '#2563EB' : '#94A3B8' }}
                strokeWidth={2}
              />
            )}
          </div>

          {/* Text Area */}
          <div>
            <p className="text-[1.125rem] font-semibold text-slate-800" style={{ letterSpacing: '-0.02em' }}>
              {isReading ? 'Reading file…' : isDragging ? 'Release to upload' : 'Drop a WAV file here'}
            </p>
            <p className="mt-2 text-[0.9375rem] text-slate-500">
              or <span className="text-blue-600 font-semibold group-hover:text-blue-700 transition-colors">click to browse</span> your files
            </p>
          </div>

          {/* Format Badges */}
          <div className="flex items-center justify-center gap-2.5 mt-2">
            <span className="rounded-lg px-2.5 py-1 text-[11px] font-bold tracking-wider bg-slate-50 text-slate-600 border border-slate-200 uppercase">
              WAV
            </span>
            <span className="text-[13px] font-medium text-slate-400">Any rate · Mono/Stereo</span>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".wav,audio/wav,audio/x-wav,audio/wave"
            onChange={handleChange}
            className="sr-only"
          />
        </div>
      </label>

      {/* Error State */}
      {errorMessage && (
        <div className="mt-6 flex w-full max-w-[500px] items-start gap-3 rounded-[16px] px-6 py-5 text-left animate-fade-in bg-rose-50 border border-rose-100 shadow-sm">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" strokeWidth={2.5} />
          <p className="text-[0.875rem] font-medium leading-relaxed text-rose-800">{errorMessage}</p>
        </div>
      )}
      </>
      )}
    </div>
  );
}
