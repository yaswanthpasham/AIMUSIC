"use client";

import { motion } from "framer-motion";
import { Pause, Play, Repeat2, Shuffle, SkipBack, SkipForward, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CircularWaveform, SpectrumBars, WaveformStrip } from "./audio-visualizer";
import { MagneticButton } from "./ui/button";
import { Panel } from "./ui/panel";

export function OrbitalPlayer() {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.28);
  const audioRef = useRef<{
    context: AudioContext;
    oscillator: OscillatorNode;
    filter: BiquadFilterNode;
    gain: GainNode;
  } | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.gain.gain.value = playing ? volume : 0;
    }
  }, [playing, volume]);

  const togglePlayback = async () => {
    if (!audioRef.current) {
      const context = new AudioContext();
      const oscillator = context.createOscillator();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();

      oscillator.type = "sawtooth";
      oscillator.frequency.value = 110;
      filter.type = "lowpass";
      filter.frequency.value = 680;
      filter.Q.value = 9;
      gain.gain.value = 0;

      oscillator.connect(filter);
      filter.connect(gain);
      gain.connect(context.destination);
      oscillator.start();

      audioRef.current = { context, oscillator, filter, gain };

      const lfo = context.createOscillator();
      const lfoGain = context.createGain();
      lfo.frequency.value = 0.13;
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
    }

    if (audioRef.current.context.state === "suspended") {
      await audioRef.current.context.resume();
    }

    setPlaying((value) => !value);
  };

  return (
    <Panel className="p-5 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_0.92fr] lg:items-center">
        <div className="relative mx-auto grid aspect-square w-full max-w-[500px] place-items-center">
          <motion.div
            className="absolute inset-0 rounded-full border border-cyan-200/24"
            animate={{ rotate: playing ? 360 : 0 }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute inset-[8%] rounded-full border border-pink-200/22"
            animate={{ rotate: playing ? -360 : 0 }}
            transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
          />
          <CircularWaveform
            active={playing}
            className="absolute inset-[4%]"
            color={playing ? "#22D3EE" : "#64748B"}
          />
          <motion.div
            className="relative grid aspect-square w-[58%] place-items-center rounded-full border border-white/16 bg-[radial-gradient(circle_at_45%_35%,rgba(255,255,255,0.22),rgba(34,211,238,0.16)_28%,rgba(5,8,22,0.94)_68%)] shadow-[0_0_80px_rgba(34,211,238,0.32)]"
            animate={{ rotate: playing ? 360 : 0, scale: playing ? [1, 1.035, 1] : 1 }}
            transition={{
              rotate: { duration: 9, repeat: Infinity, ease: "linear" },
              scale: { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
            }}
          >
            <div className="h-[26%] w-[26%] rounded-full border border-cyan-200/30 bg-nexus-void shadow-inner" />
          </motion.div>
        </div>

        <div className="space-y-6">
          <div>
            <p className="kicker">Orbital Music System</p>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-white sm:text-5xl">
              Neural Rain Sonata
            </h2>
            <p className="mt-3 max-w-xl text-pretty text-slate-300">
              A living synth preview generated locally with the Web Audio API, wrapped in reactive orbital visuals.
            </p>
          </div>

          <SpectrumBars active={playing} color="#34D399" />
          <WaveformStrip active={playing} color="#22D3EE" />

          <div className="flex flex-wrap items-center gap-3">
            <button className="grid h-11 w-11 place-items-center rounded-lg border border-white/12 bg-white/[0.055] text-slate-200">
              <Shuffle className="h-5 w-5" />
            </button>
            <button className="grid h-11 w-11 place-items-center rounded-lg border border-white/12 bg-white/[0.055] text-slate-200">
              <SkipBack className="h-5 w-5" />
            </button>
            <MagneticButton type="button" onClick={togglePlayback} className="min-w-36">
              {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              {playing ? "Suspend" : "Ignite"}
            </MagneticButton>
            <button className="grid h-11 w-11 place-items-center rounded-lg border border-white/12 bg-white/[0.055] text-slate-200">
              <SkipForward className="h-5 w-5" />
            </button>
            <button className="grid h-11 w-11 place-items-center rounded-lg border border-white/12 bg-white/[0.055] text-slate-200">
              <Repeat2 className="h-5 w-5" />
            </button>
          </div>

          <label className="flex items-center gap-3 text-sm font-semibold text-slate-300">
            <Volume2 className="h-4 w-4 text-cyan-200" />
            <input
              type="range"
              min="0"
              max="0.8"
              step="0.01"
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              className="range-nexus w-full"
            />
          </label>
        </div>
      </div>
    </Panel>
  );
}
