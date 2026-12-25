// components/workspace/WorkspaceLayout.jsx
// ---------------------------------------------------------------------------
// Continuous Vertical Workflow Layout — interaction flow driven by workspace state
// ---------------------------------------------------------------------------

import { useCallback, useEffect, useRef, useState } from 'react';
import ConsoleNavbar from './ConsoleNavbar.jsx';
import UploadHero from './UploadHero.jsx';
import FileMetaCard from './FileMetaCard.jsx';
import VisualizationPanel from './VisualizationPanel.jsx';
import AnalysisControls from './AnalysisControls.jsx';
import PredictionPanel from './PredictionPanel.jsx';
import ProcessingOverlay from './ProcessingOverlay.jsx';
import { isWavFile, readAudioMetadata } from '../../utils/audioFile.js';
import useAnalysis, { ANALYSIS_PHASE } from '../../hooks/useAnalysis.js';
import { deriveWorkspaceState, isAnalysisReady, WORKSPACE_STATE } from '../../hooks/useWorkspaceState.js';

export default function WorkspaceLayout() {
  const [file, setFile] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [fileError, setFileError] = useState('');

  const analysis = useAnalysis();
  const { reset: resetAnalysis, runAnalysis } = analysis;

  const resultsRef = useRef(null);
  const prevPhaseRef = useRef(analysis.phase);
  const completedOnceRef = useRef(false);
  const [revealKey, setRevealKey] = useState(0);

  const workspaceState = deriveWorkspaceState(file, metadata, analysis.phase);
  const hasFile = workspaceState !== WORKSPACE_STATE.EMPTY;
  const showVisualizations = hasFile;
  const showCommandBar = isAnalysisReady(workspaceState) || workspaceState === WORKSPACE_STATE.RUNNING;
  const isRunning = workspaceState === WORKSPACE_STATE.RUNNING;

  const handleFileSelect = useCallback(
    async (selectedFile) => {
      resetAnalysis();
      setFile(selectedFile);
      setMetadata(null);
      setFileError('');

      if (!isWavFile(selectedFile)) {
        setFileError('Please upload a .wav file. Other formats aren\u2019t supported.');
        return;
      }

      try {
        const meta = await readAudioMetadata(selectedFile);
        setMetadata(meta);
      } catch {
        setFileError('Couldn\u2019t read this file. It may be corrupted or not a valid WAV recording.');
      }
    },
    [resetAnalysis],
  );

  const handleClear = useCallback(() => {
    resetAnalysis();
    setFile(null);
    setMetadata(null);
    setFileError('');
  }, [resetAnalysis]);

  const handleAnalyze = useCallback(() => {
    if (file) runAnalysis(file);
  }, [runAnalysis, file]);

  // Auto-scroll to results when analysis completes; re-trigger reveal only on re-analysis
  useEffect(() => {
    const wasRunning = prevPhaseRef.current === ANALYSIS_PHASE.PROCESSING
      || prevPhaseRef.current === ANALYSIS_PHASE.UPLOADING
      || prevPhaseRef.current === ANALYSIS_PHASE.PREPARING;
    prevPhaseRef.current = analysis.phase;

    if (analysis.phase === ANALYSIS_PHASE.IDLE) {
      completedOnceRef.current = false;
      return;
    }

    if (analysis.phase !== ANALYSIS_PHASE.SUCCESS || !wasRunning) return;

    if (completedOnceRef.current) {
      setRevealKey((k) => k + 1);
    } else {
      completedOnceRef.current = true;
    }

    const scrollToResults = () => {
      const el = resultsRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const belowViewport = rect.top > window.innerHeight - 120;
      if (belowViewport) {
        window.scrollTo({ top: rect.top + window.scrollY - 100, behavior: 'smooth' });
      }
    };

    requestAnimationFrame(() => requestAnimationFrame(scrollToResults));
  }, [analysis.phase, analysis.result]);

  const uploadStatus = !file
    ? 'idle'
    : !metadata
      ? 'reading'
      : 'ready';

  const hasResults = analysis.result && (
    analysis.phase === ANALYSIS_PHASE.SUCCESS || isRunning
  );
  const showResultsPlaceholder = hasFile
    && !hasResults
    && analysis.phase !== ANALYSIS_PHASE.ERROR;

  return (
    <div className="ws-workspace-shell flex min-h-screen flex-col font-sans antialiased text-slate-900">
      <ConsoleNavbar />

      <main className="relative z-10 flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 flex flex-col items-center">

        <div className="text-center mb-7 sm:mb-9">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-3 sm:mb-4 tracking-tight">AI Acoustic Analysis Workspace</h1>
          <p className="text-slate-600 max-w-2xl mx-auto text-base sm:text-[1.0625rem] leading-relaxed px-2">
            Detect and classify marine acoustic signatures with our deep learning model.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-5 sm:mt-6">
            <span className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-xs font-bold">1</span>
              Upload WAV
            </span>
            <span className="hidden sm:block w-8 h-px bg-slate-200" aria-hidden="true" />
            <span className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-xs font-bold">2</span>
              Visualize
            </span>
            <span className="hidden sm:block w-8 h-px bg-slate-200" aria-hidden="true" />
            <span className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-xs font-bold">3</span>
              Analyze
            </span>
          </div>
        </div>

        {!hasFile && (
          <div className="w-full max-w-2xl mb-12">
            <UploadHero
              file={file}
              compact={false}
              status={uploadStatus}
              errorMessage={fileError}
              onFileSelect={handleFileSelect}
            />
          </div>
        )}

        {showVisualizations && (
          <div className="w-full">
            <div
              className="ws-dashboard-status mb-4 flex w-full flex-col items-stretch gap-4 px-4 py-3 sm:flex-row sm:items-center sm:gap-5 sm:px-5 animate-fade-in-up"
              style={{ animationDelay: '80ms', animationFillMode: 'both' }}
            >
              <FileMetaCard
                file={file}
                metadata={metadata}
                onFileSelect={handleFileSelect}
                onClear={handleClear}
                compact
              />
              {showCommandBar && (
                <>
                  <div className="hidden lg:block h-8 w-px shrink-0 bg-slate-200" aria-hidden="true" />
                  <div className="flex shrink-0 items-center justify-end sm:justify-start">
                    <AnalysisControls
                      ready={workspaceState === WORKSPACE_STATE.READY || workspaceState === WORKSPACE_STATE.COMPLETED}
                      phase={analysis.phase}
                      isInFlight={isRunning}
                      error={analysis.error}
                      onAnalyze={handleAnalyze}
                      onCancel={analysis.cancelAnalysis}
                      onRetry={handleAnalyze}
                      compact
                    />
                  </div>
                </>
              )}
            </div>

            <div className="grid w-full items-start gap-4 lg:grid-cols-[minmax(0,1.85fr)_minmax(340px,1fr)] xl:grid-cols-[minmax(0,1.95fr)_minmax(380px,1fr)]">
              <section
                className="relative h-[380px] min-h-[360px] overflow-hidden rounded-[20px] border border-[#DCEAFB] bg-white shadow-[0_12px_34px_rgba(15,23,42,0.055)] animate-fade-in-up sm:h-[420px] lg:sticky lg:top-24 lg:h-[calc(100vh-220px)] lg:max-h-[520px] lg:min-h-[390px]"
                style={{ animationDelay: '140ms', animationFillMode: 'both' }}
                aria-label="Audio visualization"
              >
                <VisualizationPanel file={file} />

                {isRunning && (
                  <div
                    className="absolute inset-0 z-20 flex items-center justify-center bg-white/80 backdrop-blur-sm animate-fade-in"
                    role="status"
                    aria-live="polite"
                    aria-busy="true"
                    aria-label="Analysis in progress"
                  >
                    <ProcessingOverlay
                      phase={analysis.phase}
                      uploadProgress={analysis.uploadProgress}
                      processingMessage={analysis.processingMessage}
                      isVisible={isRunning}
                      onCancel={analysis.cancelAnalysis}
                    />
                  </div>
                )}
              </section>

              <aside
                ref={resultsRef}
                className="min-w-0 animate-fade-in-up lg:sticky lg:top-24"
                style={{ animationDelay: '200ms', animationFillMode: 'both' }}
                aria-label="AI inference results"
              >
                {showResultsPlaceholder && (
                  <div className="ws-panel flex min-h-[390px] flex-col items-center justify-center p-8 text-center text-slate-500">
                    <h3 className="mb-2 text-lg font-semibold text-slate-700">Awaiting Analysis</h3>
                    <p className="max-w-xs text-sm">Run analysis to view prediction, confidence, explainability, and recommended actions.</p>
                  </div>
                )}

                {hasResults && (
                  <div
                    key={revealKey}
                    className={`ws-panel ws-results-reveal ws-inspector-panel p-3.5 sm:p-4 ${
                      isRunning ? 'opacity-60 pointer-events-none' : ''
                    }`}
                    data-workspace-state={workspaceState}
                  >
                    <PredictionPanel
                      result={analysis.result}
                      phase={analysis.phase}
                      isRevealing={analysis.phase === ANALYSIS_PHASE.SUCCESS}
                      compact
                      showTechnicalDetails
                    />
                  </div>
                )}

                {analysis.phase === ANALYSIS_PHASE.ERROR && (
                  <div className="ws-panel p-8 animate-fade-in-up">
                    <PredictionPanel result={analysis.result} phase={analysis.phase} layout="error" compact showTechnicalDetails={false} />
                  </div>
                )}
              </aside>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
