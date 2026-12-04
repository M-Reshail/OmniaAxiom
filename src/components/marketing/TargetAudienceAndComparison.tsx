"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ScrollReveal } from "../common/ScrollReveal";
import {
  Building2,
  MapPin,
  Boxes,
  Stethoscope,
  Car,
  X,
  Check,
  Users,
  Bot,
  ArrowRight,
} from "lucide-react";

const VERTICALS = [
  {
    id: "real_estate",
    label: "Real Estate Agencies",
    icon: Building2,
    note: "Handles society, phase & marla extraction in Roman Urdu + English with instant .ics visit invites.",
  },
  {
    id: "societies",
    label: "Housing Societies & Builders",
    icon: MapPin,
    note: "Syncs phase-wise plot availability, installment plans & dealer site visits across tenants.",
  },
  {
    id: "wholesale",
    label: "Wholesale & Distribution",
    icon: Boxes,
    note: "Pluggable BaseDomain & custom JSONB slots adapt seamlessly to SKU catalogs and bulk orders.",
  },
  {
    id: "clinics",
    label: "Clinics & Healthcare",
    icon: Stethoscope,
    note: "Coordinates doctor slot availability, confirmation checks & calendar sync with PII redaction.",
  },
  {
    id: "automotive",
    label: "Automotive Showrooms",
    icon: Car,
    note: "Qualifies model/trim budgets over WhatsApp voice notes and schedules test-drive appointments.",
  },
];

export function TargetAudienceAndComparison() {
  const [selectedVertical, setSelectedVertical] = useState(VERTICALS[0]);

  return (
    <>
      {/* Who Is It For */}
      <section
        id="target-audience"
        className="py-20 px-4 md:px-16 lg:px-24 bg-theme-page text-text-primary border-t border-theme-border"
      >
        <div className="max-w-5xl mx-auto text-center">
          <ScrollReveal className="space-y-4">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-urbanist font-semibold text-text-primary">
              Who Is It For?
            </h2>
            <p className="text-sm sm:text-base text-text-secondary max-w-lg mx-auto leading-relaxed">
              Built domain-agnostic from the core. Select a vertical to preview how OmniAxiom adapts without touching SQL tables.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={80} className="flex flex-wrap justify-center gap-3.5 mt-10">
            {VERTICALS.map((v) => {
              const Icon = v.icon;
              const isSelected = selectedVertical.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVertical(v)}
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-full text-sm font-medium transition-all cursor-pointer ${
                    isSelected
                      ? "bg-orange-600 text-white shadow-[0_0_18px_rgba(234,88,12,0.35)]"
                      : "theme-card-subtle hover:border-orange-500/40 text-text-primary"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isSelected ? "text-white" : "text-orange-500"
                    }`}
                  />
                  <span>{v.label}</span>
                </button>
              );
            })}
          </ScrollReveal>

          <ScrollReveal delay={140} className="mt-6">
            <p className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl theme-card text-xs sm:text-sm text-text-secondary max-w-2xl">
              <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
              <span>{selectedVertical.note}</span>
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Comparison Cards */}
      <section
        id="comparison"
        className="py-20 px-4 md:px-16 lg:px-24 bg-theme-page text-text-primary border-t border-theme-border"
      >
        <div className="max-w-5xl mx-auto">
          <ScrollReveal className="text-center space-y-3 mb-14">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-urbanist font-semibold text-text-primary">
              Upgrade Your Operations Stack
            </h2>
            <p className="text-sm sm:text-base text-text-secondary max-w-xl mx-auto">
              OmniAxiom works 24/7 with deterministic reliability and a fraction of manual staffing overhead.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Traditional Manual Stack */}
            <ScrollReveal delay={60}>
              <div className="h-full theme-card-subtle border-red-500/20 p-7 sm:p-8 rounded-2xl flex flex-col justify-between gap-6 opacity-85 hover:opacity-100 transition-opacity">
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold font-urbanist text-text-primary">
                      Manual Intake Desk
                    </h3>
                  </div>

                  <div>
                    <span className="text-3xl font-extrabold font-urbanist text-red-400">
                      PKR 120k – 240k
                    </span>
                    <span className="text-xs text-text-secondary ml-1">/ month</span>
                  </div>

                  <ul className="space-y-3 text-sm text-text-secondary">
                    {[
                      "Missed after-hours & weekend WhatsApp inquiries",
                      "Stale listings due to slow manual portal updates",
                      "No bilingual voice-note transcription or recall",
                      "Zero maker-checker approvals or audit logs",
                    ].map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <X className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/pricing"
                  className="w-full py-3 rounded-full border border-theme-border text-center text-xs font-semibold text-text-secondary hover:text-text-primary transition"
                >
                  Compare Tiers
                </Link>
              </div>
            </ScrollReveal>

            {/* OmniAxiom Recommended Stack */}
            <ScrollReveal delay={120}>
              <div className="h-full theme-card border-orange-500/40 p-7 sm:p-8 rounded-2xl flex flex-col justify-between gap-6 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 px-4 py-1 bg-orange-600 text-white text-[10px] font-mono font-bold tracking-widest uppercase rounded-bl-xl">
                  RECOMMENDED
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-500 flex items-center justify-center">
                      <Bot className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold font-urbanist text-text-primary">
                      OmniAxiom AI Platform
                    </h3>
                  </div>

                  <div>
                    <span className="text-3xl font-extrabold font-urbanist text-orange-500">
                      Local SLM + Cloud Fallback
                    </span>
                    <span className="text-xs text-text-secondary ml-1">/ multi-tenant</span>
                  </div>

                  <ul className="space-y-3 text-sm text-text-primary">
                    {[
                      "Instant 24/7 Roman Urdu, English & voice comprehension",
                      "Zero-token deterministic dealer inventory FSM",
                      "4-rail fail-closed guardrails & PostgreSQL RLS",
                      "Automated site visit booking with signed .ics sync",
                    ].map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/dashboard"
                  className="w-full py-3 rounded-full bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold flex items-center justify-center gap-2 btn-glow-orange"
                >
                  <span>Open Mission Control</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </>
  );
}
