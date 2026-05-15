"use client";

import { motion } from "framer-motion";
import {
  Activity,
  CheckCircle2,
  Database,
  Key,
  Loader2,
  RefreshCw,
  Server,
  Settings,
  Shield,
  XCircle,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { MagneticButton } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

type ServiceStatus = {
  status: string;
  model?: string;
  username?: string;
  database?: string;
  collections?: string[];
  error?: string;
};

type ValidationResult = {
  overall: string;
  timestamp: string;
  services: {
    gemini: ServiceStatus;
    huggingface: ServiceStatus;
    mongodb: ServiceStatus;
  };
};

export default function SettingsPage() {
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/validate");
      const result = (await response.json()) as ValidationResult;
      setValidation(result);
    } catch {
      setValidation(null);
    } finally {
      setLoading(false);
    }
  };

  const services = [
    {
      name: "Google Gemini AI",
      description: "Powers lyrics generation, AI assistant, prompt enhancement, and music ideas.",
      icon: Zap,
      color: "#22D3EE",
      key: "gemini" as const,
      features: ["Lyrics Generator", "AI Assistant", "Prompt Enhancement", "Music Ideas"],
    },
    {
      name: "HuggingFace",
      description: "Powers real AI music generation (MusicGen) and album cover art (Stable Diffusion XL).",
      icon: Server,
      color: "#EC4899",
      key: "huggingface" as const,
      features: ["MusicGen Audio", "Stable Diffusion XL", "TTS (optional)"],
    },
    {
      name: "MongoDB Atlas",
      description: "Stores all generated content — songs, lyrics, images, history, and analytics.",
      icon: Database,
      color: "#34D399",
      key: "mongodb" as const,
      features: ["Generated Songs", "Lyrics Archive", "Album Covers", "Session History", "Analytics"],
    },
  ];

  return (
    <section className="page-band">
      <div className="page-shell">
        <div className="mb-8 max-w-3xl">
          <p className="kicker">
            <Settings className="h-4 w-4" />
            System Configuration
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-white neon-text sm:text-6xl">
            System diagnostics.
          </h1>
          <p className="mt-4 text-pretty text-slate-300">
            Validate API connections, monitor service health, and view system configuration.
          </p>
        </div>

        {/* Validation Button */}
        <Panel className="mb-5 p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-lg border border-cyan-200/24 bg-cyan-300/10">
                  <Shield className="h-6 w-6 text-cyan-100" />
                </div>
                <div>
                  <h2 className="font-space text-xl font-bold text-white">API Validation</h2>
                  <p className="text-sm text-slate-400">Test all service connections at once</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {validation && (
                <span
                  className={`rounded-full border px-4 py-2 font-space text-sm font-bold ${
                    validation.overall === "all_systems_operational"
                      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                      : "border-amber-400/30 bg-amber-400/10 text-amber-300"
                  }`}
                >
                  {validation.overall === "all_systems_operational"
                    ? "✅ All Systems Operational"
                    : "⚠️ Partial Degradation"}
                </span>
              )}
              <MagneticButton type="button" onClick={validate} disabled={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Activity className="h-5 w-5" />}
                {loading ? "Validating..." : "Run Diagnostics"}
              </MagneticButton>
            </div>
          </div>
        </Panel>

        {/* Services Grid */}
        <div className="grid gap-5 lg:grid-cols-3">
          {services.map((service, index) => {
            const Icon = service.icon;
            const status = validation?.services?.[service.key];

            return (
              <motion.div
                key={service.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Panel className="h-full p-5 sm:p-7">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="grid h-12 w-12 place-items-center rounded-lg border border-white/12"
                      style={{ backgroundColor: `${service.color}18` }}
                    >
                      <Icon className="h-6 w-6" style={{ color: service.color }} />
                    </div>
                    {status && (
                      status.status === "connected" ? (
                        <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                      ) : (
                        <XCircle className="h-6 w-6 text-red-400" />
                      )
                    )}
                  </div>

                  <h3 className="mt-4 font-space text-lg font-bold text-white">{service.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{service.description}</p>

                  {/* Status details */}
                  {status && (
                    <div
                      className={`mt-4 rounded-lg border p-3 ${
                        status.status === "connected"
                          ? "border-emerald-400/20 bg-emerald-400/5"
                          : "border-red-400/20 bg-red-400/5"
                      }`}
                    >
                      <p className="font-space text-sm font-bold" style={{ color: status.status === "connected" ? "#34D399" : "#F87171" }}>
                        {status.status === "connected" ? "Connected" : "Connection Failed"}
                      </p>
                      {status.model && <p className="mt-1 text-xs text-slate-400">Model: {status.model}</p>}
                      {status.username && <p className="mt-1 text-xs text-slate-400">User: {status.username}</p>}
                      {status.database && <p className="mt-1 text-xs text-slate-400">Database: {status.database}</p>}
                      {status.collections && (
                        <p className="mt-1 text-xs text-slate-400">
                          Collections: {status.collections.join(", ")}
                        </p>
                      )}
                      {status.error && <p className="mt-1 text-xs text-red-300">{status.error}</p>}
                    </div>
                  )}

                  {/* Features */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {service.features.map((feature) => (
                      <span
                        key={feature}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-bold text-slate-400"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </Panel>
              </motion.div>
            );
          })}
        </div>

        {/* Environment Info */}
        <Panel className="mt-5 p-5">
          <div className="flex items-center gap-3">
            <Key className="h-5 w-5 text-cyan-200" />
            <div>
              <h3 className="font-space font-bold text-white">Environment Configuration</h3>
              <p className="text-sm text-slate-400">
                API keys are loaded from <code className="rounded bg-white/10 px-1 py-0.5 text-xs text-cyan-200">.env.local</code> — never exposed to the client.
              </p>
            </div>
          </div>
        </Panel>
      </div>
    </section>
  );
}
