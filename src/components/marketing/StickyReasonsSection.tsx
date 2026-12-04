"use client";

import React from "react";
import { ScrollReveal } from "../common/ScrollReveal";
import { Clock, Zap, Shield, Globe, CheckSquare, Lock } from "lucide-react";

const REASONS = [
  {
    num: "01",
    title: "24/7 autonomous outreach",
    highlight: "Never sleeps. Qualifies Roman Urdu, English & voice inquiries continuously.",
    metaLeft: "OPERATION",
    metaRight: "24/7 ACTIVE",
    icon: Clock,
  },
  {
    num: "02",
    title: "Sub-50ms hybrid memory",
    highlight: "Assembles PostgreSQL state, Redis turns & durable preferences inside a 2,000-token cap.",
    metaLeft: "CONTEXT ENGINE",
    metaRight: "< 50MS ASSEMBLY",
    icon: Zap,
  },
  {
    num: "03",
    title: "Four-rail fail-closed security",
    highlight: "NFKC normalization, PII redaction, SHA-256 pinned FastMCP tools & leak scanning.",
    metaLeft: "GOVERNANCE",
    metaRight: "FAIL-CLOSED",
    icon: Shield,
  },
  {
    num: "04",
    title: "Zero-token dealer workflows",
    highlight: "Deterministic FSMs cut routine API costs while preventing price or status hallucinations.",
    metaLeft: "COST CONTROL",
    metaRight: "0 TOKENS / FSM",
    icon: Globe,
  },
  {
    num: "05",
    title: "Maker-checker auditability",
    highlight: "Sensitive agent mutations stage cleanly with before/after PKR diffs for owner sign-off.",
    metaLeft: "APPROVALS",
    metaRight: "FULL DIFF AUDIT",
    icon: CheckSquare,
  },
  {
    num: "06",
    title: "Strict multi-tenant RLS",
    highlight: "Every SQL session, Redis key & Qdrant lookup stays locked to the verified tenant_id.",
    metaLeft: "ISOLATION",
    metaRight: "POSTGRES RLS",
    icon: Lock,
  },
];

export function StickyReasonsSection() {
  return (
    <section
      id="why-choose-us"
      className="py-28 px-4 sm:px-6 md:px-16 lg:px-24 bg-theme-page text-text-primary relative border-t border-theme-border"
    >
      <div className="max-w-5xl mx-auto">
        <ScrollReveal className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-urbanist font-semibold text-text-primary">
            Why Teams Choose OmniAxiom
          </h2>
          <p className="text-sm sm:text-base text-text-secondary">
            Not a generic prompt wrapper — mission-critical multi-tenant revenue infrastructure engineered for precision.
          </p>
        </ScrollReveal>

        <div className="space-y-8">
          {REASONS.map((card, i) => {
            const Icon = card.icon;
            return (
              <div
                key={card.num}
                style={{ top: `${92 + i * 18}px` }}
                className="sticky theme-card w-full min-h-[260px] sm:min-h-[300px] rounded-3xl p-6 sm:p-10 flex flex-col justify-between border-t border-t-orange-500/30 overflow-hidden group"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 w-48 h-48 bg-orange-500/5 blur-[80px] rounded-full translate-x-1/2 translate-y-1/2 group-hover:bg-orange-500/15 transition-colors duration-500"
                />

                <div className="flex items-start justify-between relative z-10">
                  <span className="text-3xl sm:text-4xl font-urbanist font-black text-orange-500/30 group-hover:text-orange-500/60 transition-colors">
                    {card.num}
                  </span>
                  <div className="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-500">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div className="my-6 relative z-10">
                  <h3 className="text-2xl sm:text-4xl font-urbanist font-extrabold tracking-tight text-text-primary group-hover:text-orange-500 transition-colors duration-300 mb-2">
                    {card.title}
                  </h3>
                  <p className="text-sm sm:text-base text-orange-500 font-medium">
                    {card.highlight}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-theme-border text-[11px] font-mono tracking-widest uppercase relative z-10">
                  <span className="text-text-secondary">{card.metaLeft}</span>
                  <span className="text-orange-500 font-bold">{card.metaRight}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
