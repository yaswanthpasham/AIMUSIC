"use client";

import { motion } from "framer-motion";
import {
  ClipboardCopy,
  Languages,
  Loader2,
  Mic2,
  RefreshCw,
  Sparkles,
  WandSparkles,
  Wand2,
  Globe,
  Check,
} from "lucide-react";
import { useState } from "react";
import { WaveformStrip } from "@/components/audio-visualizer";
import { MagneticButton } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { genres, moods } from "@/lib/data";

const languages = ["English", "Telugu", "Hindi", "Tamil"];

const seedLyrics = `[Verse 1]
Neon rain on a midnight wire
I hear your name in the static choir
Every heartbeat maps the sky
Every echo learns to fly

[Chorus]
We are signals in the blue
Composing worlds we never knew
If the stars begin to sing
Let the future wear our wings`;

export default function LyricsGeneratorPage() {
  const [idea, setIdea] = useState("A futuristic love song about two voices meeting inside an AI universe");
  const [genre, setGenre] = useState("Cinematic");
  const [language, setLanguage] = useState("English");
  const [mood, setMood] = useState("Romantic");
  const [lyrics, setLyrics] = useState(seedLyrics);
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState<string>("local");
  const [copied, setCopied] = useState(false);
  const [actionLabel, setActionLabel] = useState("");

  const callLyricsAPI = async (action: string, extraBody: Record<string, string> = {}) => {
    setLoading(true);
    setActionLabel(
      action === "generate"
        ? "Generating lyrics..."
        : action === "improve"
          ? "Improving lyrics..."
          : "Translating lyrics..."
    );
    try {
      const response = await fetch("/api/lyrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: idea,
          genre,
          language,
          mood,
          action,
          existingLyrics: action !== "generate" ? lyrics : undefined,
          ...extraBody,
        }),
      });
      const data = (await response.json()) as { lyrics?: string; provider?: string };
      setLyrics(data.lyrics ?? seedLyrics);
      setProvider(data.provider ?? "unknown");
    } catch {
      setLyrics(seedLyrics);
      setProvider("error");
    } finally {
      setLoading(false);
      setActionLabel("");
    }
  };

  const generateLyrics = () => callLyricsAPI("generate");
  const improveLyrics = () => callLyricsAPI("improve");
  const translateLyrics = (lang: string) => {
    setLanguage(lang);
    callLyricsAPI("translate", { language: lang });
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(lyrics);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = lyrics.split("\n");

  return (
    <section className="page-band">
      <div className="page-shell">
        <div className="mb-8 max-w-3xl">
          <p className="kicker">
            <Mic2 className="h-4 w-4" />
            AI Lyrics Engine — Powered by Gemini
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-white neon-text sm:text-6xl">
            Lyrics that glow in motion.
          </h1>
          <p className="mt-4 text-pretty text-slate-300">
            Real AI-powered songwriting using Google Gemini. Generate, improve, and translate lyrics in English, Telugu, Hindi, and Tamil.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[0.84fr_1.16fr]">
          <Panel className="p-5 sm:p-7">
            <div className="space-y-5">
              <label>
                <span className="mb-2 block font-space text-sm font-bold text-slate-200">Song Idea</span>
                <Textarea value={idea} onChange={(event) => setIdea(event.target.value)} />
              </label>
              <div className="grid gap-4 sm:grid-cols-3">
                <label>
                  <span className="mb-2 block font-space text-sm font-bold text-slate-200">Genre</span>
                  <Select value={genre} onChange={(event) => setGenre(event.target.value)}>
                    {genres.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </Select>
                </label>
                <label>
                  <span className="mb-2 block font-space text-sm font-bold text-slate-200">Language</span>
                  <Select value={language} onChange={(event) => setLanguage(event.target.value)}>
                    {languages.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </Select>
                </label>
                <label>
                  <span className="mb-2 block font-space text-sm font-bold text-slate-200">Mood</span>
                  <Select value={mood} onChange={(event) => setMood(event.target.value)}>
                    {moods.map((item) => (
                      <option key={item.name}>{item.name}</option>
                    ))}
                  </Select>
                </label>
              </div>

              <MagneticButton type="button" onClick={generateLyrics} className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <WandSparkles className="h-5 w-5" />}
                {actionLabel || "Generate Lyrics"}
              </MagneticButton>

              {/* AI Enhancement Actions */}
              <div className="space-y-2">
                <p className="font-space text-xs font-bold uppercase text-slate-400">AI Enhancement</p>
                <div className="grid gap-2">
                  <button
                    type="button"
                    onClick={improveLyrics}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.045] px-4 py-3 text-left font-space text-sm font-bold text-slate-300 transition hover:border-pink-200/36 hover:text-white disabled:opacity-50"
                  >
                    <Wand2 className="h-4 w-4 text-pink-300" />
                    Improve & Enhance Lyrics
                  </button>
                  <button
                    type="button"
                    onClick={() => callLyricsAPI("generate")}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.045] px-4 py-3 text-left font-space text-sm font-bold text-slate-300 transition hover:border-cyan-200/36 hover:text-white disabled:opacity-50"
                  >
                    <RefreshCw className="h-4 w-4 text-cyan-300" />
                    Regenerate Fresh Lyrics
                  </button>
                </div>
              </div>

              {/* Translation shortcuts */}
              <div className="space-y-2">
                <p className="font-space text-xs font-bold uppercase text-slate-400">
                  <Globe className="mb-0.5 mr-1 inline h-3 w-3" />
                  Translate To
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {languages.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => translateLyrics(lang)}
                      disabled={loading}
                      className={`rounded-lg border px-3 py-2 font-space text-sm font-bold transition ${
                        language === lang
                          ? "border-cyan-200/40 bg-cyan-300/12 text-cyan-100"
                          : "border-white/10 bg-white/[0.045] text-slate-400 hover:text-white"
                      } disabled:opacity-50`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Panel>

          <Panel className="relative overflow-hidden p-5 sm:p-7">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_18%,rgba(236,72,153,0.18),transparent_34%)]" />
            <div className="relative z-10">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="kicker">
                  <Languages className="h-4 w-4" />
                  {language} / {genre}
                </p>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-white/[0.055] px-3 py-1 font-space text-xs font-bold text-slate-300">
                    {mood} mode
                  </span>
                  {provider === "gemini" && (
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-space text-xs font-bold text-emerald-300">
                      <Sparkles className="mr-1 inline h-3 w-3" />
                      Gemini AI
                    </span>
                  )}
                </div>
              </div>

              <div className="min-h-[520px] rounded-lg border border-white/10 bg-nexus-void/54 p-4 sm:p-6">
                {loading ? (
                  <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
                    <Loader2 className="h-12 w-12 animate-spin text-cyan-300" />
                    <p className="font-space text-lg font-bold text-cyan-100">{actionLabel}</p>
                    <p className="text-sm text-slate-400">Gemini AI is crafting your lyrics...</p>
                  </div>
                ) : (
                  <div className="space-y-2 font-space text-base leading-8 text-slate-100 sm:text-lg">
                    {lines.map((line, index) => {
                      const isSection = line.startsWith("[");
                      return (
                        <motion.p
                          key={`${line}-${index}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.035 }}
                          className={
                            isSection
                              ? "pt-4 text-sm font-extrabold uppercase text-cyan-200"
                              : "rounded-md px-2 py-1 transition hover:bg-cyan-300/10 hover:text-white"
                          }
                        >
                          {line || " "}
                        </motion.p>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
                <WaveformStrip active={!loading} color="#EC4899" />
                <MagneticButton variant="ghost" type="button" onClick={copyToClipboard}>
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <ClipboardCopy className="h-4 w-4" />}
                  {copied ? "Copied!" : "Copy"}
                </MagneticButton>
                <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.055] px-3 py-2 font-space text-sm font-bold text-slate-200">
                  <Sparkles className="h-4 w-4 text-amber-200" />
                  {provider === "gemini" ? "Gemini AI" : "Local Fallback"}
                </div>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </section>
  );
}
