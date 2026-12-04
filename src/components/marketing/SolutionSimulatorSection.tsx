"use client";

import React, { useEffect, useState } from "react";
import { ScrollReveal } from "../common/ScrollReveal";
import {
  Zap,
  Mic,
  TrendingUp,
  ShieldCheck,
  MessageSquare,
  Phone,
  Volume2,
  VolumeX,
  PhoneOff,
  RotateCcw,
  CalendarCheck2,
  CheckCheck,
} from "lucide-react";

type SimTab = "whatsapp" | "voice";

const FEATURES = [
  { icon: Zap, label: "Instant Bilingual WhatsApp & Voice Replies" },
  { icon: Mic, label: "Groq Whisper Voice Note Transcription (Roman Urdu + EN)" },
  { icon: TrendingUp, label: "Hybrid SQL + Qdrant Semantic Inventory Discovery" },
  { icon: ShieldCheck, label: "Four-Rail Fail-Closed Security & RLS Tenant Isolation" },
];

const WHATSAPP_SCRIPT = [
  {
    sender: "buyer",
    text: "Assalam o Alaikum, DHA Phase 5 me 10 marla plot chahiye 2.5 crore tak.",
    time: "14:42",
  },
  {
    sender: "ai",
    text: "Walaikum Assalam! DHA Phase 5 ke 3 verified available 10-Marla plots mile hain (PKR 2.35 Cr – 2.48 Cr). Kya aap kal visit schedule karna chahenge?",
    time: "14:42",
  },
  {
    sender: "buyer",
    text: "Haan ji, kal shaam 4 baje option #1 dikha dein.",
    time: "14:43",
  },
  {
    sender: "ai",
    text: "Done! Dealer Usman assign ho gaye hain. Kal 4:00 PM ka visit confirmed hai aur .ics calendar invite bhej diya gaya hai.",
    time: "14:43",
  },
];

const VOICE_SCRIPT = [
  {
    speaker: "OMNIAXIOM VOICE AI",
    role: "ai",
    text: "Hello! Welcome to Apex Real Estate on OmniAxiom. Are you looking for a residential plot or home today?",
  },
  {
    speaker: "BUYER (AUDIO STT)",
    role: "buyer",
    text: "Yes, DHA Phase 5 mein 10 marla plot chahiye under 2.5 crore budget.",
  },
  {
    speaker: "OMNIAXIOM VOICE AI",
    role: "ai",
    text: "Found 3 grounded matches in your budget via Qdrant & PostgreSQL. Booking your site visit for tomorrow at 4 PM and sending a calendar invite now.",
  },
];

const EQ_HEIGHTS = [38, 72, 95, 56, 84, 42, 92, 68, 46, 88, 60, 78, 50, 86, 40];

