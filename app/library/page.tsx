"use client";

import { motion } from "framer-motion";
import { Heart, Library, Loader2, Music2, Sparkles, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { WaveformStrip } from "@/components/audio-visualizer";
import { MagneticButton } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { libraryTracks } from "@/lib/data";

type HistoryItem = {
  id: string;
  type: string;
  title: string;
  payload?: Record<string, unknown>;
  createdAt: string;
};

export default function LibraryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/studio-history");
      const data = (await response.json()) as { items: HistoryItem[] };
      setHistory(data.items ?? []);
    } catch {
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const filteredHistory = filter === "all" ? history : history.filter((item) => item.type === filter);

  const typeColors: Record<string, string> = {
    "generated-music": "#22D3EE",
    lyrics: "#EC4899",
    "generated-image": "#F59E0B",
    "session-history": "#34D399",
    prompt: "#A855F7",
  };

  return (
    <section className="page-band">
      <div className="page-shell">
        <div className="mb-8 max-w-3xl">
          <p className="kicker">
            <Library className="h-4 w-4" />
            Creative Library
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-white neon-text sm:text-6xl">
            Your creative archive.
          </h1>
          <p className="mt-4 text-pretty text-slate-300">
            All your AI-generated music, lyrics, album covers, and session history stored in MongoDB Atlas.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-5 flex flex-wrap gap-2">
          {["all", "generated-music", "lyrics", "generated-image", "session-history"].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilter(type)}
              className={`rounded-lg border px-4 py-2 font-space text-sm font-bold transition ${
                filter === type
                  ? "border-cyan-200/40 bg-cyan-300/12 text-white shadow-glow"
                  : "border-white/10 bg-white/[0.045] text-slate-400 hover:text-white"
              }`}
            >
              {type === "all" ? "All" : type.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
            </button>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          {/* History Feed */}
          <Panel className="p-5 sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="font-space text-xl font-bold text-white">Studio History</h2>
              <MagneticButton variant="ghost" type="button" onClick={fetchHistory} disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Refresh
              </MagneticButton>
            </div>

            {loading ? (
              <div className="flex h-60 items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-cyan-300" />
              </div>
            ) : filteredHistory.length > 0 ? (
              <div className="space-y-3">
                {filteredHistory.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="rounded-lg border border-white/10 bg-white/[0.045] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="grid h-8 w-8 place-items-center rounded-lg"
                          style={{
                            backgroundColor: `${typeColors[item.type] ?? "#94A3B8"}18`,
                            border: `1px solid ${typeColors[item.type] ?? "#94A3B8"}44`,
                          }}
                        >
                          <Music2 className="h-4 w-4" style={{ color: typeColors[item.type] ?? "#94A3B8" }} />
                        </div>
                        <div>
                          <p className="font-space font-bold text-white">{item.title}</p>
                          <div className="flex items-center gap-2">
                            <span
                              className="rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase"
                              style={{
                                borderColor: `${typeColors[item.type] ?? "#94A3B8"}44`,
                                color: typeColors[item.type] ?? "#94A3B8",
                              }}
                            >
                              {item.type}
                            </span>
                            <span className="text-xs text-slate-500">
                              {new Date(item.createdAt).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex h-60 flex-col items-center justify-center gap-3 text-slate-400">
                <Library className="h-12 w-12" />
                <p className="font-space font-bold">No items found</p>
                <p className="text-sm">Start generating music, lyrics, or covers to fill your library!</p>
              </div>
            )}
          </Panel>

          {/* Sample Tracks */}
          <Panel className="p-5 sm:p-7">
            <h2 className="mb-5 font-space text-xl font-bold text-white">Sample Collection</h2>
            <div className="space-y-3">
              {libraryTracks.map((track, index) => (
                <motion.div
                  key={track.title}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.06 }}
                  whileHover={{ x: 4 }}
                  className="rounded-lg border border-white/10 bg-white/[0.045] p-4"
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="grid h-10 w-10 place-items-center rounded-lg"
                        style={{
                          backgroundColor: `${track.color}22`,
                          border: `1px solid ${track.color}44`,
                        }}
                      >
                        <Music2 className="h-5 w-5" style={{ color: track.color }} />
                      </div>
                      <div>
                        <p className="font-space font-bold text-white">{track.title}</p>
                        <p className="text-xs text-slate-400">
                          {track.genre} / {track.mood} / {track.duration}
                        </p>
                      </div>
                    </div>
                    <Heart className="h-4 w-4 text-slate-500 transition hover:text-pink-400" />
                  </div>
                  <WaveformStrip bars={50} color={track.color} />
                </motion.div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </section>
  );
}
