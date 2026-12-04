import React from "react";
import Link from "next/link";
import { OmniAxiomLogo } from "../common/OmniAxiomLogo";
import { ArrowRight, Globe, Terminal, ShieldCheck, MessageSquare } from "lucide-react";

const FOOTER_GROUPS = [
  {
    title: "WHATSAPP ENGINE",
    links: [
      { label: "Live Conversations", href: "/conversations" },
      { label: "WhatsApp Channels", href: "/channels" },
      { label: "AI Agents", href: "/agents" },
      { label: "Activity Audit Logs", href: "/activity" },
    ],
  },
  {
    title: "DATA & SCHEMA",
    links: [
      { label: "Inventory Catalog", href: "/inventory" },
      { label: "Domain Schema Builder", href: "/domains" },
      { label: "Knowledge Base", href: "/documents" },
      { label: "Maker-Checker Queue", href: "/approvals" },
    ],
  },
  {
    title: "SCHEDULING & OPS",
    links: [
      { label: "Site Visits", href: "/visits" },
      { label: "Calendar & .ics Sync", href: "/calendar" },
      { label: "Memory Monitoring", href: "/monitoring" },
      { label: "NLU Diagnostics", href: "/diagnostics" },
    ],
  },
  {
    title: "PLATFORM & ACCESS",
    links: [
      { label: "Mission Control", href: "/dashboard" },
      { label: "Tenant Management", href: "/tenants" },
      { label: "Team & Roles", href: "/team" },
      { label: "Workspace Settings", href: "/settings" },
    ],
  },
  {
    title: "PLANS & ONBOARDING",
    links: [
      { label: "Interactive Pricing", href: "/pricing" },
      { label: "Register Agency", href: "/register" },
      { label: "Owner Sign In", href: "/login" },
      { label: "Book Architecture Demo", href: "/contact" },
    ],
  },
  {
    title: "ARCHITECTURE",
    links: [
      { label: "Problem Overview", href: "/#problem" },
      { label: "Bilingual Simulator", href: "/#solution" },
      { label: "5-Step Pipeline", href: "/#how-it-works" },
      { label: "Scale Telemetry", href: "/#scale" },
    ],
  },
  {
    title: "SECURITY & RLS",
    links: [
      { label: "4-Rail Guardrails", href: "/#why-choose-us" },
      { label: "PostgreSQL RLS Scoping", href: "/tenants" },
      { label: "HMAC Calendar Links", href: "/calendar" },
      { label: "Support & Help", href: "/contact" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="w-full bg-theme-elevated border-t border-theme-border pt-20 pb-12 px-6 sm:px-10 lg:px-16 xl:px-24 relative overflow-hidden z-10">
      <div className="max-w-7xl mx-auto space-y-16 relative z-10">
        {/* Top Banner Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-12 border-b border-theme-border">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-3xl sm:text-4xl font-urbanist font-extrabold tracking-tight text-text-primary leading-tight">
              Autonomous operations,{" "}
              <span className="text-orange-500">unlocked.</span>
            </h2>
            <p className="text-sm text-text-secondary">
              Scale customer engagement and multi-tenant workflows with deterministic Conversational AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-semibold text-sm flex items-center gap-2 btn-glow-orange"
            >
              <span>Open Mission Control</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="px-6 py-3 rounded-full theme-card hover:border-orange-500/40 text-text-primary font-semibold text-sm transition"
            >
              Book a Demo
            </Link>
          </div>
        </div>

        {/* Typographic Watermark Behind Link Matrix */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <span className="text-[64px] sm:text-[104px] lg:text-[140px] font-urbanist font-black tracking-[0.16em] text-text-primary opacity-[0.035] whitespace-nowrap">
              OMNIAXIOM
            </span>
          </div>

          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-8 lg:gap-10">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title} className="space-y-3.5">
                <h4 className="text-xs font-bold uppercase tracking-widest text-orange-500 font-mono">
                  {group.title}
                </h4>
                <ul className="space-y-2.5 text-sm text-text-secondary">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="hover:text-text-primary transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* 8th Grid Cell: Quick Platform Endpoints */}
            <div className="space-y-3.5">
              <h4 className="text-xs font-bold uppercase tracking-widest text-orange-500 font-mono">
                SYSTEM INTERFACES
              </h4>
              <div className="flex flex-wrap gap-2.5 pt-1">
                {[
                  { href: "/dashboard", icon: Globe, label: "Control Plane" },
                  { href: "/diagnostics", icon: Terminal, label: "NLU Diagnostics" },
                  { href: "/conversations", icon: MessageSquare, label: "Inbox" },
                  { href: "/approvals", icon: ShieldCheck, label: "Guardrails & Approvals" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      title={item.label}
                      aria-label={item.label}
                      className="w-10 h-10 rounded-xl theme-card flex items-center justify-center text-text-secondary hover:text-orange-500 hover:border-orange-500/40 transition"
                    >
                      <Icon className="w-4 h-4" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-8 border-t border-theme-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-secondary">
          <OmniAxiomLogo size="sm" />
          <p>Copyright 2026 © OmniAxiom. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}
