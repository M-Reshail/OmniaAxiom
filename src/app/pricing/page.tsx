"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MarketingNavbar } from "../../components/marketing/MarketingNavbar";
import { MarketingFooter } from "../../components/marketing/MarketingFooter";
import { FloatingAssistantWidget } from "../../components/marketing/FloatingAssistantWidget";
import {
  Users,
  MessageSquare,
  Cpu,
  Check,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const PLANS = [
  {
    id: "sandbox",
    num: 1,
    name: "Sandbox Starter",
    badge: "DEMO READY",
    subtitle: "Evaluation & pilot testing",
    monthlyPrice: 0,
    annualPrice: 0,
    seats: "3 Team Members",
    sessions: "1,500 WhatsApp turns / mo",
    memory: "2,000-token Hybrid Memory",
    ctaLabel: "Open Sandbox",
    ctaHref: "/dashboard",
    features: [
      "WhatsApp Business API webhook verification",
      "Bilingual Roman Urdu & English buyer search",
      "Default real_estate domain schema pre-seeded",
      "Zero-token Dealer Inventory FSM workflows",
      "Signed .ics calendar invite generation",
      "Live/Demo Mode honesty badges on all screens",
    ],
  },
  {
    id: "agency",
    num: 2,
    name: "Agency Growth",
    badge: "POPULAR",
    subtitle: "Single-branch property & retail teams",
    monthlyPrice: 49,
    annualPrice: 39,
    seats: "12 Team Members",
    sessions: "15,000 WhatsApp turns / mo",
    memory: "Local QLoRA SLM + Groq Fallback",
    ctaLabel: "Register Agency",
    ctaHref: "/register",
    features: [
      "Everything in Sandbox Starter included",
      "Dedicated WhatsApp Business number onboarding",
      "Groq Whisper voice-note transcription (STT)",
      "Custom dynamic JSONB EntityFieldDefinitions",
      "Hybrid SQL + Qdrant vector RRF property search",
      "Maker-checker owner approval queue with PKR diffs",
      "Google Calendar bi-directional OAuth sync",
    ],
  },
  {
    id: "scale",
    num: 3,
    name: "Multi-Branch Pro",
    badge: "SCALE",
    subtitle: "Regional brokerages & B2B distributors",
    monthlyPrice: 149,
    annualPrice: 119,
    seats: "40 Team Members",
    sessions: "75,000 WhatsApp turns / mo",
    memory: "Custom BaseDomain Verticals",
    ctaLabel: "Deploy Workspace",
    ctaHref: "/register",
    features: [
      "Everything in Agency Growth included",
      "Multi-domain plugins (Wholesale, Clinics, Auto)",
      "Multi-slot dealer site-visit negotiation flows",
      "4-rail fail-closed security & PII redaction audit",
      "Live hybrid memory telemetry & preference pruning",
      "Priority Celery + RabbitMQ dead-letter recovery",
    ],
  },
  {
    id: "enterprise",
    num: 4,
    name: "Enterprise Dedicated",
    badge: "PRIVATE VPC",
    subtitle: "Custom infrastructure & SLA guarantees",
    monthlyPrice: 399,
    annualPrice: 329,
    seats: "Unlimited Seats & Tenants",
    sessions: "Unlimited High-Throughput Queue",
    memory: "Dedicated Ollama GPU + PostgreSQL RLS",
    ctaLabel: "Book Architecture Call",
    ctaHref: "/contact",
    features: [
      "Everything in Multi-Branch Pro included",
      "Dedicated on-premise or private cloud Ollama cluster",
      "Custom FastMCP tool pinning & SHA-256 registry lock",
      "Isolated PostgreSQL RLS databases & custom retention",
      "Dedicated SLA, onboarding & compliance walkthrough",
    ],
  },
];

export default function PricingPage() {
  const [selectedId, setSelectedId] = useState("agency");
  const [annual, setAnnual] = useState(false);

  const selectedPlan = PLANS.find((p) => p.id === selectedId) || PLANS[0];
  const price = annual ? selectedPlan.annualPrice : selectedPlan.monthlyPrice;

  return (
    <div className="min-h-screen bg-theme-page text-text-primary flex flex-col">
      <MarketingNavbar />

      <main className="flex-1 pt-28 pb-24 px-4 sm:px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-urbanist font-extrabold tracking-tight text-text-primary">
              Simple, Interactive{" "}
              <span className="text-orange-500">Pricing</span>
            </h1>
            <p className="text-sm sm:text-base text-text-secondary max-w-xl mx-auto">
              Select a tier on the left to inspect capacity allotments, hybrid memory features, and governance controls on the right.
            </p>

            {/* Billing Cycle Switch */}
            <div className="inline-flex items-center p-1 rounded-full theme-card border border-theme-border mt-2">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  !annual
                    ? "bg-orange-600 text-white"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                  annual
                    ? "bg-orange-600 text-white"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <span>Annual</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full transition-colors ${
                    annual
                      ? "bg-white/20 text-white"
                      : "bg-emerald-500/15 text-emerald-500"
                  }`}
                >
                  -20%
                </span>
              </button>
            </div>
          </div>

          {/* 2-Column Interactive Selector Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Tier Selector Cards */}
            <div className="lg:col-span-5 space-y-3.5">
              {PLANS.map((plan) => {
                const isSelected = plan.id === selectedId;
                const tierPrice = annual ? plan.annualPrice : plan.monthlyPrice;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedId(plan.id)}
                    className={`w-full text-left p-5 rounded-2xl transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer ${
                      isSelected
                        ? "theme-card border-2 border-orange-500 shadow-[0_0_24px_rgba(234,88,12,0.18)]"
                        : "theme-card hover:border-orange-500/40"
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "bg-orange-600 text-white"
                            : "bg-theme-secondary text-text-secondary"
                        }`}
                      >
                        {plan.num}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-base font-urbanist text-text-primary">
                            {plan.name}
                          </span>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-500 border border-orange-500/25">
                            {plan.badge}
                          </span>
                        </div>
                        <p className="text-xs text-text-secondary truncate mt-0.5">
                          {plan.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xl font-extrabold font-urbanist text-text-primary">
                        ${tierPrice}
                      </div>
                      <div className="text-[11px] text-text-secondary font-mono">
                        /mo
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Active Plan Breakdown Panel */}
            <div className="lg:col-span-7 theme-card rounded-3xl p-7 sm:p-9 border-t border-t-orange-500/30 flex flex-col justify-between gap-8">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                {/* Summary Left */}
                <div className="md:col-span-5 space-y-5">
                  <div>
                    <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-orange-500">
                      SELECTED TIER
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold font-urbanist text-text-primary mt-1">
                      {selectedPlan.name}
                    </h2>
                  </div>

                  <div>
                    <span className="text-5xl font-black font-urbanist text-text-primary">
                      ${price}
                    </span>
                    <span className="text-sm text-text-secondary ml-1">/mo</span>
                    <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] px-3 py-1 rounded-full bg-orange-500/15 text-orange-500 border border-orange-500/25 font-semibold">
                      <Sparkles className="w-3 h-3" />
                      <span>Instant Demo Sandbox Ready</span>
                    </div>
                  </div>

                  <Link
                    href={selectedPlan.ctaHref}
                    className="w-full py-3.5 px-6 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-semibold text-sm flex items-center justify-center gap-2 btn-glow-orange"
                  >
                    <span>{selectedPlan.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Allowances & Features Right */}
                <div className="md:col-span-7 space-y-6">
                  <div className="space-y-3">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-text-secondary">
                      RESOURCE ALLOWANCES
                    </h3>
                    <div className="space-y-2.5 text-sm">
                      <div className="flex items-center gap-2.5 text-text-primary">
                        <Users className="w-4 h-4 text-orange-500 shrink-0" />
                        <span>{selectedPlan.seats}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-text-primary">
                        <MessageSquare className="w-4 h-4 text-orange-500 shrink-0" />
                        <span>{selectedPlan.sessions}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-text-primary">
                        <Cpu className="w-4 h-4 text-orange-500 shrink-0" />
                        <span>{selectedPlan.memory}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-theme-border">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-text-secondary">
                      INCLUDED CAPABILITIES
                    </h3>
                    <ul className="space-y-2.5 text-xs sm:text-sm text-text-secondary">
                      {selectedPlan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-theme-border flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
                <span>All plans enforce strict PostgreSQL RLS tenant isolation.</span>
                <Link href="/dashboard" className="text-orange-500 font-semibold hover:underline">
                  Preview Mission Control →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <MarketingFooter />
      <FloatingAssistantWidget />
    </div>
  );
}
