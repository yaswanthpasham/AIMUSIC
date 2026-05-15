"use client";

import { motion } from "framer-motion";
import { Bot, BrainCircuit, Loader2, Send, Sparkles, Trash2, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SpectrumBars } from "@/components/audio-visualizer";
import { MagneticButton } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { assistantIdeas } from "@/lib/data";

type Message = {
  role: "user" | "assistant";
  content: string;
  provider?: string;
  timestamp?: string;
};

export default function AssistantPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "🎵 **Signal locked.** I'm MUSICGPT AI, your expert music production companion.\n\nI can help with:\n- **Chord progressions** and harmonic analysis\n- **Melody creation** and hook writing\n- **Lyrics** improvement and songwriting\n- **Production** tips and mixing advice\n- **Arrangement** and song structure\n- **Genre exploration** and creative direction\n\nWhat would you like to create today?",
      provider: "system",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const ask = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages((current) => [...current, userMessage]);
    const currentInput = input;
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: currentInput }),
      });
      const data = (await response.json()) as { reply?: string; provider?: string };
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.reply ?? "I couldn't process that. Try rephrasing your question.",
          provider: data.provider,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: "⚠️ Connection issue. The AI is temporarily unavailable. Please try again.",
          provider: "error",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "🔄 Chat cleared. Ready for a new conversation. What would you like to explore?",
        provider: "system",
      },
    ]);
  };

  // Render markdown-like text (basic bold support)
  const renderContent = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <section className="page-band">
      <div className="page-shell">
        <div className="mb-8 max-w-3xl">
          <p className="kicker">
            <Bot className="h-4 w-4" />
            AI Music Assistant — Powered by Gemini
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-white neon-text sm:text-6xl">
            Your AI music companion.
          </h1>
          <p className="mt-4 text-pretty text-slate-300">
            Real AI-powered music production assistant using Google Gemini. Get expert advice on chords, melodies, production, and songwriting.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[0.78fr_1.22fr]">
          <Panel className="overflow-hidden p-5 sm:p-7">
            <div className="relative grid aspect-square place-items-center">
              {Array.from({ length: 9 }).map((_, index) => (
                <motion.span
                  key={index}
                  className="absolute h-2 w-2 rounded-full bg-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.72)]"
                  style={{
                    left: `${18 + ((index * 31) % 64)}%`,
                    top: `${14 + ((index * 47) % 70)}%`,
                  }}
                  animate={{ scale: [1, 1.8, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.8 + index * 0.14, repeat: Infinity, ease: "easeInOut" }}
                />
              ))}
              <motion.div
                className="grid aspect-square w-[58%] place-items-center rounded-full border border-cyan-200/24 bg-[radial-gradient(circle_at_40%_30%,rgba(255,255,255,0.2),rgba(34,211,238,0.15)_30%,rgba(5,8,22,0.92)_70%)] shadow-[0_0_90px_rgba(34,211,238,0.28)]"
                animate={{ rotate: 360, scale: loading ? [1, 1.06, 1] : 1 }}
                transition={{
                  rotate: { duration: 24, repeat: Infinity, ease: "linear" },
                  scale: { duration: 1.1, repeat: loading ? Infinity : 0 },
                }}
              >
                <BrainCircuit className="h-20 w-20 text-cyan-100" />
              </motion.div>
            </div>
            <SpectrumBars active={loading} color="#A855F7" />

            {/* Quick stats */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-white/10 bg-white/[0.045] p-3 text-center">
                <p className="font-display text-2xl font-bold text-white">{messages.filter((m) => m.role === "user").length}</p>
                <p className="text-xs text-slate-400">Questions</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.045] p-3 text-center">
                <p className="font-display text-2xl font-bold text-white">{messages.filter((m) => m.role === "assistant").length}</p>
                <p className="text-xs text-slate-400">Responses</p>
              </div>
            </div>
          </Panel>

          <Panel className="p-5 sm:p-7">
            <div className="flex min-h-[640px] flex-col gap-5">
              <div className="flex items-center justify-between gap-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  {assistantIdeas.slice(0, 4).map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      onClick={() => setInput(idea)}
                      className="rounded-lg border border-white/10 bg-white/[0.045] px-4 py-3 text-left text-sm text-slate-300 transition hover:border-cyan-200/36 hover:text-white"
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto rounded-lg border border-white/10 bg-nexus-void/52 p-3 sm:p-4" style={{ maxHeight: "500px" }}>
                {messages.map((message, index) => (
                  <motion.div
                    key={`${message.role}-${index}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-lg border p-4 ${
                      message.role === "assistant"
                        ? "border-cyan-200/22 bg-cyan-300/[0.08]"
                        : "border-pink-200/18 bg-pink-300/[0.08]"
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-space text-xs font-extrabold uppercase text-slate-300">
                        {message.role === "assistant" ? (
                          <Sparkles className="h-4 w-4 text-cyan-200" />
                        ) : (
                          <Send className="h-4 w-4 text-pink-200" />
                        )}
                        {message.role === "assistant" ? "MUSICGPT AI" : "You"}
                      </div>
                      {message.provider && message.provider !== "system" && message.provider !== "error" && (
                        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          {message.provider}
                        </span>
                      )}
                    </div>
                    <div className="whitespace-pre-line leading-7 text-slate-100">
                      {renderContent(message.content)}
                    </div>
                  </motion.div>
                ))}
                {loading && (
                  <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.055] px-3 py-2 font-space text-sm font-bold text-cyan-100">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Gemini AI is thinking...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                <Input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) ask();
                  }}
                  placeholder="Ask about chords, melodies, production, lyrics..."
                />
                <MagneticButton type="button" onClick={ask} disabled={loading || !input.trim()}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Send
                </MagneticButton>
                <MagneticButton variant="ghost" type="button" onClick={clearChat}>
                  <Trash2 className="h-4 w-4" />
                </MagneticButton>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </section>
  );
}
