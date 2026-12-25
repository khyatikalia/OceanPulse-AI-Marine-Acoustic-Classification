// components/workspace/SpectrogramPanel.jsx
// ---------------------------------------------------------------------------
// Connects the VisualizationPanel tab system to SpectrogramViewer.
// Receives playback synchronisation props from the lifted useWaveform hook
// so the cursor on the spectrogram stays in sync with WaveSurfer playback.
// ---------------------------------------------------------------------------

import SpectrogramViewer from './SpectrogramViewer.jsx';

/**
 * @param {{ file: File|null, currentTime: number, duration: number,
 *           seekToTime: function, isPlaying: boolean }} props
 */
export default function SpectrogramPanel({ file, currentTime, duration, seekToTime, isPlaying }) {
  return (
    <div className="h-full animate-fade-in">
      <SpectrogramViewer
        file={file}
        currentTime={currentTime}
        duration={duration}
        seekToTime={seekToTime}
        isPlaying={isPlaying}
      />
    </div>
  );
}
