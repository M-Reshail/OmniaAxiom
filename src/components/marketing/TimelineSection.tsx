"use client";

import React from "react";
import { ScrollReveal } from "../common/ScrollReveal";
import { ConstellationCanvas } from "./ConstellationCanvas";
import {
  Layers,
  Mic,
  Database,
  CheckSquare,
  CalendarCheck2,
  Check,
} from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Connect Agency & Dynamic Schema",
    icon: Layers,
    bullets: [
      "Register tenant & bind WhatsApp Business API",
      "Define custom JSONB attributes without SQL migrations",
      "Isolate all records behind PostgreSQL RLS",
    ],
    footer: "Zero rigid database lock-in across business verticals.",
  },
  {
    step: "02",
    title: "Bilingual Buyer Discovery & Voice STT",
    icon: Mic,
    bullets: [
      "Verify X-Hub-Signature-256 & 24h Redis wamid dedup",
      "Transcribe Roman Urdu voice notes via Whisper-large-v3",
      "Rank inventory via SQL filters + Qdrant vector RRF",
    ],
    footer: "Grounded property recommendations 24/7.",
  },
  {
    step: "03",
    title: "Zero-Token Dealer Inventory FSM",
    icon: Database,
    bullets: [
      "Add, reprice, relist, or mark listings sold over WhatsApp",
      "Deterministic state transitions with zero LLM drift",
      "Explicit sold -> relist confirmation guards",
    ],
    footer: "No stale portal forms or token waste.",
  },
  {
    step: "04",
    title: "Maker-Checker Owner Governance",
    icon: CheckSquare,
    bullets: [
      "Stage agent listing proposals as ApprovalRequests",
      "Inspect visual PKR Lac/Crore diffs before publication",
      "Approve or reject atomically with expiry enforcement",
    ],
    footer: "Complete accountability across every brokerage team.",
  },
  {
    step: "05",
    title: "Site Visit Booking & Calendar Sync",
    icon: CalendarCheck2,
    bullets: [
      "Assign field dealers & negotiate alternate time slots",
      "Emit signed RFC 5545 .ics calendar invitations",
      "Sync confirmed visits to tenant Google Calendars",
    ],
    footer: "You focus on closing. OmniAxiom runs the pipeline.",
  },
];

export function TimelineSection() {
  return (
    <section
      id="how-it-works"
      className="py-24 px-4 md:px-16 lg:px-24 text-text-primary relative overflow-hidden border-t border-theme-border"
    >
      <ConstellationCanvas density={34} />

      <div className="max-w-6xl mx-auto relative z-10">
        <ScrollReveal className="text-center mb-16 space-y-3">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-urbanist font-semibold text-text-primary">
            How It Works
          </h2>
          <p className="text-sm sm:text-base text-text-secondary">
            From WhatsApp greeting to verified visit calendar invite in five deterministic stages.
          </p>
        </ScrollReveal>

        <div className="relative">
          {/* Center Glowing Spine Line */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-orange-500/80 via-orange-500/35 to-transparent"
          />

          <div className="space-y-12">
            {STEPS.map((item, idx) => {
              const Icon = item.icon;
              const isLeft = idx % 2 === 0;

              return (
                <ScrollReveal key={item.step} delay={idx * 60}>
                  <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    {/* Center Glowing Spine Node */}
                    <div
                      aria-hidden="true"
                      className="hidden md:flex absolute left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-orange-500 shadow-[0_0_16px_rgba(234,88,12,0.85)] ring-4 ring-theme-page z-10"
                    />

                    {/* Spacer / Card alternating side */}
                    <div className={isLeft ? "md:pr-12" : "md:col-start-2 md:pl-12"}>
                      <div className="theme-card p-7 sm:p-8 rounded-2xl relative overflow-hidden group hover:border-orange-500/35 transition-all duration-300">
                        {/* Faint Top-Right Watermark Icon */}
                        <Icon
                          aria-hidden="true"
                          className="w-16 h-16 text-text-secondary opacity-10 absolute top-5 right-5 group-hover:text-orange-500 group-hover:opacity-20 transition-all"
                        />

                        <div className="inline-flex items-center gap-2 mb-3">
                          <span className="px-2 py-0.5 rounded bg-orange-500/15 border border-orange-500/30 text-[11px] font-mono font-bold text-orange-500">
                            {item.step} STEP
                          </span>
                        </div>

                        <h3 className="text-xl sm:text-2xl font-urbanist font-bold text-text-primary mb-4">
                          {item.title}
                        </h3>

                        <ul className="space-y-2.5 text-sm text-text-secondary mb-5">
                          {item.bullets.map((b) => (
                            <li key={b} className="flex items-start gap-2.5">
                              <Check className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="pt-4 border-t border-theme-border text-xs italic text-text-secondary">
                          {item.footer}
                        </div>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
