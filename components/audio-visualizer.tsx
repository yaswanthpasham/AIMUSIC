"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type VisualizerProps = {
  bars?: number;
  active?: boolean;
  className?: string;
  color?: string;
};

export function SpectrumBars({
  bars = 42,
  active = true,
  className,
  color = "#22D3EE"
}: VisualizerProps) {
  return (
    <div className={cn("flex h-24 items-end gap-1 overflow-hidden", className)} aria-hidden>
      {Array.from({ length: bars }).map((_, index) => {
        const height = 28 + ((index * 17) % 58);
        return (
          <span
            key={index}
            className={cn("equalizer-bar block w-full min-w-1 rounded-t-full", !active && "opacity-40")}
            style={{
              height: `${height}%`,
              animationDelay: `${index * 0.045}s`,
              animationDuration: `${1.05 + (index % 7) * 0.09}s`,
              background: `linear-gradient(180deg, ${color}, rgba(236,72,153,0.82), rgba(245,158,11,0.72))`,
              boxShadow: `0 0 18px ${color}66`
            }}
          />
        );
      })}
    </div>
  );
}

export function CircularWaveform({
  bars = 72,
  active = true,
  className,
  color = "#22D3EE"
}: VisualizerProps) {
  return (
    <motion.div
      className={cn("relative aspect-square rounded-full", className)}
      animate={{ rotate: active ? 360 : 0 }}
      transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
      aria-hidden
    >
      {Array.from({ length: bars }).map((_, index) => {
        const angle = (360 / bars) * index;
        const height = 9 + ((index * 11) % 31);
        return (
          <span
            key={index}
            className="absolute left-1/2 top-1/2 w-1 origin-[50%_0] rounded-full"
            style={{
              height,
              transform: `rotate(${angle}deg) translateY(-46%)`,
              background: index % 5 === 0 ? "#F59E0B" : color,
              boxShadow: `0 0 16px ${color}80`,
              opacity: active ? 0.9 : 0.42
            }}
          />
        );
      })}
      <div className="absolute inset-[18%] rounded-full border border-cyan-200/22 bg-nexus-void/62 shadow-inner" />
    </motion.div>
  );
}

export function WaveformStrip({
  bars = 64,
  active = true,
  className,
  color = "#34D399"
}: VisualizerProps) {
  return (
    <div className={cn("flex h-10 items-center gap-0.5", className)} aria-hidden>
      {Array.from({ length: bars }).map((_, index) => {
        const height = 16 + ((index * 13) % 74);
        return (
          <span
            key={index}
            className={cn("block w-full rounded-full transition", active ? "opacity-90" : "opacity-30")}
            style={{
              height: `${height}%`,
              background: index % 6 === 0 ? "#F59E0B" : color,
              boxShadow: `0 0 12px ${color}66`
            }}
          />
        );
      })}
    </div>
  );
}
