"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Play, Cpu } from "lucide-react";
import { ConstellationCanvas } from "./ConstellationCanvas";

const ROTATING_VERBS = ["Workflows.", "Deals.", "Bookings.", "Inquiries."];

export function HeroSection() {
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_VERBS.length);
    }, 2500);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative overflow-hidden min-h-screen flex flex-col items-center justify-center pt-20 pb-16 px-4 sm:px-6">
      <ConstellationCanvas density={48} />

      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[320px] rounded-full bg-orange-500/10 blur-[140px]"
      />

      <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center text-center space-y-8">
        {/* Top Capability Pill */}
        <Link
          href="#scale"
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full theme-card text-[11px] font-mono font-bold tracking-widest uppercase text-text-secondary hover:border-orange-500/40 transition-all"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
          <span>Multi-Tenant Engine</span>
          <span className="text-orange-500 flex items-center gap-1">
            <Cpu className="w-3 h-3" />
            OmniAxiom v2.0
          </span>
        </Link>

        {/* Monumental Hero Display Headline */}
        <h1 className="font-urbanist font-semibold text-5xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight leading-[1.08] text-text-primary">
          <span>Automate </span>
          <span className="inline-grid text-center sm:text-left align-bottom">
            {ROTATING_VERBS.map((verb, i) => {
              const isActive = i === wordIndex;
              return (
                <span
                  key={verb}
                  aria-hidden={!isActive}
                  className={`[grid-area:1/1] bg-gradient-to-r from-orange-400 via-orange-500 to-amber-500 bg-clip-text text-transparent animate-gradient-text transition-all ${
                    isActive
                      ? "opacity-100 translate-y-0 duration-300 delay-150"
                      : "opacity-0 -translate-y-1 duration-150 pointer-events-none select-none"
                  }`}
                >
                  {verb}
                </span>
              );
            })}
          </span>
        </h1>

        {/* Value Proposition */}
        <p className="max-w-2xl text-base sm:text-lg text-text-secondary leading-relaxed">
          OmniAxiom automates multi-tenant business outreach and customer operations.
          Qualify leads in <span className="text-text-primary font-medium">Roman Urdu & English</span>,
          transcribe WhatsApp voice notes, and coordinate site visits 24/7.
        </p>

        {/* Inline Live Velocity Metrics */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium">
          <div className="flex items-center gap-2">
            <span className="text-emerald-500 font-bold font-mono">&lt;50ms</span>
            <span className="text-text-secondary">Hybrid Memory Context</span>
          </div>
          <span className="text-text-secondary opacity-40">•</span>
          <div className="flex items-center gap-2">
            <span className="text-orange-500 font-bold font-mono">24/7</span>
            <span className="text-text-secondary">WhatsApp & Voice Uptime</span>
          </div>
        </div>

        {/* Dual Pill Action CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 w-full sm:w-auto">
          <Link
            href="/dashboard"
            className="group relative w-[250px] sm:w-auto px-8 py-4 bg-orange-600 hover:bg-orange-500 text-white font-semibold rounded-full overflow-hidden btn-glow-orange flex items-center justify-center gap-2.5 text-base"
          >
            <span>Deploy Workspace</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          <a
            href="#solution"
            className="w-[250px] sm:w-auto px-8 py-4 theme-card hover:border-orange-500/40 text-text-secondary hover:text-text-primary font-medium rounded-full transition-all flex items-center justify-center gap-2 text-base"
          >
            <Play className="w-4 h-4 text-orange-500 fill-orange-500/20" />
            <span>Try Live Simulator</span>
          </a>
        </div>
      </div>
    </section>
  );
}
