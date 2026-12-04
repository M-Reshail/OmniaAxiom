"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ScrollReveal } from "../common/ScrollReveal";
import { Mic, MessageCircle, Layers, ShieldCheck, ArrowRight } from "lucide-react";

const SUITE_AGENTS = [
  {
    id: "voice",
    tag: "VOICE & WHISPER STT",
    title: "Bilingual Voice & SLM Agent",
    desc: "Sub-second NLU extraction built for code-switched Roman Urdu and English voice notes using Whisper-large-v3 and fine-tuned QLoRA models.",
    bullets: [
      "Local Ollama -> Groq Cloud -> Regex 3-tier cascade",
      "Strict tenant domain grounding & slot normalization",
    ],
    cta: "Inspect Diagnostics",
    href: "/diagnostics",
    icon: Mic,
    accent: "orange",
  },
  {
    id: "whatsapp",
    tag: "OMNICHANNEL WHATSAPP",
    title: "AI WhatsApp Agent",
    desc: "Always-on WhatsApp Cloud API assistant qualifying buyer inquiries with hybrid SQL + Qdrant vector search and coordinating site visits.",
    bullets: [
      "24h Redis wamid deduplication & burst debouncing",
      "One-tap visit scheduling & signed .ics invite delivery",
    ],
    cta: "Open Conversations",
    href: "/conversations",
    icon: MessageCircle,
    accent: "emerald",
  },
  {
    id: "inventory",
    tag: "ZERO-TOKEN FSM",
    title: "Dealer & Schema Engine",
    desc: "Deterministic Finite State Machines let field dealers create, price, relist, or mark listings sold over chat with zero LLM hallucination.",
    bullets: [
      "Dynamic JSONB EntityFieldDefinition schema rules",
      "Maker-checker owner approval queue before publish",
    ],
    cta: "Explore Inventory",
    href: "/inventory",
    icon: Layers,
    accent: "violet",
  },
] as const;

const cardTheme = {
  orange: {
    topBorder: "border-t-2 border-t-orange-500/70",
    pill: "bg-orange-500/15 text-orange-500 border-orange-500/30",
    iconColor: "text-orange-500",
    cta: "border-orange-500/40 text-orange-500 hover:bg-orange-500/15",
  },
  emerald: {
    topBorder: "border-t-2 border-t-emerald-500/70",
    pill: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
    iconColor: "text-emerald-500",
    cta: "border-emerald-500/40 text-emerald-500 hover:bg-emerald-500/15",
  },
  violet: {
    topBorder: "border-t-2 border-t-violet-400/70",
    pill: "bg-violet-500/15 text-violet-400 border-violet-500/30",
    iconColor: "text-violet-400",
    cta: "border-violet-500/40 text-violet-400 hover:bg-violet-500/15",
  },
};

export function AgentSuiteSection() {
  const [activeId, setActiveId] = useState<string>("voice");

  return (
    <section
      id="products"
      className="py-24 px-4 md:px-16 lg:px-24 bg-theme-page text-text-primary relative border-t border-theme-border overflow-hidden"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        <ScrollReveal className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-urbanist font-semibold text-text-primary tracking-tight">
            Our Autonomous AI Agent Suite
          </h2>
          <p className="text-sm sm:text-base text-text-secondary">
            Hover or select any capability card to expand details across OmniAxiom&apos;s multi-tenant execution layers.
          </p>
        </ScrollReveal>

        {/* Expandable Horizontal Accordion Row on Desktop, Stacked on Mobile */}
        <div className="flex flex-col lg:flex-row gap-5 lg:h-[420px]">
          {SUITE_AGENTS.map((agent) => {
            const isExpanded = activeId === agent.id;
            const Icon = agent.icon;
            const styles = cardTheme[agent.accent];

            return (
              <div
                key={agent.id}
                onMouseEnter={() => setActiveId(agent.id)}
                onClick={() => setActiveId(agent.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveId(agent.id);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
                className={`group relative flex flex-col justify-between rounded-3xl theme-card overflow-hidden p-7 sm:p-8 transition-all duration-500 ease-out cursor-pointer ${
                  styles.topBorder
                } ${
                  isExpanded
                    ? "lg:flex-[2.2] border-theme-border shadow-2xl"
                    : "lg:flex-[0.85] opacity-90 hover:opacity-100"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-6">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${styles.pill}`}
                    >
                      {agent.tag}
                    </span>
                    <Icon className={`w-5 h-5 ${styles.iconColor} shrink-0`} />
                  </div>

                  <h3 className="text-2xl font-urbanist font-bold text-text-primary mb-3">
                    {agent.title}
                  </h3>

                  <div
                    className={`transition-all duration-300 ${
                      isExpanded
                        ? "opacity-100 max-h-60"
                        : "lg:opacity-0 lg:max-h-0 lg:overflow-hidden"
                    }`}
                  >
                    <p className="text-sm text-text-secondary leading-relaxed mb-5">
                      {agent.desc}
                    </p>
                    <ul className="space-y-2.5">
                      {agent.bullets.map((b) => (
                        <li
                          key={b}
                          className="flex items-center gap-2 text-xs sm:text-sm text-text-primary"
                        >
                          <ShieldCheck className={`w-4 h-4 ${styles.iconColor} shrink-0`} />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div
                  className={`pt-5 mt-4 transition-opacity duration-300 ${
                    isExpanded ? "opacity-100" : "lg:opacity-0 lg:pointer-events-none"
                  }`}
                >
                  <Link
                    href={agent.href}
                    onClick={(e) => e.stopPropagation()}
                    className={`w-full py-3 px-5 rounded-full border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${styles.cta}`}
                  >
                    <span>{agent.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
