"use client";

import { motion } from "framer-motion";
import {
  Loader2,
  MoonStar,
  Music2,
  Play,
  Sparkles,
  WandSparkles,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { SpectrumBars, WaveformStrip } from "@/components/audio-visualizer";
import { MagneticButton } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { moods, genres } from "@/lib/data";

export default function MoodPage() {
  const [selectedMood, setSelectedMood] = useState(moods[0]);
  const [generating, setGenerating] = useState(false);
  const [ideas, setIdeas] = useState<string | null>(null);
  const [musicState, setMusicState] = useState<"idle" | "generating" | "done">("idle");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const fetchIdeas = async () => {
    setGenerating(true);
    try {
      const response = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ genre: "Cinematic", mood: selectedMood.name }),
      });
      const data = (await response.json()) as { ideas: string };
      setIdeas(data.ideas);
    } catch {
      setIdeas("1. A pulsing synthwave anthem\n2. Ethereal ambient textures\n3. Dark cinematic orchestral\n4. Uplifting chillwave");
    } finally {
      setGenerating(false);
    }
  };

  const generateMoodMusic = async () => {
    setMusicState("generating");
    try {
      const response = await fetch("/api/music", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `${selectedMood.name} mood music at ${selectedMood.bpm} BPM`,
          genre: "Ambient",
          mood: selectedMood.name,
          duration: 120,
          enhanceWithAI: true,
        }),
      });
      const data = (await response.json()) as { audioDataUrl?: string; status: string };
      if (data.audioDataUrl) {
        setAudioUrl(data.audioDataUrl);
        setMusicState("done");
      } else {
        setMusicState("idle");
      }
    } catch {
      setMusicState("idle");
    }
  };

  return (
    <section className="page-band">
      <div className="page-shell">
        <div className="mb-8 max-w-3xl">
          <p className="kicker">
            <MoonStar className="h-4 w-4" />
            Mood Reactor — AI Powered
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-white neon-text sm:text-6xl">
            Design by emotion.
          </h1>
          <p className="mt-4 text-pretty text-slate-300">
            Select a mood and let AI generate music ideas and audio tailored to your emotional state.
          </p>
        </div>

        {/* Mood Selector Grid */}
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {moods.map((mood, index) => (
            <motion.button
              key={mood.name}
              type="button"
              onClick={() => setSelectedMood(mood)}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -6, scale: 1.03 }}
              className={`relative overflow-hidden rounded-xl border p-5 text-left transition ${
                selectedMood.name === mood.name
                  ? "border-white/30 shadow-lg"
                  : "border-white/10 hover:border-white/20"
              }`}
              style={{
                background:
                  selectedMood.name === mood.name
                    ? `linear-gradient(135deg, ${mood.color}30, ${mood.accent}20, rgba(5,8,22,0.9))`
                    : "rgba(255,255,255,0.04)",
                boxShadow:
                  selectedMood.name === mood.name ? `0 0 40px ${mood.color}33` : "none",
              }}
            >
              <div
                className="mb-3 h-2 w-12 rounded-full"
                style={{ background: `linear-gradient(90deg, ${mood.color}, ${mood.accent})` }}
              />
              <p className="font-space text-lg font-bold text-white">{mood.name}</p>
              <p className="mt-1 font-space text-sm text-slate-400">{mood.bpm} BPM</p>
              {selectedMood.name === mood.name && (
                <motion.div
                  layoutId="mood-indicator"
                  className="absolute right-3 top-3 h-3 w-3 rounded-full"
                  style={{
                    backgroundColor: mood.color,
                    boxShadow: `0 0 16px ${mood.color}`,
                  }}
                />
              )}
            </motion.button>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Selected Mood Detail */}
          <Panel className="relative overflow-hidden p-5 sm:p-7">
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background: `radial-gradient(circle at 30% 30%, ${selectedMood.color}40, transparent 50%), radial-gradient(circle at 70% 70%, ${selectedMood.accent}30, transparent 50%)`,
              }}
            />
            <div className="relative z-10">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="kicker">
                    <Zap className="h-4 w-4" />
                    Active Mood
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-4xl">
                    {selectedMood.name}
                  </h2>
                  <p className="mt-1 font-space text-sm text-slate-300">{selectedMood.bpm} BPM target</p>
                </div>
                <div className="text-right">
                  <div
                    className="inline-block h-16 w-16 rounded-full"
                    style={{
                      background: `linear-gradient(135deg, ${selectedMood.color}, ${selectedMood.accent})`,
                      boxShadow: `0 0 50px ${selectedMood.color}55`,
                    }}
                  />
                </div>
              </div>

              <SpectrumBars color={selectedMood.color} className="mb-5" />
              <WaveformStrip color={selectedMood.accent} className="mb-5" />

              <div className="grid gap-3 sm:grid-cols-2">
                <MagneticButton type="button" onClick={fetchIdeas} disabled={generating}>
                  {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  Get AI Ideas
                </MagneticButton>
                <MagneticButton
                  variant="secondary"
                  type="button"
                  onClick={generateMoodMusic}
                  disabled={musicState === "generating"}
                >
                  {musicState === "generating" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <WandSparkles className="h-4 w-4" />
                  )}
                  Generate Music
                </MagneticButton>
              </div>

              {/* Audio player */}
              {musicState === "done" && audioUrl && (
                <div className="mt-4 rounded-lg border border-emerald-400/30 bg-emerald-400/10 p-4">
                  <p className="mb-2 font-space text-sm font-bold text-emerald-300">
                    ✨ {selectedMood.name} music generated!
                  </p>
                  <audio controls src={audioUrl} className="w-full" style={{ filter: "invert(1) hue-rotate(180deg)" }} />
                </div>
              )}
              {musicState === "generating" && (
                <div className="mt-4 rounded-lg border border-cyan-400/30 bg-cyan-400/10 p-4">
                  <div className="flex items-center gap-3">
                    <Loader2 className="h-5 w-5 animate-spin text-cyan-300" />
                    <p className="font-space text-sm font-bold text-cyan-200">
                      Generating {selectedMood.name} music with MusicGen...
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Panel>

          {/* AI Ideas */}
          <Panel className="p-5 sm:p-7">
            <div className="mb-5">
              <p className="kicker">
                <Sparkles className="h-4 w-4" />
                Gemini AI Suggestions
              </p>
              <h2 className="mt-3 font-space text-xl font-bold text-white">
                Music Ideas for {selectedMood.name}
              </h2>
            </div>

            {generating ? (
              <div className="flex h-60 items-center justify-center">
                <div className="text-center">
                  <Loader2 className="mx-auto h-10 w-10 animate-spin text-cyan-300" />
                  <p className="mt-3 font-space text-sm text-slate-400">Gemini is brainstorming...</p>
                </div>
              </div>
            ) : ideas ? (
              <div className="space-y-3">
                {ideas.split("\n").filter(Boolean).map((idea, index) => (
                  <motion.div
                    key={`${idea}-${index}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="rounded-lg border border-white/10 bg-white/[0.045] p-4"
                  >
                    <p className="text-sm leading-6 text-slate-200">{idea}</p>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex h-60 flex-col items-center justify-center gap-3 text-slate-400">
                <Music2 className="h-12 w-12" />
                <p className="text-center text-sm">
                  Select a mood and click &quot;Get AI Ideas&quot; for Gemini-powered music suggestions.
                </p>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </section>
  );
}
