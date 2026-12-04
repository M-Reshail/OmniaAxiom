"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { OmniAxiomLogo } from "../common/OmniAxiomLogo";
import { ThemeToggle } from "../common/ThemeToggle";
import { useAuth } from "../../context/AuthContext";
import {
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  MessageCircle,
  Mic,
  Database,
  Building2,
  Boxes,
  Stethoscope,
  Car,
} from "lucide-react";

type MegaMenuKey = "platform" | "verticals" | null;

const PLATFORM_CARDS = [
  {
    title: "WhatsApp AI Agent",
    desc: "24/7 customer inquiry handling & dealer inventory automation",
    icon: MessageCircle,
    accent: "emerald",
    bullets: [
      "Roman Urdu & English NLU",
      "Voice note Whisper STT",
      "Live conversation inbox",
    ],
    cta: "OPEN CONVERSATIONS",
    href: "/conversations",
  },
  {
    title: "Voice & STT Pipeline",
    desc: "Three-tier inference engine with fine-tuned QLoRA fallback",
    icon: Mic,
    accent: "orange",
    bullets: [
      "Ollama SLM -> Groq -> Regex",
      "Sub-50ms hybrid memory",
      "Fail-closed 4-rail guardrails",
    ],
    cta: "INSPECT NLU STACK",
    href: "/diagnostics",
  },
  {
    title: "Schema & Inventory FSM",
    desc: "Zero-token deterministic catalog & calendar booking flows",
    icon: Database,
    accent: "violet",
    bullets: [
      "Dynamic JSONB entity fields",
      "Maker-checker approvals",
      "Signed .ics & Google Sync",
    ],
    cta: "MANAGE INVENTORY",
    href: "/inventory",
  },
] as const;

const VERTICAL_CARDS = [
  {
    title: "Real Estate Agencies",
    desc: "Plot/house buyer search, PKR Lac/Crore quoting & visit booking",
    icon: Building2,
    accent: "orange",
    bullets: [
      "Society, phase & marla extraction",
      "Dealer WhatsApp stock updates",
      "Automated viewing negotiation",
    ],
    cta: "LAUNCH WORKSPACE",
    href: "/dashboard",
  },
  {
    title: "Wholesale & Distribution",
    desc: "Dynamic SKU catalog lookup, bulk pricing & order approvals",
    icon: Boxes,
    accent: "emerald",
    bullets: [
      "Pluggable BaseDomain contract",
      "Custom field schema builder",
      "Approval audit queues",
    ],
    cta: "CONFIGURE SCHEMA",
    href: "/domains",
  },
  {
    title: "Clinics & Automotive",
    desc: "Appointment scheduling, triage intake & showroom inquiries",
    icon: Stethoscope,
    accent: "violet",
    bullets: [
      "Calendar conflict resolution",
      "Multi-tenant PostgreSQL RLS",
      "Persistent customer recall",
    ],
    cta: "EXPLORE CALENDARS",
    href: "/calendar",
  },
] as const;

const accentClassMap = {
  orange: {
    icon: "text-orange-500",
    dot: "bg-orange-500",
    btn: "bg-orange-500/10 border-orange-500/30 text-orange-500 hover:bg-orange-500/20",
  },
  emerald: {
    icon: "text-emerald-500",
    dot: "bg-emerald-500",
    btn: "bg-emerald-500/10 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20",
  },
  violet: {
    icon: "text-violet-400",
    dot: "bg-violet-400",
    btn: "bg-violet-500/10 border-violet-500/30 text-violet-400 hover:bg-violet-500/20",
  },
};

