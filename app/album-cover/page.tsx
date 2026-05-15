"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  Download,
  ImagePlus,
  Loader2,
  Palette,
  RefreshCw,
  ScanSearch,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { MagneticButton } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { coverStyles, moods } from "@/lib/data";

type GenerationState = "idle" | "generating" | "completed" | "error" | "model_loading";

export default function AlbumCoverPage() {
  const [style, setStyle] = useState("Cyberpunk");
  const [mood, setMood] = useState("Dark");
  const [title, setTitle] = useState("COMPOSE THE FUTURE");
  const [prompt, setPrompt] = useState("A luminous AI music core floating above a futuristic city at midnight");
  const [state, setState] = useState<GenerationState>("idle");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [errorText, setErrorText] = useState("");
  const [gallery, setGallery] = useState<Array<{ title: string; imageUrl: string; style: string }>>([]);

  const render = async () => {
    setState("generating");
    setErrorText("");

    try {
      const response = await fetch("/api/album-cover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style, mood, title }),
      });

      const data = (await response.json()) as {
        status: string;
        imageDataUrl?: string;
        error?: string;
      };

      if (data.status === "model_loading") {
        setState("model_loading");
        setErrorText(data.error ?? "Model is loading");
        return;
      }

      if (data.status === "error" || !data.imageDataUrl) {
        setState("error");
        setErrorText(data.error ?? "Failed to generate image");
        return;
      }

      setGeneratedImage(data.imageDataUrl);
      setState("completed");

      // Add to gallery
      setGallery((prev) => [
        { title, imageUrl: data.imageDataUrl!, style },
        ...prev.slice(0, 7),
      ]);
    } catch (err) {
      setState("error");
      setErrorText(err instanceof Error ? err.message : "Network error");
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    const a = document.createElement("a");
    a.href = generatedImage;
    a.download = `musicgpt_cover_${style.toLowerCase().replace(/\s/g, "_")}_${Date.now()}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <section className="page-band">
      <div className="page-shell">
        <div className="mb-8 max-w-3xl">
          <p className="kicker">
            <Palette className="h-4 w-4" />
            AI Cover Art — Powered by Stable Diffusion XL
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-white neon-text sm:text-6xl">
            Album art from your imagination.
          </h1>
          <p className="mt-4 text-pretty text-slate-300">
            Real AI image generation using Stable Diffusion XL. Describe your vision and watch it render.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[0.88fr_1.12fr]">
          <Panel className="p-5 sm:p-7">
            <div className="space-y-5">
              <label>
                <span className="mb-2 block font-space text-sm font-bold text-slate-200">Cover Title</span>
                <Input value={title} onChange={(event) => setTitle(event.target.value)} />
              </label>
              <label>
                <span className="mb-2 block font-space text-sm font-bold text-slate-200">Image Prompt</span>
                <Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-2 block font-space text-sm font-bold text-slate-200">Style</span>
                  <Select value={style} onChange={(event) => setStyle(event.target.value)}>
                    {coverStyles.map((item) => (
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
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {coverStyles.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setStyle(item)}
                    className={`rounded-lg border px-3 py-3 text-left font-space text-sm font-bold transition ${
                      style === item
                        ? "border-cyan-200/50 bg-cyan-300/12 text-white shadow-glow"
                        : "border-white/10 bg-white/[0.045] text-slate-300 hover:border-white/25"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <MagneticButton
                type="button"
                onClick={render}
                className="w-full"
                disabled={state === "generating"}
              >
                {state === "generating" ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <ImagePlus className="h-5 w-5" />
                )}
                {state === "generating" ? "Rendering with Stable Diffusion..." : "Generate Album Cover"}
              </MagneticButton>
            </div>
          </Panel>

          <Panel className="overflow-hidden p-5 sm:p-7">
            <div className="grid gap-5 lg:grid-cols-[0.9fr_1fr]">
              <motion.div
                className="relative aspect-square overflow-hidden rounded-lg border border-white/14 bg-nexus-void shadow-[0_0_70px_rgba(34,211,238,0.18)]"
                animate={{
                  rotateY: state === "generating" ? [0, 8, -8, 0] : 0,
                  scale: state === "generating" ? [1, 1.02, 1] : 1,
                }}
                transition={{ duration: 1.2, ease: "easeInOut", repeat: state === "generating" ? Infinity : 0 }}
              >
                {state === "generating" ? (
                  <div className="flex h-full flex-col items-center justify-center gap-4 bg-nexus-void">
                    <Loader2 className="h-16 w-16 animate-spin text-cyan-300" />
                    <p className="font-space text-sm font-bold text-cyan-100">AI is painting...</p>
                    <p className="text-xs text-slate-400">Stable Diffusion XL is generating</p>
                  </div>
                ) : state === "error" || state === "model_loading" ? (
                  <div className="flex h-full flex-col items-center justify-center gap-4 bg-nexus-void p-6">
                    <AlertTriangle className="h-12 w-12 text-amber-400" />
                    <p className="text-center font-space text-sm font-bold text-amber-200">
                      {state === "model_loading" ? "Model warming up. Try again in ~30s." : errorText}
                    </p>
                    <MagneticButton variant="ghost" type="button" onClick={render}>
                      <RefreshCw className="h-4 w-4" />
                      Retry
                    </MagneticButton>
                  </div>
                ) : generatedImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={generatedImage}
                      alt="AI generated album cover"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(5,8,22,0.86)_100%)]" />
                    <div className="absolute inset-x-5 bottom-5">
                      <p className="font-display text-2xl font-extrabold text-white neon-text">{title}</p>
                      <p className="mt-1 font-space text-sm font-bold uppercase text-cyan-100">
                        {style} / {mood}
                      </p>
                    </div>
                    <div className="scan-overlay" />
                  </>
                ) : (
                  <>
                    <Image
                      src="/assets/quantum-audio-core.png"
                      alt="Default album cover"
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover saturate-150"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(5,8,22,0.86)_100%)]" />
                    <div className="absolute inset-x-5 bottom-5">
                      <p className="font-display text-2xl font-extrabold text-white neon-text">{title}</p>
                      <p className="mt-1 font-space text-sm font-bold uppercase text-cyan-100">
                        {style} / {mood}
                      </p>
                    </div>
                    <div className="scan-overlay" />
                  </>
                )}
              </motion.div>

              <div className="space-y-4">
                <div className="rounded-lg border border-white/10 bg-white/[0.045] p-4">
                  <div className="mb-3 flex items-center gap-2 font-space text-sm font-bold text-cyan-100">
                    <ScanSearch className="h-4 w-4" />
                    Prompt Matrix
                  </div>
                  <p className="text-sm leading-6 text-slate-300">{prompt}</p>
                </div>

                {/* Action buttons */}
                {state === "completed" && generatedImage && (
                  <div className="flex gap-2">
                    <MagneticButton variant="ghost" type="button" onClick={downloadImage} className="flex-1">
                      <Download className="h-4 w-4" />
                      Download
                    </MagneticButton>
                    <MagneticButton variant="ghost" type="button" onClick={render} className="flex-1">
                      <RefreshCw className="h-4 w-4" />
                      Regenerate
                    </MagneticButton>
                  </div>
                )}

                {/* Dynamic Gallery */}
                {gallery.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {gallery.slice(0, 4).map((item, index) => (
                      <motion.div
                        key={`${item.title}-${index}`}
                        whileHover={{ y: -6, scale: 1.02 }}
                        className="relative aspect-square overflow-hidden rounded-lg border border-white/10 bg-white/[0.045]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.imageUrl}
                          alt={`${item.title} cover`}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-x-3 bottom-3">
                          <p className="truncate font-space text-sm font-bold text-white">{item.title}</p>
                          <p className="text-xs text-slate-300">{item.style}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { title: "Aurora Bassline", style: "Synthwave", hue: "#22D3EE" },
                      { title: "Chrome Devotion", style: "Neon Noir", hue: "#EC4899" },
                      { title: "Velvet Satellite", style: "Space", hue: "#F59E0B" },
                      { title: "Neural Sakura", style: "Anime", hue: "#34D399" },
                    ].map((item) => (
                      <motion.div
                        key={item.title}
                        whileHover={{ y: -6, scale: 1.02 }}
                        className="relative aspect-square overflow-hidden rounded-lg border border-white/10 bg-white/[0.045]"
                      >
                        <Image
                          src="/assets/quantum-audio-core.png"
                          alt={`${item.title} album cover`}
                          fill
                          sizes="240px"
                          className="object-cover opacity-80"
                        />
                        <div
                          className="absolute inset-0 mix-blend-screen"
                          style={{ background: `linear-gradient(135deg, ${item.hue}55, transparent 56%)` }}
                        />
                        <div className="absolute inset-x-3 bottom-3">
                          <p className="truncate font-space text-sm font-bold text-white">{item.title}</p>
                          <p className="text-xs text-slate-300">{item.style}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.055] px-3 py-2 font-space text-sm font-bold text-slate-200">
                  <Sparkles className="h-4 w-4 text-amber-200" />
                  {state === "completed" ? "Stable Diffusion XL" : "Ready to generate"}
                </div>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </section>
  );
}
