// components/workspace/FileMetaCard.jsx
// ---------------------------------------------------------------------------
// Phase 2: Premium File Metadata (Apple-style compact property list)
// ---------------------------------------------------------------------------

import { useRef } from 'react';
import { FileAudio, X, RefreshCcw } from 'lucide-react';
import {
  formatDuration,
  formatSampleRate,
} from '../../utils/audioFile.js';

export default function FileMetaCard({ file, metadata, onFileSelect, onClear, compact = false }) {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const f = e.target.files?.[0];
    if (f) onFileSelect(f);
    e.target.value = '';
  };

  const fileSize = file ? (file.size / 1024 / 1024).toFixed(1) + ' MB' : '—';
  const duration = metadata ? formatDuration(metadata.duration) : '—';
  const sampleRate = metadata ? formatSampleRate(metadata.sampleRate) : '—';
  const channels = metadata?.channels ? (metadata.channels === 1 ? 'Mono' : 'Stereo') : '—';

  if (compact) {
    return (
      <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:gap-6 sm:px-3">
        {/* Primary File Info */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-3.5 sm:border-r sm:border-slate-100 sm:pr-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 border border-blue-100 shadow-sm">
            <FileAudio className="h-[18px] w-[18px] text-blue-600" strokeWidth={2} />
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-[0.875rem] font-semibold text-slate-800 max-w-[200px] sm:max-w-[140px] truncate" title={file?.name}>
              {file?.name || 'Recording.wav'}
            </span>
            <span className="text-[0.75rem] font-medium text-slate-400">
              {fileSize}
            </span>
          </div>
        </div>
        
        {/* Detailed Metadata Grid */}
        <div className="hidden md:flex items-center gap-6 border-r border-slate-100 pr-6">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-0.5">Duration</span>
            <span className="ws-mono text-[13px] text-slate-700">{duration}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-0.5">Sample Rate</span>
            <span className="ws-mono text-[13px] text-slate-700">{sampleRate}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-0.5">Channels</span>
            <span className="text-[13px] font-medium text-slate-700">{channels}</span>
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-1.5 ml-auto">
          <label className="flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Replace file">
            <RefreshCcw className="h-4 w-4" strokeWidth={2} />
            <input
              ref={inputRef}
              type="file"
              accept=".wav,audio/wav,audio/x-wav,audio/wave"
              onChange={handleChange}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={onClear}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            aria-label="Remove file"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
        </div>
      </div>
    );
  }

  // Fallback if not compact
  return (
    <div className="ws-panel p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <FileAudio className="h-4 w-4 text-blue-600" strokeWidth={2} />
          <span className="ws-heading text-[0.9375rem] text-slate-800">Recording</span>
        </div>
      </div>
      {file && (
        <div className="truncate rounded-xl px-4 py-2.5 bg-slate-50 border border-slate-200">
          <p className="ws-mono text-[0.8125rem] truncate text-slate-700" title={file.name}>
            {file.name}
          </p>
        </div>
      )}
    </div>
  );
}
