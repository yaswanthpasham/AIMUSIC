"use client";

import { motion } from "framer-motion";
import {
  Activity,
  CheckCircle2,
  Database,
  Gauge,
  History,
  Image as ImageIcon,
  Loader2,
  Mic2,
  Music2,
  RefreshCw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { SpectrumBars, WaveformStrip } from "@/components/audio-visualizer";
import { MagneticButton } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

type DashboardData = {
  stats: { songs: number; lyrics: number; images: number; sessions: number };
  recentHistory: Array<{ id: string; type: string; title: string; createdAt: string }>;
  recentSongs: Array<{ id: string; prompt: string; genre: string; mood: string; createdAt: string }>;
  provider: string;
};

type ValidationResult = {
  overall: string;
  services: {
    gemini: { status: string; model?: string; error?: string };
    huggingface: { status: string; username?: string; error?: string };
    mongodb: { status: string; database?: string; collections?: string[]; error?: string };
  };
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingValidation, setLoadingValidation] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoadingData(true);
    try {
      const response = await fetch("/api/dashboard");
      const result = (await response.json()) as DashboardData;
      setData(result);
    } catch {
      setData(null);
    } finally {
      setLoadingData(false);
    }
  }, []);

  const validateAPIs = async () => {
    setLoadingValidation(true);
    try {
      const response = await fetch("/api/validate");
      const result = (await response.json()) as ValidationResult;
      setValidation(result);
    } catch {
      setValidation(null);
    } finally {
      setLoadingValidation(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const stats = [
    {
      label: "Songs Generated",
      value: data?.stats.songs ?? 0,
      icon: Music2,
      color: "#22D3EE",
    },
    {
      label: "Lyric Drafts",
      value: data?.stats.lyrics ?? 0,
      icon: Mic2,
      color: "#EC4899",
    },
    {
      label: "Cover Renders",
      value: data?.stats.images ?? 0,
      icon: ImageIcon,
      color: "#F59E0B",
    },
    {
      label: "AI Sessions",
      value: data?.stats.sessions ?? 0,
      icon: Sparkles,
      color: "#34D399",
    },
  ];

  return (
    <section className="page-band">
      <div className="page-shell">
        <div className="mb-8 max-w-3xl">
          <p className="kicker">
            <Gauge className="h-4 w-4" />
            AI Studio Dashboard
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-white neon-text sm:text-6xl">
            Production command center.
          </h1>
          <p className="mt-4 text-pretty text-slate-300">
            Real-time analytics from MongoDB Atlas. Monitor your AI-generated music, lyrics, covers, and sessions.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
              >
                <Panel className="p-5">
                  <div className="flex items-center gap-3">
                    <div
                      className="grid h-10 w-10 place-items-center rounded-lg border border-white/12"
                      style={{ backgroundColor: `${stat.color}18` }}
                    >
                      <Icon className="h-5 w-5" style={{ color: stat.color }} />
                    </div>
                    <p className="text-sm font-bold text-slate-400">{stat.label}</p>
                  </div>
                  <div className="mt-3 flex items-end justify-between gap-3">
                    <span className="font-display text-4xl font-extrabold text-white">
                      {loadingData ? <Loader2 className="h-8 w-8 animate-spin text-slate-500" /> : stat.value}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.055] px-3 py-1 text-xs font-bold" style={{ color: stat.color }}>
                      Live
                    </span>
                  </div>
                </Panel>
              </motion.div>
            );
          })}
        </div>

        {/* API Validation Section */}
        <Panel className="mt-5 p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="kicker">
                <Activity className="h-4 w-4" />
                API Health Monitor
              </p>
              <h2 className="mt-3 font-space text-xl font-bold text-white">Service Status</h2>
            </div>
            <MagneticButton
              variant="ghost"
              type="button"
              onClick={validateAPIs}
              disabled={loadingValidation}
            >
              {loadingValidation ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              Validate APIs
            </MagneticButton>
          </div>

          {validation ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { name: "Gemini AI", service: validation.services.gemini, detail: validation.services.gemini.model },
                { name: "HuggingFace", service: validation.services.huggingface, detail: validation.services.huggingface.username },
                { name: "MongoDB Atlas", service: validation.services.mongodb, detail: validation.services.mongodb.database },
              ].map((item) => (
                <div
                  key={item.name}
                  className={`rounded-lg border p-4 ${
                    item.service.status === "connected"
                      ? "border-emerald-400/30 bg-emerald-400/10"
                      : "border-red-400/30 bg-red-400/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-space font-bold text-white">{item.name}</h3>
                    {item.service.status === "connected" ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-400" />
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-300">
                    {item.service.status === "connected" ? `Connected${item.detail ? ` — ${item.detail}` : ""}` : item.service.error ?? "Failed"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">Click &quot;Validate APIs&quot; to check all service connections.</p>
          )}
        </Panel>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Recent History */}
          <Panel className="p-5 sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="kicker">
                  <History className="h-4 w-4" />
                  Recent Activity
                </p>
                <h2 className="mt-3 font-space text-xl font-bold text-white">Studio History</h2>
              </div>
              <MagneticButton variant="ghost" type="button" onClick={fetchDashboard}>
                <RefreshCw className="h-4 w-4" />
              </MagneticButton>
            </div>

            {loadingData ? (
              <div className="flex h-40 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
              </div>
            ) : data?.recentHistory && data.recentHistory.length > 0 ? (
              <div className="space-y-2">
                {data.recentHistory.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.04 }}
                    className="rounded-lg border border-white/10 bg-white/[0.045] p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate font-space font-bold text-white">{item.title}</span>
                      <span className="whitespace-nowrap text-xs text-slate-500">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <span className="mt-1 inline-block rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase text-slate-400">
                      {item.type}
                    </span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex h-40 flex-col items-center justify-center gap-2 text-slate-400">
                <Database className="h-8 w-8" />
                <p className="text-sm">No history yet. Start generating!</p>
              </div>
            )}
          </Panel>

          {/* Recent Songs */}
          <Panel className="p-5 sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-lg border border-cyan-200/24 bg-cyan-300/10">
                <Music2 className="h-6 w-6 text-cyan-100" />
              </div>
              <div>
                <h2 className="font-space text-xl font-bold text-white">Recent Songs</h2>
                <p className="text-sm text-slate-400">
                  {data?.provider === "mongodb-atlas" ? "Live from MongoDB Atlas" : "Local data"}
                </p>
              </div>
            </div>
            <SpectrumBars color="#F59E0B" />
            <div className="mt-5 space-y-3">
              {data?.recentSongs && data.recentSongs.length > 0 ? (
                data.recentSongs.slice(0, 5).map((song) => (
                  <div key={song.id} className="rounded-lg border border-white/10 bg-white/[0.045] p-3">
                    <div className="mb-1 flex items-center justify-between gap-3">
                      <span className="truncate font-space font-bold text-white">
                        {song.prompt?.substring(0, 40)}...
                      </span>
                      <span className="text-xs text-slate-500">{song.genre}</span>
                    </div>
                    <WaveformStrip
                      bars={40}
                      color={
                        song.mood === "Calm"
                          ? "#22D3EE"
                          : song.mood === "Energetic"
                            ? "#EC4899"
                            : "#34D399"
                      }
                    />
                  </div>
                ))
              ) : (
                <div className="flex h-32 flex-col items-center justify-center gap-2 text-slate-400">
                  <Music2 className="h-8 w-8" />
                  <p className="text-sm">No songs generated yet</p>
                </div>
              )}
            </div>
          </Panel>
        </div>
      </div>
    </section>
  );
}
