"use client";

import { motion } from "framer-motion";
import { ArrowRight, AudioLines, Disc3, Sparkles, WandSparkles } from "lucide-react";
import Image from "next/image";
import { SpectrumBars, WaveformStrip } from "@/components/audio-visualizer";
import { QuantumScene } from "@/components/quantum-scene";
import { MagneticButton } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { featureModules, libraryTracks } from "@/lib/data";

export default function HomePage() {
  return (
    <>
      <section className="relative isolate min-h-[calc(100svh-16px)] overflow-hidden">
        <div className="hero-mask absolute inset-0">
          <Image
            src="/assets/quantum-audio-core.png"
            alt="Futuristic AI audio core"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-58 saturate-125"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,8,22,0.16),rgba(5,8,22,0.72)_62%,#050816_100%)]" />
        </div>
        <QuantumScene className="pointer-events-none absolute inset-x-0 top-[9%] h-[54svh] opacity-95 md:top-[6%] md:h-[68svh]" />
        <div className="scan-overlay" />

        <div className="page-shell relative z-10 flex min-h-[calc(100svh-16px)] flex-col items-center justify-end pb-16 pt-28 text-center sm:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-5xl"
          >
            <p className="kicker mx-auto">
              <Sparkles className="h-4 w-4" />
              AI Music Operating System
            </p>
            <h1 className="mt-5 animate-glitch font-display text-5xl font-extrabold leading-tight text-white neon-text sm:text-7xl lg:text-8xl">
              MUSICGPT AI
            </h1>
            <p className="mt-4 font-space text-xl font-bold uppercase text-cyan-100 sm:text-3xl">
              Compose The Future
            </p>
            <p className="mx-auto mt-5 max-w-3xl text-balance text-base leading-8 text-slate-200/86 sm:text-lg">
              A cinematic command center for generative music, lyrics, album art, mood design, playback, and creative
              intelligence.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <MagneticButton href="/music-generator">
                <WandSparkles className="h-5 w-5" />
                Generate Music
              </MagneticButton>
              <MagneticButton href="/lyrics-generator" variant="secondary">
                <AudioLines className="h-5 w-5" />
                Create Lyrics
              </MagneticButton>
              <MagneticButton href="/assistant" variant="ghost">
                Start AI Experience
                <ArrowRight className="h-5 w-5" />
              </MagneticButton>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="page-band">
        <div className="page-shell">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {featureModules.map((module, index) => {
              const Icon = module.icon;
              return (
                <motion.div
                  key={module.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ delay: index * 0.08 }}
                  whileHover={{ y: -8, rotateX: 4, rotateY: -4 }}
                  className="preserve-3d"
                >
                  <Panel className="h-full p-5">
                    <div className="mb-5 grid h-12 w-12 place-items-center rounded-lg border border-cyan-200/22 bg-cyan-300/10 text-cyan-100 shadow-glow">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h2 className="font-space text-xl font-bold text-white">{module.title}</h2>
                    <p className="mt-3 text-sm leading-6 text-slate-300">{module.copy}</p>
                  </Panel>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="page-band pt-0">
        <div className="page-shell grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
          <Panel className="p-5 sm:p-7">
            <div className="flex flex-col gap-6">
              <div>
                <p className="kicker">
                  <Disc3 className="h-4 w-4" />
                  Live Nexus Stream
                </p>
                <h2 className="mt-4 font-display text-3xl font-extrabold text-white sm:text-5xl">
                  Songs become systems.
                </h2>
              </div>
              <SpectrumBars className="h-40" color="#22D3EE" />
              <WaveformStrip bars={90} color="#34D399" />
            </div>
          </Panel>

          <div className="grid gap-3">
            {libraryTracks.slice(0, 4).map((track, index) => (
              <motion.div
                key={track.title}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
              >
                <Panel className="p-4">
                  <div className="flex items-center gap-4">
                    <div
                      className="grid h-12 w-12 place-items-center rounded-lg border border-white/12"
                      style={{
                        background: `linear-gradient(135deg, ${track.color}33, rgba(255,255,255,0.04))`,
                        boxShadow: `0 0 28px ${track.color}33`
                      }}
                    >
                      <AudioLines className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-space font-bold text-white">{track.title}</h3>
                      <p className="text-sm text-slate-400">
                        {track.genre} / {track.mood} / {track.duration}
                      </p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-cyan-200" />
                  </div>
                </Panel>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
