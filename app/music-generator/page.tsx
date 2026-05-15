"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  AudioLines,
  Clock3,
  Download,
  Gauge,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  WandSparkles,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CircularWaveform, SpectrumBars, WaveformStrip } from "@/components/audio-visualizer";
import { MagneticButton } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { genres, moods, promptExamples } from "@/lib/data";

type GenerationState = "idle" | "enhancing" | "generating" | "completed" | "error" | "model_loading";

export default function MusicGeneratorPage() {
  const [prompt, setPrompt] = useState(promptExamples[0]);
  const [genre, setGenre] = useState(genres[0]);
  const [mood, setMood] = useState(moods[3].name);
  const [duration, setDuration] = useState(120);
  const [intensity, setIntensity] = useState(68);
  const [enhanceWithAI, setEnhanceWithAI] = useState(true);
  const [state, setState] = useState<GenerationState>("idle");
  const [statusText, setStatusText] = useState("Ready to generate");
  const [errorText, setErrorText] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const selectedMood = useMemo(() => moods.find((item) => item.name === mood) ?? moods[0], [mood]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, []);

  const togglePlayback = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const downloadAudio = useCallback(() => {
    if (!audioUrl) return;
    const a = document.createElement("a");
    a.href = audioUrl;
    a.download = `musicgpt_${genre.toLowerCase().replace(/\s/g, "_")}_${Date.now()}.flac`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [audioUrl, genre]);

  const generate = async () => {
    setState("generating");
    setStatusText(enhanceWithAI ? "Enhancing prompt with AI..." : "Generating music...");
    setErrorText("");
    setAudioUrl(null);
    setIsPlaying(false);
    setProgress(0);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    try {
      if (enhanceWithAI) {
        setState("enhancing");
        setStatusText("AI is refining your creative prompt...");
        await new Promise((r) => setTimeout(r, 800));
      }

      setState("generating");
      setStatusText("Generating audio with MusicGen AI...");

      const response = await fetch("/api/music", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, genre, mood, duration, enhanceWithAI }),
      });

      const data = await response.json() as {
        status: string;
        audioDataUrl?: string;
        error?: string;
        retryAfter?: number;
        prompt?: string;
        metadata?: { genre: string; mood: string };
      };

      if (data.status === "model_loading") {
        setState("model_loading");
        setStatusText("AI model is warming up. Please try again in 30-60 seconds.");
        setErrorText(data.error ?? "Model loading");
        return;
      }

      if (data.status === "error" || !data.audioDataUrl) {
        setState("error");
        setStatusText("Generation failed");
        setErrorText(data.error ?? "Failed to generate audio");
        return;
      }

      // Create audio element
      const audio = new Audio(data.audioDataUrl);
      audioRef.current = audio;

      audio.addEventListener("loadedmetadata", () => {
        setTotalDuration(audio.duration);
      });

      audio.addEventListener("ended", () => {
        setIsPlaying(false);
        setProgress(0);
      });

      audio.addEventListener("timeupdate", () => {
        if (audio.duration) {
          setProgress((audio.currentTime / audio.duration) * 100);
        }
      });

      setAudioUrl(data.audioDataUrl);
      setState("completed");
      setStatusText(
        `✨ Generated: ${data.metadata?.genre ?? genre} / ${data.metadata?.mood ?? mood}`
      );
    } catch (err) {
      setState("error");
      setStatusText("Network error");
      setErrorText(err instanceof Error ? err.message : "Failed to reach the server");
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <section className="page-band">
      <div className="page-shell">
        <div className="mb-8 max-w-3xl">
          <p className="kicker">
            <WandSparkles className="h-4 w-4" />
            AI Music Engine — Powered by MusicGen
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-white neon-text sm:text-6xl">
            Generate real AI music.
          </h1>
          <p className="mt-4 text-pretty text-slate-300">
            Real AI-powered music generation using Facebook MusicGen. Describe your vision and the AI creates original audio.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
          <Panel className="p-5 sm:p-7">
            <div className="space-y-5">
              <label className="block">
                <span className="mb-2 block font-space text-sm font-bold text-slate-200">
                  Music Prompt
                </span>
                <Textarea
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder="Describe the music you want to create..."
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block font-space text-sm font-bold text-slate-200">Genre</span>
                  <Select value={genre} onChange={(event) => setGenre(event.target.value)}>
                    {genres.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </Select>
                </label>
                <label className="block">
                  <span className="mb-2 block font-space text-sm font-bold text-slate-200">Mood</span>
                  <Select value={mood} onChange={(event) => setMood(event.target.value)}>
                    {moods.map((item) => (
                      <option key={item.name}>{item.name}</option>
                    ))}
                  </Select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-2 flex items-center gap-2 font-space text-sm font-bold text-slate-200">
                    <Clock3 className="h-4 w-4 text-cyan-200" />
                    Duration / {duration}s
                  </span>
                  <input
                    className="range-nexus w-full"
                    type="range"
                    min="30"
                    max="360"
                    value={duration}
                    onChange={(event) => setDuration(Number(event.target.value))}
                  />
                </label>
                <label>
                  <span className="mb-2 flex items-center gap-2 font-space text-sm font-bold text-slate-200">
                    <Gauge className="h-4 w-4 text-pink-200" />
                    Energy / {intensity}%
                  </span>
                  <input
                    className="range-nexus w-full"
                    type="range"
                    min="1"
                    max="100"
                    value={intensity}
                    onChange={(event) => setIntensity(Number(event.target.value))}
                  />
                </label>
              </div>

              {/* AI Enhance toggle */}
              <button
                type="button"
                onClick={() => setEnhanceWithAI(!enhanceWithAI)}
                className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left font-space text-sm font-bold transition ${
                  enhanceWithAI
                    ? "border-cyan-200/40 bg-cyan-300/12 text-cyan-100 shadow-glow"
                    : "border-white/10 bg-white/[0.045] text-slate-400"
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span className="flex-1">AI Prompt Enhancement (Gemini)</span>
                <span className={`h-3 w-3 rounded-full ${enhanceWithAI ? "bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.6)]" : "bg-slate-600"}`} />
              </button>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {promptExamples.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setPrompt(example)}
                    className="rounded-lg border border-white/10 bg-white/[0.045] px-3 py-3 text-left text-sm text-slate-300 transition hover:border-cyan-200/36 hover:text-white"
                  >
                    {example}
                  </button>
                ))}
              </div>

              <MagneticButton
                type="button"
                onClick={generate}
                className="w-full"
                disabled={state === "generating" || state === "enhancing"}
              >
                {state === "generating" || state === "enhancing" ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Zap className="h-5 w-5" />
                )}
                {state === "generating"
                  ? "Generating..."
                  : state === "enhancing"
                    ? "Enhancing..."
                    : "Generate Music"}
              </MagneticButton>
            </div>
          </Panel>

          <Panel className="relative min-h-[620px] p-5 sm:p-7">
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background: `radial-gradient(circle at 50% 42%, ${selectedMood.color}30, transparent 42%)`,
              }}
            />
            <div className="relative z-10 grid h-full grid-rows-[auto_1fr_auto] gap-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="kicker">
                  <SlidersHorizontal className="h-4 w-4" />
                  {state === "completed" ? "AI Generated Audio" : "Generation Output"}
                </p>
                <span className="rounded-full border border-white/10 bg-white/[0.055] px-3 py-1 font-space text-xs font-bold text-slate-300">
                  {selectedMood.bpm} BPM seed
                </span>
              </div>

              <div className="relative grid place-items-center">
                <CircularWaveform
                  active={state === "generating" || state === "enhancing" || isPlaying}
                  className="absolute w-[min(78vw,440px)]"
                  color={selectedMood.color}
                />
                <motion.div
                  className="relative grid aspect-square w-[min(56vw,290px)] place-items-center rounded-full border border-white/16 bg-nexus-void/74 shadow-[0_0_88px_rgba(34,211,238,0.22)]"
                  animate={{
                    scale: state === "generating" || isPlaying ? [1, 1.07, 1] : 1,
                    rotate: state === "generating" || isPlaying ? 360 : 0,
                  }}
                  transition={{
                    scale: { duration: 1.1, repeat: state === "generating" || isPlaying ? Infinity : 0 },
                    rotate: { duration: 10, repeat: state === "generating" || isPlaying ? Infinity : 0, ease: "linear" },
                  }}
                >
                  {state === "completed" && audioUrl ? (
                    <button
                      type="button"
                      onClick={togglePlayback}
                      className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-pink-500 text-white shadow-[0_0_40px_rgba(34,211,238,0.4)] transition hover:scale-110"
                    >
                      {isPlaying ? <Pause className="h-10 w-10" /> : <Play className="ml-1 h-10 w-10" />}
                    </button>
                  ) : state === "error" || state === "model_loading" ? (
                    <AlertTriangle className="h-16 w-16 text-amber-400" />
                  ) : (
                    <AudioLines className="h-16 w-16" style={{ color: selectedMood.accent }} />
                  )}
                </motion.div>
              </div>

              <div className="space-y-4">
                {/* Progress bar for playback */}
                {state === "completed" && audioUrl && (
                  <div className="space-y-2">
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-400"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between font-space text-xs text-slate-400">
                      <span>{formatTime((progress / 100) * totalDuration)}</span>
                      <span>{formatTime(totalDuration)}</span>
                    </div>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  <motion.div
                    key={statusText}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`rounded-lg border p-4 ${
                      state === "error" || state === "model_loading"
                        ? "border-amber-400/30 bg-amber-400/10"
                        : state === "completed"
                          ? "border-emerald-400/30 bg-emerald-400/10"
                          : "border-white/10 bg-white/[0.045]"
                    }`}
                  >
                    <p className="font-space text-sm font-bold text-cyan-100">
                      {state === "completed"
                        ? "Generation Complete"
                        : state === "error"
                          ? "Error"
                          : state === "model_loading"
                            ? "Model Warming Up"
                            : "Generation State"}
                    </p>
                    <p className="mt-1 text-slate-200">{statusText}</p>
                    {errorText && <p className="mt-1 text-sm text-amber-300">{errorText}</p>}
                  </motion.div>
                </AnimatePresence>

                <SpectrumBars
                  active={state === "generating" || state === "enhancing" || isPlaying}
                  color={selectedMood.color}
                />

                <div className="flex flex-wrap gap-3">
                  {state === "completed" && audioUrl ? (
                    <>
                      <MagneticButton variant="ghost" type="button" onClick={togglePlayback}>
                        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        {isPlaying ? "Pause" : "Play"}
                      </MagneticButton>
                      <MagneticButton variant="ghost" type="button" onClick={downloadAudio}>
                        <Download className="h-4 w-4" />
                        Download
                      </MagneticButton>
                      <MagneticButton variant="ghost" type="button" onClick={generate}>
                        <RefreshCw className="h-4 w-4" />
                        Regenerate
                      </MagneticButton>
                    </>
                  ) : state === "model_loading" ? (
                    <MagneticButton variant="ghost" type="button" onClick={generate}>
                      <RefreshCw className="h-4 w-4" />
                      Retry
                    </MagneticButton>
                  ) : (
                    <Input readOnly value="Awaiting generation..." className="flex-1" />
                  )}
                </div>

                <WaveformStrip active={state === "generating" || isPlaying} color={selectedMood.accent} />
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </section>
  );
}
