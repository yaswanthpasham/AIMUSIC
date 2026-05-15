"use client";

import Particles, { initParticlesEngine } from "@tsparticles/react";
import type { ISourceOptions } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import gsap from "gsap";
import Lenis from "lenis";
import { Menu, Music2, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { navItems } from "@/lib/data";
import { cn } from "@/lib/utils";
import { MagneticButton } from "./ui/button";

function CustomCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const smoothX = useSpring(x, { stiffness: 420, damping: 34 });
  const smoothY = useSpring(y, { stiffness: 420, damping: 34 });
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [x, y]);

  return (
    <motion.div
      className="cursor-shell pointer-events-none fixed left-0 top-0 z-[90] hidden h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-200/70 mix-blend-screen shadow-[0_0_28px_rgba(34,211,238,0.6)] md:block"
      style={{ x: smoothX, y: smoothY, scale: pressed ? 0.72 : 1 }}
    >
      <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_18px_rgba(255,255,255,0.9)]" />
      <span className="absolute -inset-3 rounded-full border border-pink-300/20 animate-ping" />
    </motion.div>
  );
}

function AmbientBackground() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => setReady(true));
  }, []);

  const options = useMemo<ISourceOptions>(
    () => ({
      fullScreen: { enable: false },
      fpsLimit: 48,
      detectRetina: true,
      particles: {
        number: { value: 84, density: { enable: true, area: 920 } },
        color: { value: ["#22D3EE", "#38BDF8", "#EC4899", "#34D399", "#F59E0B"] },
        links: {
          enable: true,
          color: "#38BDF8",
          opacity: 0.16,
          distance: 132,
          width: 1
        },
        move: {
          enable: true,
          speed: 0.34,
          direction: "none",
          random: false,
          straight: false,
          outModes: { default: "out" }
        },
        opacity: {
          value: { min: 0.18, max: 0.72 },
          animation: { enable: true, speed: 0.6, sync: false }
        },
        size: {
          value: { min: 0.6, max: 2.6 },
          animation: { enable: true, speed: 1.1, sync: false }
        }
      },
      interactivity: {
        events: {
          onHover: { enable: true, mode: "grab" },
          onClick: { enable: true, mode: "push" },
          resize: { enable: true }
        },
        modes: {
          grab: { distance: 170, links: { opacity: 0.42 } },
          push: { quantity: 3 }
        }
      }
    }),
    []
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 nexus-grid opacity-45" />
      <div className="absolute inset-0 noise-mask" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/70 to-transparent" />
      {ready ? <Particles id="nexus-particles" className="absolute inset-0" options={options} /> : null}
    </div>
  );
}

function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-nexus-void/72 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 w-[min(1220px,calc(100vw-24px))] items-center justify-between gap-3">
        <Link href="/" className="group inline-flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg border border-cyan-200/30 bg-cyan-300/12 text-cyan-100 shadow-glow">
            <Music2 className="h-5 w-5" />
          </span>
          <span>
            <span className="block font-display text-sm font-extrabold text-white">MUSICGPT AI</span>
            <span className="block font-space text-[0.66rem] font-bold uppercase text-cyan-100/70">
              Quantum Audio Nexus
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group inline-flex h-10 items-center gap-2 rounded-lg border px-3 font-space text-xs font-bold transition",
                  active
                    ? "border-cyan-200/36 bg-cyan-300/12 text-cyan-50 shadow-glow"
                    : "border-transparent text-slate-300/78 hover:border-white/12 hover:bg-white/[0.055] hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 transition group-hover:rotate-6" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <MagneticButton href="/dashboard" variant="ghost" className="min-h-10 px-3 py-2">
            <Sparkles className="h-4 w-4" />
            Open Studio
          </MagneticButton>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg border border-white/12 bg-white/[0.055] text-white lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/10 bg-nexus-deep/94 lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.045] px-3 py-3 font-space text-sm font-bold text-slate-100"
                  >
                    <Icon className="h-4 w-4 text-cyan-200" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.86 });
    let frame = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };

    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    gsap.to(".route-flare", {
      opacity: 0.48,
      scaleX: 1,
      duration: 0.45,
      ease: "power2.out",
      yoyo: true,
      repeat: 1
    });
  }, [pathname]);

  return (
    <>
      <AmbientBackground />
      <CustomCursor />
      <Header />
      <div className="route-flare pointer-events-none fixed left-0 top-16 z-40 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-cyan-200 via-pink-300 to-amber-300 opacity-0" />
      <AnimatePresence mode="wait">
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -12, filter: "blur(8px)" }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 min-h-screen pt-16"
        >
          {children}
        </motion.main>
      </AnimatePresence>
      <footer className="relative z-10 border-t border-white/10 bg-nexus-void/78 py-8">
        <div className="page-shell flex flex-col gap-4 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
          <div className="inline-flex items-center gap-2 font-space font-semibold text-slate-200">
            <Sparkles className="h-4 w-4 text-cyan-200" />
            MUSICGPT AI Quantum Audio Nexus
          </div>
          <p>Built with Next.js, Web Audio, Three.js, Framer Motion, GSAP, and free-tier AI hooks.</p>
        </div>
      </footer>
    </>
  );
}
