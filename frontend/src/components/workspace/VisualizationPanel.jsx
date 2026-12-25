// components/workspace/VisualizationPanel.jsx
// ---------------------------------------------------------------------------
// Premium Visualization panel — waveform + spectrogram tabs with shared playback
// ---------------------------------------------------------------------------

import { useState } from 'react';
import { Maximize2, Minimize2, Waves, Activity } from 'lucide-react';
import useWaveform from '../../hooks/useWaveform.js';
import WaveformPanel from './WaveformPanel.jsx';
import SpectrogramPanel from './SpectrogramPanel.jsx';

export default function VisualizationPanel({ file }) {
  const [activeTab, setActiveTab] = useState('waveform');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const playback = useWaveform(file);

  if (!file) {
    return (
      <div className="flex h-full min-h-[280px] flex-col items-center justify-center border-2 border-dashed border-[#DCEAFB] bg-white p-8">
        <Activity className="mb-4 h-8 w-8 text-blue-200" strokeWidth={1.75} />
        <p className="text-sm font-semibold text-slate-500">Upload a recording to view visualizations</p>
      </div>
    );
  }

  const shellClass = isFullscreen
    ? 'fixed inset-4 z-50 flex h-[calc(100vh-2rem)] flex-col shadow-2xl sm:inset-6'
    : 'relative flex h-full min-h-0 flex-col';

  return (
    <div className={`${shellClass} overflow-hidden bg-white`}>
      {/* Header Tabs & Controls */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-[#FAFCFF] px-4 py-3">
        <div
          className="flex items-center rounded-xl border border-slate-200/50 bg-slate-100/80 p-1 shadow-inner"
          role="tablist"
          aria-label="Visualization type"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'waveform'}
            aria-controls="viz-panel-waveform"
            id="viz-tab-waveform"
            onClick={() => setActiveTab('waveform')}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 sm:px-4 sm:text-[0.8125rem] ${
              activeTab === 'waveform'
                ? 'bg-white text-blue-600 shadow-[0_1px_3px_rgba(15,23,42,0.08)]'
                : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700'
            }`}
          >
            <Activity className="h-4 w-4 shrink-0" strokeWidth={2} />
            <span>Waveform</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'spectrogram'}
            aria-controls="viz-panel-spectrogram"
            id="viz-tab-spectrogram"
            onClick={() => setActiveTab('spectrogram')}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 sm:px-4 sm:text-[0.8125rem] ${
              activeTab === 'spectrogram'
                ? 'bg-white text-blue-600 shadow-[0_1px_3px_rgba(15,23,42,0.08)]'
                : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700'
            }`}
          >
            <Waves className="h-4 w-4 shrink-0" strokeWidth={2} />
            <span>Spectrogram</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="ws-icon-btn shrink-0 border-transparent hover:border-slate-200"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen
            ? <Minimize2 className="h-[18px] w-[18px]" strokeWidth={2} />
            : <Maximize2 className="h-[18px] w-[18px]" strokeWidth={2} />}
        </button>
      </div>

      {/* Viewport — both panels stay mounted so playback persists across tabs */}
      <div className="relative min-h-0 flex-1 bg-white">
        <div
          id="viz-panel-waveform"
          role="tabpanel"
          aria-labelledby="viz-tab-waveform"
          className={`absolute inset-0 p-3 sm:p-4 ${
            activeTab === 'waveform' ? 'visible' : 'invisible pointer-events-none'
          }`}
        >
          <WaveformPanel file={file} playback={playback} />
        </div>
        <div
          id="viz-panel-spectrogram"
          role="tabpanel"
          aria-labelledby="viz-tab-spectrogram"
          className={`absolute inset-0 overflow-hidden ${
            activeTab === 'spectrogram' ? 'visible' : 'invisible pointer-events-none'
          }`}
        >
          <SpectrogramPanel
            file={file}
            currentTime={playback.currentTime}
            duration={playback.duration}
            seekToTime={playback.seekToTime}
            isPlaying={playback.isPlaying}
          />
        </div>
      </div>
    </div>
  );
}
