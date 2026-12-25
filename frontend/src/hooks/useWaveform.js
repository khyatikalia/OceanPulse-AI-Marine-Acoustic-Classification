import { useCallback, useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { createObjectUrl, revokeObjectUrl, WAVEFORM_COLORS } from '../services/waveform.js';

/**
 * Owns a single WaveSurfer instance bound to a container ref and the
 * currently uploaded File. Decodes the real audio samples supplied by the
 * upload workflow — nothing here fabricates waveform data.
 *
 * Returns playback state plus imperative controls used by AudioControls
 * and WaveformViewer (click-to-seek, keyboard shortcuts).
 */
export default function useWaveform(file) {
  const containerRef = useRef(null);
  const wavesurferRef = useRef(null);
  const objectUrlRef = useRef(null);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState(null);

  // (Re)create the WaveSurfer instance whenever the container or file
  // changes. Tearing down fully on each file swap avoids stale decoded
  // buffers from a previous recording ever bleeding into the view.
  useEffect(() => {
    if (!containerRef.current || !file) {
      setIsReady(false);
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      return undefined;
    }

    setIsReady(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setError(null);

    const wavesurfer = WaveSurfer.create({
      container: containerRef.current,
      waveColor: WAVEFORM_COLORS.wave,
      progressColor: WAVEFORM_COLORS.progress,
      cursorColor: WAVEFORM_COLORS.cursor,
      cursorWidth: 2,
      barWidth: 2.5,
      barGap: 2,
      barRadius: 2,
      height: 128,
      normalize: true,
      fillParent: true,
      interact: true,
      dragToSeek: true,
      autoCenter: true,
    });
    wavesurferRef.current = wavesurfer;

    const url = createObjectUrl(file);
    objectUrlRef.current = url;
    wavesurfer.load(url);

    const handleReady = () => {
      setIsReady(true);
      setDuration(wavesurfer.getDuration());
    };
    const handleAudioProcess = (time) => setCurrentTime(time);
    const handleTimeUpdate = (time) => setCurrentTime(time);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleFinish = () => {
      setIsPlaying(false);
      setCurrentTime(wavesurfer.getDuration());
    };
    const handleError = (err) => {
      setError(err?.message ?? 'Unable to decode this audio file.');
      setIsReady(false);
    };

    wavesurfer.on('ready', handleReady);
    wavesurfer.on('audioprocess', handleAudioProcess);
    wavesurfer.on('timeupdate', handleTimeUpdate);
    wavesurfer.on('play', handlePlay);
    wavesurfer.on('pause', handlePause);
    wavesurfer.on('finish', handleFinish);
    wavesurfer.on('error', handleError);

    return () => {
      wavesurfer.un('ready', handleReady);
      wavesurfer.un('audioprocess', handleAudioProcess);
      wavesurfer.un('timeupdate', handleTimeUpdate);
      wavesurfer.un('play', handlePlay);
      wavesurfer.un('pause', handlePause);
      wavesurfer.un('finish', handleFinish);
      wavesurfer.un('error', handleError);
      wavesurfer.destroy();
      wavesurferRef.current = null;
      revokeObjectUrl(objectUrlRef.current);
      objectUrlRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  const play = useCallback(() => {
    wavesurferRef.current?.play();
  }, []);

  const pause = useCallback(() => {
    wavesurferRef.current?.pause();
  }, []);

  const togglePlayPause = useCallback(() => {
    wavesurferRef.current?.playPause();
  }, []);

  const stop = useCallback(() => {
    const ws = wavesurferRef.current;
    if (!ws) return;
    ws.pause();
    ws.seekTo(0);
    setCurrentTime(0);
  }, []);

  /** Seeks to an absolute time in seconds, clamped to the track length. */
  const seekToTime = useCallback((seconds) => {
    const ws = wavesurferRef.current;
    if (!ws) return;
    const total = ws.getDuration();
    if (!total) return;
    const clamped = Math.min(Math.max(seconds, 0), total);
    ws.seekTo(clamped / total);
    setCurrentTime(clamped);
  }, []);

  /** Nudges playback forward/backward by a relative number of seconds. */
  const skip = useCallback(
    (deltaSeconds) => {
      const ws = wavesurferRef.current;
      if (!ws) return;
      seekToTime(ws.getCurrentTime() + deltaSeconds);
    },
    [seekToTime],
  );

  const setVolume = useCallback((value) => {
    const ws = wavesurferRef.current;
    const clamped = Math.min(Math.max(value, 0), 1);
    setVolumeState(clamped);
    if (!ws) return;
    ws.setVolume(clamped);
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
      ws.setMuted(false);
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    const ws = wavesurferRef.current;
    if (!ws) return;
    setIsMuted((prev) => {
      const next = !prev;
      ws.setMuted(next);
      return next;
    });
  }, []);

  return {
    containerRef,
    isReady,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    error,
    play,
    pause,
    stop,
    togglePlayPause,
    seekToTime,
    skip,
    setVolume,
    toggleMute,
  };
}
