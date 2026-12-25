// components/workspace/WaveformPanel.jsx
// ---------------------------------------------------------------------------
// Thin panel wrapper. The `playback` object is passed down from VisualizationPanel
// (where useWaveform is lifted) so the hook instance is shared and audio
// keeps playing while the user switches to the spectrogram tab.
// ---------------------------------------------------------------------------

import WaveformViewer from './WaveformViewer.jsx';

export default function WaveformPanel({ file, playback }) {
  return (
    <div className="h-full animate-fade-in">
      <WaveformViewer file={file} playback={playback} />
    </div>
  );
}