export function MarketingNavbar() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const [openMenu, setOpenMenu] = useState<MegaMenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<MegaMenuKey>("platform");
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const cards = openMenu === "verticals" ? VERTICAL_CARDS : PLATFORM_CARDS;

  return (
    <header
      ref={navRef}
      onMouseLeave={() => setOpenMenu(null)}
      style={{ backgroundColor: "rgb(var(--bg-page-rgb) / 0.88)" }}
      className="fixed top-0 inset-x-0 z-50 h-[66px] border-b border-theme-border backdrop-blur-md transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="shrink-0 focus:outline-none">
          <OmniAxiomLogo size="md" />
        </Link>

        {/* Center Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          <Link
            href="/"
            className={`py-1.5 px-4 text-sm rounded-full transition-colors ${
              pathname === "/"
                ? "text-text-primary font-semibold bg-theme-secondary/60"
                : "text-text-secondary hover:text-text-primary hover:bg-theme-secondary/40"
            }`}
          >
            Home
          </Link>

          <button
            type="button"
            onMouseEnter={() => setOpenMenu("platform")}
            onClick={() => setOpenMenu((prev) => (prev === "platform" ? null : "platform"))}
            aria-expanded={openMenu === "platform"}
            className={`py-1.5 px-4 text-sm rounded-full transition-colors flex items-center gap-1 cursor-pointer ${
              openMenu === "platform"
                ? "text-text-primary bg-theme-secondary/60 font-medium"
                : "text-text-secondary hover:text-text-primary hover:bg-theme-secondary/40"
            }`}
          >
            <span>Platform</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                openMenu === "platform" ? "rotate-180 text-orange-500" : ""
              }`}
            />
          </button>

          <button
            type="button"
            onMouseEnter={() => setOpenMenu("verticals")}
            onClick={() => setOpenMenu((prev) => (prev === "verticals" ? null : "verticals"))}
            aria-expanded={openMenu === "verticals"}
            className={`py-1.5 px-4 text-sm rounded-full transition-colors flex items-center gap-1 cursor-pointer ${
              openMenu === "verticals"
                ? "text-text-primary bg-theme-secondary/60 font-medium"
                : "text-text-secondary hover:text-text-primary hover:bg-theme-secondary/40"
            }`}
          >
            <span>Verticals</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                openMenu === "verticals" ? "rotate-180 text-orange-500" : ""
              }`}
            />
          </button>

          <Link
            href="/pricing"
            className={`py-1.5 px-4 text-sm rounded-full transition-colors ${
              pathname === "/pricing"
                ? "text-text-primary font-semibold bg-theme-secondary/60"
                : "text-text-secondary hover:text-text-primary hover:bg-theme-secondary/40"
            }`}
          >
            Pricing
          </Link>

          <Link
            href="/#scale"
            className="py-1.5 px-4 text-sm text-text-secondary hover:text-text-primary hover:bg-theme-secondary/40 rounded-full transition-colors"
          >
            Architecture
          </Link>

          <Link
            href="/contact"
            className={`py-1.5 px-4 text-sm rounded-full transition-colors ${
              pathname === "/contact"
                ? "text-text-primary font-semibold bg-theme-secondary/60"
                : "text-text-secondary hover:text-text-primary hover:bg-theme-secondary/40"
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Right Controls: Theme Circle + Grouped Action Capsule */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <ThemeToggle variant="circle" />

          <div className="flex items-center gap-1 p-1 rounded-full border border-theme-border bg-theme-card">
            <Link
              href={isAuthenticated ? "/dashboard" : "/login"}
              className="text-sm text-text-secondary hover:text-text-primary transition-colors px-4 py-1.5 rounded-full font-medium"
            >
              {isAuthenticated ? "Dashboard" : "Sign In"}
            </Link>
            <Link
              href={isAuthenticated ? "/dashboard" : "/register"}
              className="text-sm py-1.5 px-5 bg-orange-600 hover:bg-orange-500 text-white rounded-full transition-all font-semibold shadow-[0_0_16px_rgba(234,88,12,0.3)]"
            >
              {isAuthenticated ? "Mission Control" : "Start Free"}
            </Link>
          </div>
        </div>

        {/* Tablet & Mobile Controls (< 1024px) */}
        <div className="flex lg:hidden items-center gap-2">
          <ThemeToggle variant="circle" />
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="w-9 h-9 rounded-xl border border-theme-border bg-theme-card text-text-primary flex items-center justify-center hover:border-orange-500/40 transition cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Desktop Mega-Menu Dropdown Overlay */}
      {openMenu && (
        <div
          style={{ backgroundColor: "rgb(var(--bg-elevated-rgb) / 0.98)" }}
          className="hidden lg:block absolute top-[66px] inset-x-0 border-b border-theme-border backdrop-blur-xl shadow-2xl"
        >
          <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-12 gap-6 items-stretch">
            {/* Summary Intro Column */}
            <div className="col-span-3 theme-card rounded-2xl p-6 flex flex-col justify-between border-r border-theme-border">
              <div>
                <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-orange-500/15 text-orange-500 border border-orange-500/25 mb-4">
                  {openMenu === "verticals" ? "INDUSTRY PLUGINS" : "OMNIAXIOM SUITE"}
                </span>
                <h3 className="text-xl font-bold text-text-primary font-urbanist mb-2">
                  {openMenu === "verticals" ? "Domain Verticals" : "Conversational Core"}
                </h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {openMenu === "verticals"
                    ? "Deploy pluggable domain manifests without touching core AI orchestration or database tables."
                    : "Unify bilingual customer discovery, zero-token dealer operations, and fail-closed safety guardrails."}
                </p>
              </div>
              <div className="pt-4 mt-6 border-t border-theme-border">
                <Link
                  href="/dashboard"
                  className="text-xs font-bold text-orange-500 hover:text-orange-400 inline-flex items-center gap-1.5 group"
                >
                  <span>Open Live Control Plane</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* 3 Interactive Feature Cards */}
            <div className="col-span-9 grid grid-cols-3 gap-5">
              {cards.map((item) => {
                const Icon = item.icon;
                const styles = accentClassMap[item.accent];
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="theme-card rounded-2xl p-5 flex flex-col justify-between hover:border-orange-500/40 transition-all duration-200 group"
                  >
                    <div>
                      <div className="flex items-center gap-2.5 mb-2">
                        <Icon className={`w-5 h-5 ${styles.icon} shrink-0`} />
                        <h4 className="font-bold text-base text-text-primary font-urbanist">
                          {item.title}
                        </h4>
                      </div>
                      <p className="text-xs text-text-secondary mb-4 leading-relaxed">
                        {item.desc}
                      </p>
                      <ul className="space-y-2 mb-5">
                        {item.bullets.map((b) => (
                          <li
                            key={b}
                            className="flex items-center gap-2 text-xs text-text-secondary"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${styles.dot} shrink-0`} />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="pt-3 border-t border-theme-border">
                      <span
                        className={`w-full py-2 px-3 rounded-full border text-[11px] font-mono font-bold tracking-wider flex items-center justify-center gap-1.5 transition-colors ${styles.btn}`}
                      >
                        <span>{item.cta}</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile & Tablet Slide-Over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] h-screen bg-theme-elevated border-l border-theme-border flex flex-col justify-between p-5 shadow-2xl overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <OmniAxiomLogo size="md" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close drawer"
                  className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1 text-sm font-medium">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl hover:bg-theme-secondary/50 text-text-primary"
                >
                  Home
                </Link>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setMobileSection((s) => (s === "platform" ? null : "platform"))
                    }
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-theme-secondary/50 text-text-primary"
                  >
                    <span>Platform</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        mobileSection === "platform" ? "rotate-180 text-orange-500" : ""
                      }`}
                    />
                  </button>
                  {mobileSection === "platform" && (
                    <div className="pl-4 py-1 space-y-1 text-xs text-text-secondary">
                      {PLATFORM_CARDS.map((c) => (
                        <Link
                          key={c.href}
                          href={c.href}
                          onClick={() => setMobileOpen(false)}
                          className="block py-1.5 px-3 rounded-lg hover:text-orange-500"
                        >
                          {c.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setMobileSection((s) => (s === "verticals" ? null : "verticals"))
                    }
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-theme-secondary/50 text-text-primary"
                  >
                    <span>Verticals</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        mobileSection === "verticals" ? "rotate-180 text-orange-500" : ""
                      }`}
                    />
                  </button>
                  {mobileSection === "verticals" && (
                    <div className="pl-4 py-1 space-y-1 text-xs text-text-secondary">
                      {VERTICAL_CARDS.map((c) => (
                        <Link
                          key={c.title}
                          href={c.href}
                          onClick={() => setMobileOpen(false)}
                          className="block py-1.5 px-3 rounded-lg hover:text-orange-500"
                        >
                          {c.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  href="/pricing"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl hover:bg-theme-secondary/50 text-text-primary"
                >
                  Pricing
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl hover:bg-theme-secondary/50 text-text-primary"
                >
                  Mission Control
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl hover:bg-theme-secondary/50 text-text-primary"
                >
                  Contact
                </Link>
              </div>
            </div>

            <div className="pt-6 border-t border-theme-border space-y-2.5">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center py-2.5 rounded-full text-sm font-semibold text-text-primary hover:bg-theme-secondary/40 transition"
              >
                Sign In
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="w-full py-3 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-semibold text-sm flex items-center justify-center gap-2 btn-glow-orange"
              >
                <span>Open Mission Control</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
