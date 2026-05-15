import { Code2, Database, Globe2, Music2, Rocket, ShieldCheck, Sparkles } from "lucide-react";
import Image from "next/image";
import { Panel } from "@/components/ui/panel";

const stack = [
  { icon: Code2, title: "Frontend", copy: "Next.js, React, Tailwind CSS, Framer Motion, GSAP, Lenis, Three.js." },
  { icon: Music2, title: "Audio", copy: "Web Audio API visualizers, orbital playback, waveform motion, FFmpeg-ready backend path." },
  { icon: Database, title: "Data", copy: "MongoDB Atlas is optional storage for generated music, prompts, lyrics, images, and studio history." },
  { icon: Globe2, title: "AI", copy: "Gemini, HuggingFace, MusicGen, Stable Diffusion, Coqui, and Bark integration points." },
  { icon: ShieldCheck, title: "Hosting", copy: "Vercel-ready frontend and Render-compatible API expansion." },
  { icon: Rocket, title: "Experience", copy: "Cinematic transitions, holographic panels, particles, micro interactions, and responsive layouts." }
];

export default function AboutPage() {
  return (
    <section className="page-band">
      <div className="page-shell">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="kicker">
              <Sparkles className="h-4 w-4" />
              About MUSICGPT AI
            </p>
            <h1 className="mt-4 font-display text-4xl font-extrabold text-white neon-text sm:text-6xl">
              A music universe disguised as software.
            </h1>
            <p className="mt-5 text-pretty text-lg leading-8 text-slate-300">
              Quantum Audio Nexus is shaped as a futuristic creative operating system: generation, writing, cover art,
              playback, library, mood design, assistant intelligence, open studio telemetry, and system settings in one premium
              interface.
            </p>
          </div>
          <Panel className="overflow-hidden p-3">
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-white/10">
              <Image
                src="/assets/quantum-audio-core.png"
                alt="Quantum audio core concept art"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover saturate-150"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgba(5,8,22,0.68))]" />
            </div>
          </Panel>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stack.map((item) => {
            const Icon = item.icon;
            return (
              <Panel key={item.title} className="p-5">
                <div className="mb-4 grid h-11 w-11 place-items-center rounded-lg border border-cyan-200/24 bg-cyan-300/10">
                  <Icon className="h-5 w-5 text-cyan-100" />
                </div>
                <h2 className="font-space text-xl font-bold text-white">{item.title}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">{item.copy}</p>
              </Panel>
            );
          })}
        </div>
      </div>
    </section>
  );
}
