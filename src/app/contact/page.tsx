"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MarketingNavbar } from "../../components/marketing/MarketingNavbar";
import { MarketingFooter } from "../../components/marketing/MarketingFooter";
import { FloatingAssistantWidget } from "../../components/marketing/FloatingAssistantWidget";
import { useToast } from "../../context/ToastContext";
import {
  Send,
  CheckCircle2,
  ShieldCheck,
  MessageSquare,
  CalendarDays,
  ArrowRight,
} from "lucide-react";

export default function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [vertical, setVertical] = useState("real_estate");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      showToast({
        type: "error",
        title: "Missing required fields",
        message: "Please enter your name and work email address.",
      });
      return;
    }
    setSubmitted(true);
    showToast({
      type: "success",
      title: "Request recorded (Frontend Preview)",
      message: `Thanks ${name.trim()} — onboarding details prepared for ${vertical}.`,
    });
  };

  return (
    <div className="min-h-screen bg-theme-page text-text-primary flex flex-col">
      <MarketingNavbar />

      <main className="flex-1 pt-28 pb-24 px-4 sm:px-6 md:px-12 lg:px-20">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Guidance */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-orange-500">
                ARCHITECTURE WALKTHROUGH
              </span>
              <h1 className="text-4xl sm:text-5xl font-urbanist font-extrabold tracking-tight text-text-primary mt-2">
                Deploy OmniAxiom for your organization
              </h1>
              <p className="text-sm text-text-secondary mt-3 leading-relaxed">
                Schedule a guided walkthrough of our bilingual Roman Urdu/English NLU stack, PostgreSQL RLS tenant isolation, and WhatsApp Business API onboarding.
              </p>
            </div>

            <div className="space-y-3.5 text-sm">
              {[
                {
                  icon: MessageSquare,
                  text: "Zero-training dealer inventory FSM over WhatsApp",
                },
                {
                  icon: CalendarDays,
                  text: "Signed RFC 5545 .ics invites & Google Calendar sync",
                },
                {
                  icon: ShieldCheck,
                  text: "4-rail fail-closed guardrails & SHA-256 tool pinning",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.text} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-500/10 border border-orange-500/25 text-orange-500 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-text-primary font-medium">{item.text}</span>
                  </div>
                );
              })}
            </div>

            <div className="theme-card rounded-2xl p-5 space-y-2 text-xs">
              <div className="font-bold text-text-primary">Want to test immediately?</div>
              <p className="text-text-secondary">
                Launch the live interactive Demo Workspace or register your agency owner account directly.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 text-orange-500 font-semibold hover:underline pt-1"
              >
                <span>Create Owner Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7 theme-card rounded-3xl p-7 sm:p-9 border-t border-t-orange-500/30">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h2 className="text-2xl font-urbanist font-bold text-text-primary">
                  Demo Request Captured
                </h2>
                <p className="text-sm text-text-secondary max-w-md mx-auto">
                  This contact form operates in standalone frontend preview mode. You can jump straight into creating a live tenant or testing the dashboard now.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link
                    href="/dashboard"
                    className="px-6 py-3 rounded-full bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold btn-glow-orange"
                  >
                    Open Mission Control
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-3 rounded-full border border-theme-border text-xs font-semibold text-text-primary cursor-pointer"
                  >
                    Submit Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Muhammad Usman"
                      className="w-full px-4 py-2.5 rounded-xl border border-theme-border bg-theme-page text-text-primary text-xs focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1.5">
                      Organization / Agency
                    </label>
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Apex Real Estate"
                      className="w-full px-4 py-2.5 rounded-xl border border-theme-border bg-theme-page text-text-primary text-xs focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1.5">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@agency.example"
                      className="w-full px-4 py-2.5 rounded-xl border border-theme-border bg-theme-page text-text-primary text-xs focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1.5">
                      Target Business Vertical
                    </label>
                    <select
                      value={vertical}
                      onChange={(e) => setVertical(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-theme-border bg-theme-page text-text-primary text-xs focus:outline-none focus:border-orange-500"
                    >
                      <option value="real_estate">Real Estate & Housing</option>
                      <option value="wholesale">Wholesale & B2B</option>
                      <option value="healthcare">Clinics & Healthcare</option>
                      <option value="automotive">Automotive Dealership</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text-primary mb-1.5">
                    Workflow & Integration Notes
                  </label>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share your WhatsApp volume, inventory size, or Ollama/Groq deployment goals..."
                    className="w-full px-4 py-2.5 rounded-xl border border-theme-border bg-theme-page text-text-primary text-xs focus:outline-none focus:border-orange-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-semibold text-sm flex items-center justify-center gap-2 btn-glow-orange cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Request Architecture Walkthrough</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <MarketingFooter />
      <FloatingAssistantWidget />
    </div>
  );
}
