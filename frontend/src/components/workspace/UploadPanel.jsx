// components/workspace/UploadPanel.jsx
// ---------------------------------------------------------------------------
// Handles both the "Hero" centered empty state and the compact sidebar state.
// ---------------------------------------------------------------------------

import { useRef, useState } from 'react';
import { UploadCloud, FileAudio, X, AlertCircle, CheckCircle2, Loader2, Music4 } from 'lucide-react';
import {
  formatChannels,
  formatDuration,
  formatFileSize,
  formatSampleRate,
} from '../../utils/audioFile.js';

const STATUS_BADGE = {
  idle:    { label: 'No file',      className: 'badge-gray'  },
  reading: { label: 'Reading…',     className: 'badge-blue'  },
  ready:   { label: 'Ready',        className: 'badge-green' },
  error:   { label: 'Invalid file', className: 'badge-red'   },
};

export default function UploadPanel({ file, metadata, status, errorMessage, onFileSelect, onClear, isHero = false }) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const badge = STATUS_BADGE[status] ?? STATUS_BADGE.idle;

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile) onFileSelect(droppedFile);
  };

  const handleInputChange = (event) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) onFileSelect(selectedFile);
    event.target.value = '';
  };

  const handleClear = (event) => {
    event.stopPropagation();
    onClear();
  };

  // ── HERO MODE (Empty State) ────────────────────────────────────────────────
  if (isHero) {
    return (
      <div className="flex flex-col items-center text-center">
        <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-500/10 shadow-sm border border-brand-500/20">
          <Music4 className="h-10 w-10 text-brand-500" strokeWidth={1.5} />
        </div>
        
        <h1 className="text-3xl font-bold tracking-tight text-op-text sm:text-4xl">
          Start Acoustic Analysis
        </h1>
        <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink-500">
          Upload a high-fidelity hydrophone recording in WAV format to begin the AI classification pipeline.
        </p>

        <label
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          aria-label="Upload audio file — drag and drop or click to browse"
          className={`
            mt-10 flex w-full max-w-lg cursor-pointer flex-col items-center justify-center gap-4
            rounded-[24px] border-2 border-dashed px-10 py-16 text-center
            transition-all duration-300 ease-out
            focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2
            ${isDragging
              ? 'scale-[1.02] border-brand-400 bg-brand-50 shadow-xl shadow-brand-500/10'
              : status === 'error'
                ? 'border-status-danger/40 bg-status-danger/5'
                : 'border-surface-border bg-white hover:border-brand-300 hover:shadow-lg hover:shadow-brand-500/5'
            }
          `}
        >
          <span
            className={`
              flex h-16 w-16 items-center justify-center rounded-full bg-surface-base shadow-sm border border-black/5
              transition-transform duration-300
              ${isDragging ? 'scale-110 bg-white shadow-md' : ''}
            `}
          >
            {status === 'reading' ? (
              <Loader2 className="h-7 w-7 animate-spin text-brand-500" strokeWidth={2} />
            ) : (
              <UploadCloud
                className={`h-7 w-7 transition-colors ${isDragging ? 'text-brand-500' : 'text-ink-400'}`}
                strokeWidth={2}
              />
            )}
          </span>
          <div>
            <span className="block text-lg font-semibold text-ink-700">
              {isDragging ? 'Drop audio here' : 'Select a WAV file'}
            </span>
            <span className="mt-1 block text-sm text-ink-400">
              or drag and drop it anywhere in this area
            </span>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".wav,audio/wav,audio/x-wav,audio/wave"
            onChange={handleInputChange}
            className="sr-only"
          />
        </label>

        {status === 'error' && (
          <div className="mt-6 flex max-w-lg items-start gap-3 rounded-xl border border-status-danger/20 bg-red-50 px-5 py-4 text-left shadow-sm">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-status-danger" strokeWidth={2} />
            <p className="text-sm leading-relaxed text-status-danger">{errorMessage}</p>
          </div>
        )}
      </div>
    );
  }

  // ── COMPACT SIDEBAR MODE ───────────────────────────────────────────────────
  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500/10">
            <span className="text-[10px] font-bold text-brand-500">1</span>
          </div>
          <h2 className="panel-title">Upload Audio</h2>
        </div>
        <span
          className={`badge ${badge.className}`}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {status === 'reading' && <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />}
          {badge.label}
        </span>
      </div>

      <div className="mt-4 border-t border-surface-border pt-4">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <FileAudio className="h-3.5 w-3.5 text-ink-400" strokeWidth={2} />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">Audio Metadata</span>
          </div>
          {file && (
            <div className="flex items-center gap-2">
               {/* Replace file button (hidden input) */}
               <label className="cursor-pointer text-[11px] font-medium text-brand-500 hover:text-brand-600 transition-colors">
                 Replace
                 <input
                    type="file"
                    accept=".wav,audio/wav,audio/x-wav,audio/wave"
                    onChange={handleInputChange}
                    className="sr-only"
                  />
               </label>
               <span className="text-surface-border h-3 w-px"></span>
              <button
                type="button"
                onClick={handleClear}
                className="icon-btn h-5 w-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-status-danger"
                aria-label={`Remove file: ${file.name}`}
                title="Remove file"
              >
                <X className="h-3 w-3" strokeWidth={2.5} />
              </button>
            </div>
          )}
        </div>

        {file ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-inner bg-surface-hover p-3 text-xs">
            <div className="col-span-2 flex justify-between border-b border-surface-border pb-1.5">
              <span className="text-ink-500">File</span>
              <span className="mono truncate pl-2 font-medium text-ink-700" title={file.name}>{file.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">Length</span>
              <span className="mono font-medium text-ink-700">{metadata ? formatDuration(metadata.duration) : '—:—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">Rate</span>
              <span className="mono font-medium text-ink-700">{metadata ? formatSampleRate(metadata.sampleRate) : '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">Size</span>
              <span className="mono font-medium text-ink-700">{formatFileSize(file.size)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">Ch.</span>
              <span className="mono font-medium text-ink-700">{metadata ? formatChannels(metadata.channels) : '—'}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-inner border border-dashed border-surface-border bg-surface-hover/50 px-3 py-4">
            <p className="text-center text-xs leading-relaxed text-ink-400 w-full">
              No audio uploaded yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