export function SolutionSimulatorSection() {
  const [activeTab, setActiveTab] = useState<SimTab>("whatsapp");
  const [visibleSteps, setVisibleSteps] = useState(4);
  const [callSeconds, setCallSeconds] = useState(14);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(true);
  const [callEnded, setCallEnded] = useState(false);

  // Subtle live timer when on voice simulation tab
  useEffect(() => {
    if (activeTab !== "voice" || callEnded) return;
    const id = setInterval(() => {
      setCallSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [activeTab, callEnded]);

  const replayScenario = () => {
    setCallEnded(false);
    setCallSeconds(1);
    setVisibleSteps(1);
  };

  useEffect(() => {
    if (visibleSteps >= 4) return;
    const id = setTimeout(() => setVisibleSteps((s) => s + 1), 650);
    return () => clearTimeout(id);
  }, [visibleSteps]);

  const formattedTimer = `00:${String(callSeconds % 60).padStart(2, "0")}`;

  return (
    <section
      id="solution"
      className="py-24 px-4 md:px-16 lg:px-24 bg-theme-page text-text-primary relative overflow-hidden border-t border-theme-border"
    >
      {/* Ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 -left-48 w-96 h-96 bg-orange-600/10 rounded-full blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1/4 -right-48 w-96 h-96 bg-blue-600/5 rounded-full blur-[130px]"
      />

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center relative z-10">
        {/* Left Feature Narrative & Response Bar */}
        <div className="lg:col-span-6 space-y-8">
          <ScrollReveal>
            <span className="inline-block text-xs font-mono font-bold uppercase tracking-[0.2em] text-orange-500 mb-3">
              UNIFIED AUTOMATION SUITE
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-urbanist font-bold tracking-tight text-text-primary">
              Meet OmniAxiom
            </h2>
            <p className="text-sm sm:text-base text-text-secondary mt-3 leading-relaxed max-w-xl">
              An asymmetric conversational AI platform engineered to automate customer search, dealer inventory FSM updates, and site-visit calendar scheduling 24/7.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={80} className="space-y-4">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3.5 group">
                  <div className="w-9 h-9 rounded-full bg-orange-500/10 border border-orange-500/25 flex items-center justify-center text-orange-500 group-hover:scale-105 transition-transform shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm sm:text-base font-medium text-text-primary">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </ScrollReveal>

          {/* Response Time Comparison Card */}
          <ScrollReveal delay={140}>
            <div className="p-6 theme-card rounded-2xl space-y-4">
              <h4 className="text-xs font-mono font-bold text-text-secondary uppercase tracking-widest">
                Average Lead Response Time
              </h4>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-text-secondary font-medium">Manual Agency Team</span>
                    <span className="text-text-secondary font-mono font-semibold">42 hours</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-theme-secondary overflow-hidden">
                    <div className="h-full w-[78%] rounded-full bg-zinc-500/70" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-orange-500 font-bold">OmniAxiom AI</span>
                    <span className="text-orange-500 font-mono font-bold">1.5 seconds</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-theme-secondary overflow-hidden">
                    <div className="h-full w-[14%] rounded-full bg-gradient-to-r from-orange-500 to-amber-500 shadow-[0_0_10px_rgba(234,88,12,0.5)]" />
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={200}>
            <div className="inline-flex items-center px-4 py-2.5 rounded-xl bg-orange-500/10 border border-orange-500/25 text-xs sm:text-sm font-medium text-orange-500">
              No manual portal entry. No hallucinated prices.
            </div>
          </ScrollReveal>
        </div>

        {/* Right Interactive Dual-Channel Simulator */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <ScrollReveal delay={100} className="w-full flex flex-col items-center">
            {/* Switcher Tabs + Replay */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
              <div className="inline-flex items-center p-1 rounded-full theme-card border border-theme-border">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("whatsapp");
                    setVisibleSteps(4);
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === "whatsapp"
                      ? "bg-orange-600 text-white shadow-[0_0_14px_rgba(234,88,12,0.35)]"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("voice");
                    setCallEnded(false);
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === "voice"
                      ? "bg-orange-600 text-white shadow-[0_0_14px_rgba(234,88,12,0.35)]"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>AI Voice Agent</span>
                </button>
              </div>

              <button
                type="button"
                onClick={replayScenario}
                className="p-2 rounded-full theme-card hover:border-orange-500/40 text-text-secondary hover:text-orange-500 transition cursor-pointer"
                title="Replay flow"
                aria-label="Replay simulation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Phone Shell */}
            <div className="relative w-full max-w-sm h-[520px] bg-theme-elevated border border-theme-border rounded-[32px] shadow-2xl overflow-hidden flex flex-col">
              {activeTab === "whatsapp" ? (
                <>
                  {/* Chat Top Bar */}
                  <div className="px-5 py-3.5 border-b border-theme-border flex items-center justify-between bg-theme-card">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-orange-600/20 border border-orange-500/40 text-orange-500 flex items-center justify-center text-xs font-bold">
                        US
                      </div>
                      <div>
                        <h3 className="font-bold text-text-primary text-sm leading-tight">
                          Usman (Buyer)
                        </h3>
                        <span className="text-[11px] text-emerald-500 font-medium flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          WhatsApp Cloud • Bilingual NLU
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-theme-secondary text-text-secondary border border-theme-border">
                      LIVE FSM
                    </span>
                  </div>

                  {/* Chat Thread */}
                  <div className="flex-1 p-4 space-y-3 overflow-y-auto flex flex-col">
                    <div className="self-center text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-theme-secondary/60 text-text-secondary">
                      TODAY • RLS TENANT SCOPED
                    </div>

                    {WHATSAPP_SCRIPT.slice(0, visibleSteps).map((msg, i) => (
                      <div
                        key={i}
                        className={`max-w-[86%] rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed border backdrop-blur-sm transition-all ${
                          msg.sender === "ai"
                            ? "self-start bg-orange-500/10 border-orange-500/25 text-text-primary rounded-tl-none"
                            : "self-end bg-theme-secondary border-theme-border text-text-primary rounded-tr-none"
                        }`}
                      >
                        <div
                          className={`text-[10px] font-mono font-bold uppercase tracking-wider mb-1 ${
                            msg.sender === "ai" ? "text-orange-500" : "text-text-secondary"
                          }`}
                        >
                          {msg.sender === "ai" ? "OmniAxiom AI" : "Buyer (Roman Urdu)"}
                        </div>
                        <p>{msg.text}</p>
                        <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-text-secondary font-mono">
                          <span>{msg.time}</span>
                          {msg.sender === "ai" && (
                            <CheckCheck className="w-3 h-3 text-emerald-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Bottom Booking Outcome Toast */}
                  <div className="p-3.5 border-t border-theme-border bg-theme-card flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 flex items-center justify-center shrink-0">
                      <CalendarCheck2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-text-primary truncate">
                        Visit Booked via WhatsApp
                      </h4>
                      <p className="text-[11px] text-text-secondary truncate">
                        BookingEvent logged & HMAC .ics invite issued
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Voice Status Top */}
                  <div className="px-5 py-3.5 border-b border-theme-border flex items-center justify-between bg-theme-card text-xs font-mono">
                    <span className="flex items-center gap-1.5 font-bold">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          callEnded ? "bg-red-500" : "bg-emerald-500 animate-pulse"
                        }`}
                      />
                      <span className={callEnded ? "text-red-400" : "text-emerald-500"}>
                        {callEnded ? "CALL ENDED." : "CONNECTED."}
                      </span>
                    </span>
                    <span className="text-text-secondary">{formattedTimer}</span>
                  </div>

                  {/* Caller + Equalizer */}
                  <div className="px-5 pt-5 pb-3 flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-full bg-theme-secondary border border-theme-border flex items-center justify-center text-lg font-bold text-text-primary mb-2">
                      KA
                    </div>
                    <h4 className="font-bold text-text-primary text-sm">
                      Kamran Ali
                    </h4>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-text-secondary mt-0.5">
                      Lahore Prime Estates Lead
                    </span>

                    {/* Animated Waveform */}
                    <div className="h-10 flex items-center justify-center gap-1 mt-3">
                      {EQ_HEIGHTS.map((h, i) => (
                        <span
                          key={i}
                          className={`w-1 rounded-full transition-all ${
                            callEnded || isMuted ? "bg-zinc-600 h-1.5" : "bg-orange-500 animate-eq-bar"
                          }`}
                          style={{
                            height: callEnded || isMuted ? "6px" : `${Math.max(18, Math.round(h * 0.36))}px`,
                            animationDelay: `${i * 75}ms`,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Transcript Area */}
                  <div className="flex-1 px-4 pb-3 space-y-2.5 overflow-y-auto">
                    {VOICE_SCRIPT.map((turn, i) => (
                      <div
                        key={i}
                        className={`rounded-2xl p-3 text-xs leading-relaxed border ${
                          turn.role === "ai"
                            ? "bg-orange-500/10 border-orange-500/25 text-text-primary"
                            : "bg-theme-secondary/60 border-theme-border text-text-secondary"
                        }`}
                      >
                        <div
                          className={`text-[10px] font-mono font-bold mb-1 ${
                            turn.role === "ai" ? "text-orange-500" : "text-text-secondary"
                          }`}
                        >
                          {turn.speaker}
                        </div>
                        <p>{turn.text}</p>
                      </div>
                    ))}
                  </div>

                  {/* Voice Call Controls Dock */}
                  <div className="px-5 py-3.5 border-t border-theme-border bg-theme-card flex items-center justify-center gap-4">
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
                      className={`w-10 h-10 rounded-full border flex items-center justify-center transition cursor-pointer ${
                        isMuted
                          ? "bg-orange-500/20 border-orange-500/50 text-orange-500"
                          : "bg-theme-secondary border-theme-border text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsSpeaker((s) => !s)}
                      aria-label={isSpeaker ? "Mute speaker" : "Unmute speaker"}
                      className="w-10 h-10 rounded-full border border-theme-border bg-theme-secondary text-text-secondary hover:text-text-primary flex items-center justify-center transition cursor-pointer"
                    >
                      {isSpeaker ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (callEnded) {
                          setCallEnded(false);
                          setCallSeconds(1);
                        } else {
                          setCallEnded(true);
                        }
                      }}
                      aria-label={callEnded ? "Restart demo call" : "End demo call"}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition cursor-pointer text-white ${
                        callEnded
                          ? "bg-emerald-600 hover:bg-emerald-500"
                          : "bg-red-600 hover:bg-red-500"
                      }`}
                    >
                      {callEnded ? <RotateCcw className="w-4 h-4" /> : <PhoneOff className="w-4 h-4" />}
                    </button>
                  </div>
                </>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
