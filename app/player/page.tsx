"use client";

import { motion } from "framer-motion";
import {
  AudioLines,
  Disc3,
  Download,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CircularWaveform, SpectrumBars, WaveformStrip } from "@/components/audio-visualizer";
import { MagneticButton } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

export default function PlayerPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [analyserData, setAnalyserData] = useState<number[]>(new Array(64).fill(0));
  const [currentTrack, setCurrentTrack] = useState(0);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const animFrameRef = useRef<number>(0);

  // Demo synth tracks for live playback
  const tracks = [
    { title: "Neural Rain Sonata", genre: "Lo-fi", mood: "Calm", color: "#22D3EE", freq: 220 },
    { title: "Hyderabad Afterlight", genre: "Telugu Piano", mood: "Romantic", color: "#FB7185", freq: 262 },
    { title: "Chrome Pulse Ritual", genre: "Cyberpunk EDM", mood: "Energetic", color: "#EC4899", freq: 330 },
    { title: "Orbit Study Signal", genre: "Ambient", mood: "Focus", color: "#34D399", freq: 196 },
    { title: "Moon Gate Hook", genre: "Trap", mood: "Dark", color: "#A855F7", freq: 165 },
    { title: "Velvet Supernova", genre: "Synthwave", mood: "Happy", color: "#F59E0B", freq: 294 },
  ];

  const track = tracks[currentTrack];

  const startAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      const gain = ctx.createGain();
      gain.gain.value = volume;
      gain.connect(analyser);
      analyser.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      gainRef.current = gain;
    }
  }, [volume]);

  const startVisualization = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const update = () => {
      analyser.getByteFrequencyData(dataArray);
      setAnalyserData(Array.from(dataArray));
      animFrameRef.current = requestAnimationFrame(update);
    };

    update();
  }, []);

  const playSynth = useCallback(() => {
    startAudioContext();
    const ctx = audioContextRef.current!;
    const gain = gainRef.current!;

    // Stop previous
    if (oscillatorRef.current) {
      try { oscillatorRef.current.stop(); } catch { /* ignore */ }
    }

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = track.freq;
    osc.connect(gain);
    osc.start();
    oscillatorRef.current = osc;

    setIsPlaying(true);
    startVisualization();

    // Simulate progress
    let elapsed = 0;
    const totalDur = 180;
    setDuration(totalDur);

    const interval = setInterval(() => {
      elapsed += 0.1;
      setCurrentTime(elapsed);
      setProgress((elapsed / totalDur) * 100);
      if (elapsed >= totalDur) {
        clearInterval(interval);
        stopSynth();
      }
    }, 100);

    // Store interval for cleanup
    (osc as unknown as Record<string, unknown>).__interval = interval;
  }, [startAudioContext, startVisualization, track.freq]);

  const stopSynth = useCallback(() => {
    if (oscillatorRef.current) {
      try { oscillatorRef.current.stop(); } catch { /* ignore */ }
      const interval = (oscillatorRef.current as unknown as Record<string, unknown>).__interval;
      if (interval) clearInterval(interval as ReturnType<typeof setInterval>);
      oscillatorRef.current = null;
    }
    setIsPlaying(false);
    cancelAnimationFrame(animFrameRef.current);
    setAnalyserData(new Array(64).fill(0));
  }, []);

  const togglePlay = () => {
    if (isPlaying) {
      stopSynth();
    } else {
      playSynth();
    }
  };

  const nextTrack = () => {
    stopSynth();
    setCurrentTrack((prev) => (prev + 1) % tracks.length);
    setProgress(0);
    setCurrentTime(0);
  };

  const prevTrack = () => {
    stopSynth();
    setCurrentTrack((prev) => (prev - 1 + tracks.length) % tracks.length);
    setProgress(0);
    setCurrentTime(0);
  };

  const toggleMute = () => {
    if (gainRef.current) {
      gainRef.current.gain.value = muted ? volume : 0;
    }
    setMuted(!muted);
  };

  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = muted ? 0 : volume;
    }
  }, [volume, muted]);

  useEffect(() => {
    return () => {
      stopSynth();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [stopSynth]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <section className="page-band">
      <div className="page-shell">
        <div className="mb-8 max-w-3xl">
          <p className="kicker">
            <Disc3 className="h-4 w-4" />
            Orbital Player — Web Audio API
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-white neon-text sm:text-6xl">
            Immersive playback.
          </h1>
          <p className="mt-4 text-pretty text-slate-300">
            Web Audio API-powered player with real-time frequency visualization, circular waveforms, and synth preview.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <Panel className="relative min-h-[600px] overflow-hidden p-5 sm:p-7">
            <div
              className="absolute inset-0 opacity-30 transition-all duration-700"
              style={{
                background: `radial-gradient(circle at 50% 40%, ${track.color}40, transparent 50%)`,
              }}
            />
            <div className="relative z-10 flex h-full flex-col items-center justify-center gap-6">
              {/* Circular Visualizer */}
              <div className="relative grid place-items-center">
                <CircularWaveform
                  active={isPlaying}
                  className="absolute w-[min(80vw,420px)]"
                  color={track.color}
                />
                <motion.div
                  className="relative grid aspect-square w-[min(55vw,260px)] place-items-center rounded-full border border-white/16 bg-nexus-void/80 shadow-[0_0_80px_rgba(34,211,238,0.2)]"
                  animate={{
                    rotate: isPlaying ? 360 : 0,
                    scale: isPlaying ? [1, 1.03, 1] : 1,
                  }}
                  transition={{
                    rotate: { duration: 8, repeat: Infinity, ease: "linear" },
                    scale: { duration: 2, repeat: Infinity },
                  }}
                >
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="flex h-20 w-20 items-center justify-center rounded-full text-white transition hover:scale-110"
                    style={{
                      background: `linear-gradient(135deg, ${track.color}, ${track.color}88)`,
                      boxShadow: `0 0 40px ${track.color}60`,
                    }}
                  >
                    {isPlaying ? <Pause className="h-10 w-10" /> : <Play className="ml-1 h-10 w-10" />}
                  </button>
                </motion.div>
              </div>

              {/* Track Info */}
              <div className="text-center">
                <h2 className="font-display text-2xl font-extrabold text-white neon-text sm:text-3xl">
                  {track.title}
                </h2>
                <p className="mt-1 font-space text-sm text-slate-300">
                  {track.genre} / {track.mood}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="w-full max-w-md space-y-2">
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      width: `${progress}%`,
                      background: `linear-gradient(90deg, ${track.color}, ${track.color}88)`,
                    }}
                  />
                </div>
                <div className="flex justify-between font-space text-xs text-slate-400">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-4">
                <button type="button" onClick={prevTrack} className="rounded-full p-2 text-slate-300 transition hover:bg-white/10 hover:text-white">
                  <SkipBack className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="flex h-14 w-14 items-center justify-center rounded-full text-white transition hover:scale-105"
                  style={{
                    background: `linear-gradient(135deg, ${track.color}, ${track.color}88)`,
                    boxShadow: `0 0 30px ${track.color}50`,
                  }}
                >
                  {isPlaying ? <Pause className="h-7 w-7" /> : <Play className="ml-0.5 h-7 w-7" />}
                </button>
                <button type="button" onClick={nextTrack} className="rounded-full p-2 text-slate-300 transition hover:bg-white/10 hover:text-white">
                  <SkipForward className="h-6 w-6" />
                </button>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-3">
                <button type="button" onClick={toggleMute} className="text-slate-300 hover:text-white">
                  {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>
                <input
                  type="range"
                  className="range-nexus w-32"
                  min="0"
                  max="1"
                  step="0.01"
                  value={muted ? 0 : volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                />
              </div>
            </div>
          </Panel>

          <div className="grid gap-5">
            {/* Spectrum Analyzer */}
            <Panel className="p-5">
              <p className="kicker mb-4">
                <AudioLines className="h-4 w-4" />
                Live Frequency Spectrum
              </p>
              <div className="flex h-40 items-end gap-0.5">
                {analyserData.slice(0, 48).map((value, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-sm transition-all duration-75"
                    style={{
                      height: `${Math.max(4, (value / 255) * 100)}%`,
                      background: `linear-gradient(180deg, ${track.color}, ${track.color}33)`,
                      boxShadow: value > 128 ? `0 0 8px ${track.color}66` : "none",
                    }}
                  />
                ))}
              </div>
            </Panel>

            {/* Track List */}
            <Panel className="p-5">
              <p className="kicker mb-4">
                <Disc3 className="h-4 w-4" />
                Track Queue
              </p>
              <div className="space-y-2">
                {tracks.map((t, index) => (
                  <button
                    key={t.title}
                    type="button"
                    onClick={() => {
                      stopSynth();
                      setCurrentTrack(index);
                      setProgress(0);
                      setCurrentTime(0);
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition ${
                      currentTrack === index
                        ? "border-cyan-200/30 bg-cyan-300/10"
                        : "border-white/10 bg-white/[0.045] hover:border-white/20"
                    }`}
                  >
                    <div
                      className="grid h-10 w-10 place-items-center rounded-lg"
                      style={{ backgroundColor: `${t.color}22`, border: `1px solid ${t.color}44` }}
                    >
                      {currentTrack === index && isPlaying ? (
                        <AudioLines className="h-5 w-5" style={{ color: t.color }} />
                      ) : (
                        <Play className="ml-0.5 h-4 w-4" style={{ color: t.color }} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-space font-bold text-white">{t.title}</p>
                      <p className="text-xs text-slate-400">{t.genre} / {t.mood}</p>
                    </div>
                    <WaveformStrip bars={20} active={currentTrack === index && isPlaying} color={t.color} className="w-20" />
                  </button>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </section>
  );
}
