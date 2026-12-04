"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ScrollReveal } from "../common/ScrollReveal";
import {
  ShieldCheck,
  Cpu,
  MessageSquare,
  Database,
  BarChart3,
  ArrowRight,
  Activity,
} from "lucide-react";

const SCALE_FEATURES = [
  { icon: ShieldCheck, label: "4-Rail fail-closed guardrails" },
  { icon: Cpu, label: "2,000-token hybrid memory" },
  { icon: MessageSquare, label: "24h Redis wamid dedup" },
  { icon: Database, label: "PostgreSQL RLS + Qdrant RRF" },
  { icon: BarChart3, label: "Live token & NLU telemetry" },
];

const PIPELINE_NODES = [
  { label: "RAIL 1 INGRESS", icon: ShieldCheck },
  { label: "HYBRID MEMORY", icon: Cpu },
  { label: "3-TIER SLM", icon: MessageSquare },
  { label: "FASTMCP TOOLS", icon: Database },
  { label: "ANALYTICS", icon: BarChart3 },
];

export function ScaleTelemetrySection() {
  const [activeStage, setActiveStage] = useState(1);
  const [sessions, setSessions] = useState(54);
  const [jobs, setJobs] = useState(246);
  const [throughput, setThroughput] = useState(28);

  useEffect(() => {
    const stageTimer = setInterval(() => {
      setActiveStage((s) => (s + 1) % PIPELINE_NODES.length);
    }, 1500);

    const metricTimer = setInterval(() => {
      setSessions((s) => (s >= 64 ? 48 : s + 1));
      setJobs((j) => (j >= 250 ? 228 : j + 1));
      setThroughput((t) => (t >= 35 ? 24 : t + 1));
    }, 2200);

    return () => {
      clearInterval(stageTimer);
      clearInterval(metricTimer);
    };
  }, []);

  return (
    <>
      {/* Built for Scale */}
      <section
        id="scale"
        className="py-20 md:py-24 px-4 md:px-16 lg:px-24 bg-theme-page text-text-primary border-t border-theme-border relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          {/* Left Checklist */}
          <ScrollReveal className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-urbanist font-semibold text-text-primary">
                Built for Scale
              </h2>
              <p className="text-sm sm:text-base text-text-secondary mt-2">
                Engineered for tenant isolation, deterministic latency, and zero-drop queue reliability.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {SCALE_FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.label} className="flex items-center gap-2.5 text-sm">
                    <Icon className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="text-text-primary font-medium">{f.label}</span>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Right Live Telemetry Pipeline Card */}
          <ScrollReveal delay={100} className="lg:col-span-7 relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 bg-orange-500/10 blur-3xl rounded-full"
            />
            <div className="relative theme-card rounded-2xl p-6 sm:p-8 space-y-8 overflow-hidden">
              <div className="flex items-center justify-between text-xs font-mono text-text-secondary">
                <span className="flex items-center gap-1.5 text-orange-500 font-bold">
                  <Activity className="w-3.5 h-3.5 animate-pulse" />
                  EXECUTION TELEMETRY PIPELINE
                </span>
                <span>SIMULATED SNAPSHOT</span>
              </div>

              {/* 5 Connected Stage Nodes */}
              <div className="relative grid grid-cols-5 gap-2 items-start">
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute top-6 left-[10%] right-[10%] h-px bg-theme-border"
                />
                {PIPELINE_NODES.map((node, i) => {
                  const Icon = node.icon;
                  const isActive = i === activeStage;
                  return (
                    <div
                      key={node.label}
                      className="relative z-10 flex flex-col items-center text-center gap-2"
                    >
                      <div
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl border flex items-center justify-center transition-all duration-300 ${
                          isActive
                            ? "bg-orange-500/15 border-orange-500 text-orange-500 shadow-[0_0_18px_rgba(234,88,12,0.35)] scale-105"
                            : "bg-theme-secondary/60 border-theme-border text-text-secondary"
                        }`}
                      >
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <span
                        className={`text-[9px] sm:text-[10px] font-mono font-bold tracking-wider leading-tight ${
                          isActive ? "text-orange-500" : "text-text-secondary"
                        }`}
                      >
                        {node.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* 4 Live Counters */}
              <div className="pt-6 border-t border-theme-border grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-text-secondary">
                    ACTIVE SESSIONS
                  </div>
                  <div className="text-2xl font-extrabold font-urbanist tabular-nums text-text-primary mt-1">
                    {sessions}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-text-secondary">
                    QUEUE JOBS
                  </div>
                  <div className="text-2xl font-extrabold font-urbanist tabular-nums whitespace-nowrap text-text-primary mt-1">
                    {jobs} <span className="text-xs font-normal text-text-secondary">/ 250</span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-text-secondary">
                    GUARDRAIL PASS
                  </div>
                  <div className="text-2xl font-extrabold font-urbanist tabular-nums text-emerald-500 mt-1">
                    99.2%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-text-secondary">
                    MESSAGES/SEC
                  </div>
                  <div className="text-2xl font-extrabold font-urbanist tabular-nums whitespace-nowrap text-text-primary mt-1">
                    {throughput} <span className="text-xs text-orange-500 font-mono">↑</span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Final Architectural Callout */}
      <section
        id="cta"
        className="py-28 sm:py-36 px-4 md:px-16 lg:px-24 bg-theme-page text-text-primary bg-architectural-grid relative overflow-hidden flex flex-col items-center justify-center border-t border-theme-border"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[220px] bg-orange-500/10 blur-[120px] rounded-full"
        />

        <ScrollReveal className="relative z-10 text-center space-y-10 max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-urbanist font-extrabold tracking-tight">
            <span>Autonomous.</span>
            <span className="text-text-secondary opacity-30">•</span>
            <span>Grounded.</span>
            <span className="text-text-secondary opacity-30">•</span>
            <span className="text-orange-500">Multi-Tenant.</span>
          </div>

          <div className="flex justify-center">
            <Link
              href="/dashboard"
              className="group relative inline-flex items-center gap-2.5 px-9 py-4 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-semibold text-base btn-glow-orange"
            >
              <span>Launch Mission Control</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
