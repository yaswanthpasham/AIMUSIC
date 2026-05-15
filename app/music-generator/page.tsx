"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  AudioLines,
  Clock3,
  Download,
  Gauge,
  Languages,
  Layers3,
  Loader2,
  Mic2,
  Music4,
  Pause,
  Play,
  RadioTower,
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

type GenerationState = "idle" | "enhancing" | "lyrics" | "generating" | "vocals" | "mixing" | "completed" | "error" | "model_loading";

const languages = ["English", "Telugu", "Hindi", "Tamil", "Spanish", "Japanese"];
const voices = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "robotic", label: "Robotic" },
  { value: "futuristic", label: "Futuristic AI" },
];
const bgmModels = [
  { value: "auto", label: "Auto" },
  { value: "musicgen-medium", label: "MusicGen Medium" },
  { value: "stable-audio-open", label: "Stable Audio Open" },
];

export default function MusicGeneratorPage() {
  const [prompt, setPrompt] = useState(promptExamples[0]);
  const [genre, setGenre] = useState(genres[0]);
  const [mood, setMood] = useState(moods[3].name);
  const [duration, setDuration] = useState(45);
  const [intensity, setIntensity] = useState(68);
  const [language, setLanguage] = useState("English");
  const [voice, setVoice] = useState("female");
  const [bgmModel, setBgmModel] = useState("auto");
  const [includeVocals, setIncludeVocals] = useState(true);
  const [enhanceWithAI, setEnhanceWithAI] = useState(true);
  const [state, setState] = useState<GenerationState>("idle");
  const [statusText, setStatusText] = useState("Ready to generate");
  const [errorText, setErrorText] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState("musicgpt_cinematic_song.mp3");
  const [lyrics, setLyrics] = useState("");
  const [enhancedPrompt, setEnhancedPrompt] = useState("");
  const [arrangement, setArrangement] = useState<string[]>([]);
  const [mixNotes, setMixNotes] = useState<string[]>([]);
  const [providers, setProviders] = useState({ bgm: "", vocal: "", mix: "" });
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const selectedMood = useMemo(() => moods.find((item) => item.name === mood) ?? moods[0], [mood]);
  const busy = !["idle", "completed", "error", "model_loading"].includes(state);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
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
    a.download = downloadName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [audioUrl, downloadName]);

  const resetAudio = () => {
    audioRef.current?.pause();
    audioRef.current = null;
    setAudioUrl(null);
    setIsPlaying(false);
    setProgress(0);
    setTotalDuration(0);
  };

  const generate = async () => {
    setState("enhancing");
    setStatusText(enhanceWithAI ? "Gemini is designing lyrics, hooks, arrangement, and prompt direction..." : "Preparing direct generation pipeline...");
    setErrorText("");
    setLyrics("");
    setEnhancedPrompt("");
    setArrangement([]);
    setMixNotes([]);
    setProviders({ bgm: "", vocal: "", mix: "" });
    resetAudio();

    try {
      await new Promise((r) => setTimeout(r, 450));
      setState("lyrics");
      setStatusText("Building complete lyrics and emotional song structure...");
      await new Promise((r) => setTimeout(r, 450));
      setState("generating");
      setStatusText("Generating long-form cinematic BGM with MusicGen / Stable Audio...");
      await new Promise((r) => setTimeout(r, 450));
      if (includeVocals) {
        setState("vocals");
        setStatusText("Generating expressive AI vocals from the lyrics...");
        await new Promise((r) => setTimeout(r, 450));
      }
      setState("mixing");
      setStatusText("Mixing vocals, BGM, ambience, fades, delay, compression, and master limiting...");

      const response = await fetch("/api/music", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          genre,
          mood,
          duration,
          intensity,
          language,
          voice,
          includeVocals,
          enhanceWithAI,
          bgmModel,
        }),
      });

      const data = await response.json() as {
        status: string;
        audioDataUrl?: string;
        error?: string;
        prompt?: string;
        lyrics?: string;
        arrangement?: string[];
        mixNotes?: string[];
        downloadName?: string;
        metadata?: {
          genre: string;
          mood: string;
          bgmProvider?: string;
          vocalProvider?: string;
          mixEngine?: string;
        };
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

      const audio = new Audio(data.audioDataUrl);
      audioRef.current = audio;
      audio.addEventListener("loadedmetadata", () => setTotalDuration(audio.duration));
      audio.addEventListener("ended", () => {
        setIsPlaying(false);
        setProgress(0);
      });
      audio.addEventListener("timeupdate", () => {
        if (audio.duration) setProgress((audio.currentTime / audio.duration) * 100);
      });

      setAudioUrl(data.audioDataUrl);
      setDownloadName(data.downloadName ?? `musicgpt_${genre.toLowerCase().replace(/\s+/g, "_")}_${Date.now()}.mp3`);
      setLyrics(data.lyrics ?? "");
      setEnhancedPrompt(data.prompt ?? "");
      setArrangement(data.arrangement ?? []);
      setMixNotes(data.mixNotes ?? []);
      setProviders({
        bgm: data.metadata?.bgmProvider ?? "",
        vocal: data.metadata?.vocalProvider ?? "",
        mix: data.metadata?.mixEngine ?? "",
      });
      setState("completed");
      setStatusText(`Generated cinematic song: ${data.metadata?.genre ?? genre} / ${data.metadata?.mood ?? mood}`);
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
            AI Music Engine / Vocals + BGM
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-white neon-text sm:text-6xl">
            Generate cinematic AI songs.
          </h1>
          <p className="mt-4 text-pretty text-slate-300">
            Create complete AI songs with Gemini lyrics, expressive voice models, long-form BGM, automatic mixing, and an immersive player.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
          <Panel className="p-5 sm:p-7">
            <div className="space-y-5">
              <label className="block">
                <span className="mb-2 block font-space text-sm font-bold text-slate-200">Song Prompt</span>
                <Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Describe the song, story, voice, and world..." />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block font-space text-sm font-bold text-slate-200">Genre</span>
                  <Select value={genre} onChange={(event) => setGenre(event.target.value)}>
                    {genres.map((item) => <option key={item}>{item}</option>)}
                  </Select>
                </label>
                <label className="block">
                  <span className="mb-2 block font-space text-sm font-bold text-slate-200">Mood</span>
                  <Select value={mood} onChange={(event) => setMood(event.target.value)}>
                    {moods.map((item) => <option key={item.name}>{item.name}</option>)}
                  </Select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-2 flex items-center gap-2 font-space text-sm font-bold text-slate-200">
                    <Languages className="h-4 w-4 text-cyan-200" />
                    Language
                  </span>
                  <Select value={language} onChange={(event) => setLanguage(event.target.value)}>
                    {languages.map((item) => <option key={item}>{item}</option>)}
                  </Select>
                </label>
                <label className="block">
                  <span className="mb-2 flex items-center gap-2 font-space text-sm font-bold text-slate-200">
                    <Mic2 className="h-4 w-4 text-pink-200" />
                    Voice
                  </span>
                  <Select value={voice} onChange={(event) => setVoice(event.target.value)}>
                    {voices.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </Select>
                </label>
                <label className="block">
                  <span className="mb-2 flex items-center gap-2 font-space text-sm font-bold text-slate-200">
                    <Music4 className="h-4 w-4 text-amber-200" />
                    BGM Model
                  </span>
                  <Select value={bgmModel} onChange={(event) => setBgmModel(event.target.value)}>
                    {bgmModels.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </Select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-2 flex items-center gap-2 font-space text-sm font-bold text-slate-200">
                    <Clock3 className="h-4 w-4 text-cyan-200" />
                    Duration / {duration}s
                  </span>
                  <input className="range-nexus w-full" type="range" min="20" max="60" value={duration} onChange={(event) => setDuration(Number(event.target.value))} />
                </label>
                <label>
                  <span className="mb-2 flex items-center gap-2 font-space text-sm font-bold text-slate-200">
                    <Gauge className="h-4 w-4 text-pink-200" />
                    Energy / {intensity}%
                  </span>
                  <input className="range-nexus w-full" type="range" min="1" max="100" value={intensity} onChange={(event) => setIntensity(Number(event.target.value))} />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setEnhanceWithAI(!enhanceWithAI)}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left font-space text-sm font-bold transition ${enhanceWithAI ? "border-cyan-200/40 bg-cyan-300/12 text-cyan-100 shadow-glow" : "border-white/10 bg-white/[0.045] text-slate-400"}`}
                >
                  <Sparkles className="h-4 w-4" />
                  <span className="flex-1">Gemini Blueprint</span>
                  <span className={`h-3 w-3 rounded-full ${enhanceWithAI ? "bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.6)]" : "bg-slate-600"}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setIncludeVocals(!includeVocals)}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left font-space text-sm font-bold transition ${includeVocals ? "border-pink-200/40 bg-pink-300/12 text-pink-100 shadow-glow" : "border-white/10 bg-white/[0.045] text-slate-400"}`}
                >
                  <Mic2 className="h-4 w-4" />
                  <span className="flex-1">Vocals + BGM</span>
                  <span className={`h-3 w-3 rounded-full ${includeVocals ? "bg-pink-400 shadow-[0_0_12px_rgba(236,72,153,0.6)]" : "bg-slate-600"}`} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {promptExamples.map((example) => (
                  <button key={example} type="button" onClick={() => setPrompt(example)} className="rounded-lg border border-white/10 bg-white/[0.045] px-3 py-3 text-left text-sm text-slate-300 transition hover:border-cyan-200/36 hover:text-white">
                    {example}
                  </button>
                ))}
              </div>

              <MagneticButton type="button" onClick={generate} className="w-full" disabled={busy}>
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Zap className="h-5 w-5" />}
                {state === "enhancing" ? "Writing Blueprint..." : state === "generating" ? "Generating BGM..." : state === "vocals" ? "Singing..." : state === "mixing" ? "Mixing..." : "Generate Cinematic Song"}
              </MagneticButton>
            </div>
          </Panel>

          <Panel className="relative min-h-[620px] p-5 sm:p-7">
            <div className="absolute inset-0 opacity-40" style={{ background: `radial-gradient(circle at 50% 42%, ${selectedMood.color}30, transparent 42%)` }} />
            <div className="relative z-10 grid h-full grid-rows-[auto_1fr_auto] gap-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="kicker">
                  <SlidersHorizontal className="h-4 w-4" />
                  {state === "completed" ? "Final Master" : "Generation Pipeline"}
                </p>
                <span className="rounded-full border border-white/10 bg-white/[0.055] px-3 py-1 font-space text-xs font-bold text-slate-300">
                  {selectedMood.bpm} BPM seed
                </span>
              </div>

              <div className="relative grid place-items-center">
                <CircularWaveform active={busy || isPlaying} className="absolute w-[min(78vw,440px)]" color={selectedMood.color} />
                <motion.div
                  className="relative grid aspect-square w-[min(56vw,290px)] place-items-center rounded-full border border-white/16 bg-nexus-void/74 shadow-[0_0_88px_rgba(34,211,238,0.22)]"
                  animate={{ scale: busy || isPlaying ? [1, 1.07, 1] : 1, rotate: busy || isPlaying ? 360 : 0 }}
                  transition={{ scale: { duration: 1.1, repeat: busy || isPlaying ? Infinity : 0 }, rotate: { duration: 10, repeat: busy || isPlaying ? Infinity : 0, ease: "linear" } }}
                >
                  {state === "completed" && audioUrl ? (
                    <button type="button" onClick={togglePlayback} className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-pink-500 text-white shadow-[0_0_40px_rgba(34,211,238,0.4)] transition hover:scale-110">
                      {isPlaying ? <Pause className="h-10 w-10" /> : <Play className="ml-1 h-10 w-10" />}
                    </button>
                  ) : state === "error" || state === "model_loading" ? (
                    <AlertTriangle className="h-16 w-16 text-amber-400" />
                  ) : state === "vocals" ? (
                    <Mic2 className="h-16 w-16 text-pink-200" />
                  ) : state === "mixing" ? (
                    <Layers3 className="h-16 w-16 text-emerald-200" />
                  ) : (
                    <AudioLines className="h-16 w-16" style={{ color: selectedMood.accent }} />
                  )}
                </motion.div>
              </div>

              <div className="space-y-4">
                {state === "completed" && audioUrl && (
                  <div className="space-y-2">
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <motion.div className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-400" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="flex justify-between font-space text-xs text-slate-400">
                      <span>{formatTime((progress / 100) * totalDuration)}</span>
                      <span>{formatTime(totalDuration)}</span>
                    </div>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  <motion.div key={statusText} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className={`rounded-lg border p-4 ${state === "error" || state === "model_loading" ? "border-amber-400/30 bg-amber-400/10" : state === "completed" ? "border-emerald-400/30 bg-emerald-400/10" : "border-white/10 bg-white/[0.045]"}`}>
                    <p className="font-space text-sm font-bold text-cyan-100">
                      {state === "completed" ? "Generation Complete" : state === "error" ? "Error" : state === "model_loading" ? "Model Warming Up" : state === "lyrics" ? "Lyrics Stage" : state === "vocals" ? "Vocal Stage" : state === "mixing" ? "Mix/Master Stage" : "Generation State"}
                    </p>
                    <p className="mt-1 text-slate-200">{statusText}</p>
                    {errorText && <p className="mt-1 text-sm text-amber-300">{errorText}</p>}
                  </motion.div>
                </AnimatePresence>

                <SpectrumBars active={busy || isPlaying} color={selectedMood.color} />

                {state === "completed" && (
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      ["BGM", providers.bgm || "generated"],
                      ["Vocal", providers.vocal || (includeVocals ? "generated" : "disabled")],
                      ["Mix", providers.mix || "mastered"],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-lg border border-white/10 bg-white/[0.045] p-3">
                        <p className="font-space text-xs font-bold uppercase text-slate-500">{label}</p>
                        <p className="mt-1 break-words text-sm text-slate-200">{value}</p>
                      </div>
                    ))}
                  </div>
                )}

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

                <WaveformStrip active={busy || isPlaying} color={selectedMood.accent} />
              </div>
            </div>
          </Panel>
        </div>

        {state === "completed" && (
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <Panel className="p-5 sm:p-7">
              <p className="kicker">
                <Mic2 className="h-4 w-4" />
                Generated Lyrics
              </p>
              <pre className="mt-4 max-h-[420px] overflow-auto whitespace-pre-wrap rounded-lg border border-white/10 bg-nexus-void/60 p-4 font-space text-sm leading-7 text-slate-100">
                {lyrics || "Instrumental generation selected."}
              </pre>
            </Panel>

            <Panel className="p-5 sm:p-7">
              <p className="kicker">
                <RadioTower className="h-4 w-4" />
                Song Blueprint
              </p>
              <div className="mt-4 space-y-4">
                <div>
                  <p className="font-space text-xs font-bold uppercase text-slate-500">Enhanced Prompt</p>
                  <p className="mt-2 rounded-lg border border-white/10 bg-white/[0.045] p-3 text-sm leading-6 text-slate-200">{enhancedPrompt}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="font-space text-xs font-bold uppercase text-slate-500">Arrangement</p>
                    <div className="mt-2 space-y-2">
                      {arrangement.map((item) => <p key={item} className="rounded-lg border border-white/10 bg-white/[0.045] px-3 py-2 text-sm text-slate-200">{item}</p>)}
                    </div>
                  </div>
                  <div>
                    <p className="font-space text-xs font-bold uppercase text-slate-500">Mix Notes</p>
                    <div className="mt-2 space-y-2">
                      {mixNotes.map((item) => <p key={item} className="rounded-lg border border-white/10 bg-white/[0.045] px-3 py-2 text-sm text-slate-200">{item}</p>)}
                    </div>
                  </div>
                </div>
              </div>
            </Panel>
          </div>
        )}
      </div>
    </section>
  );
}
