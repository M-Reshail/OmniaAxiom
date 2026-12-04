"use client";

import React, { useEffect, useState } from "react";
import { ScrollReveal } from "../common/ScrollReveal";

const PAIN_STATEMENTS = [
  "Scattered WhatsApp chats bury hot buyer leads.",
  "Manual listing portals stay outdated for days.",
  "Slow follow-ups cost agencies their best deals.",
];

export function ProblemSection() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIdx((prev) => (prev + 1) % PAIN_STATEMENTS.length);
    }, 3400);
    return () => clearInterval(id);
  }, []);

  return (
    <section
      id="problem"
      className="py-28 sm:py-32 px-6 md:px-16 lg:px-24 bg-theme-page text-text-primary relative overflow-hidden border-t border-theme-border"
    >
      {/* Ambient Accent Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 -left-20 w-96 h-96 bg-orange-500/10 blur-[120px] rounded-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1/4 -right-20 w-96 h-96 bg-orange-600/5 blur-[120px] rounded-full"
      />

      <div className="max-w-6xl mx-auto relative z-10 space-y-8">
        <ScrollReveal>
          <span className="inline-block text-xs font-mono font-bold uppercase tracking-[0.2em] text-orange-500">
            THE PROBLEM
          </span>
        </ScrollReveal>

        <ScrollReveal delay={80}>
          <h2 className="grid max-w-5xl text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-urbanist font-extrabold tracking-tighter leading-[1.06] text-text-primary">
            {PAIN_STATEMENTS.map((statement, i) => {
              const isActive = i === idx;
              return (
                <span
                  key={statement}
                  aria-hidden={!isActive}
                  className={`[grid-area:1/1] transition-all ${
                    isActive
                      ? "opacity-100 translate-y-0 duration-300 delay-150"
                      : "opacity-0 -translate-y-1 duration-150 pointer-events-none select-none"
                  }`}
                >
                  {statement}
                </span>
              );
            })}
          </h2>
        </ScrollReveal>

        <ScrollReveal delay={160}>
          <p className="text-base sm:text-xl text-text-secondary max-w-3xl leading-relaxed">
            Traditional teams are too slow for an instant-response market. While agents juggle phone calls and spreadsheets, OmniAxiom responds in seconds in <span className="text-text-primary font-medium">Roman Urdu & English</span>, updates live inventory safely, and confirms property visits on autopilot.
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
