"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MessageSquare, X, Send, Sparkles, ArrowRight } from "lucide-react";

const QUICK_PROMPTS = [
  "DHA Phase 5 me 10 marla plot 2.5 cr tak",
  "Schedule site visit tomorrow 4 PM",
  "How do 4-rail guardrails work?",
];

function previewReply(query: string): string {
  const q = query.toLowerCase();
  if (q.includes("marla") || q.includes("dha") || q.includes("plot")) {
    return "Extracted -> location: 'DHA Phase 5', size: '10 Marla', max_price: 25,000,000 PKR. Grounded search ready in /conversations & /inventory.";
  }
  if (q.includes("visit") || q.includes("book") || q.includes("schedule")) {
    return "Booking pipeline assigns an available dealer, logs a BookingEvent revision, and issues a signed .ics calendar link.";
  }
  return "Rail 1 redacts PII & stops prompt injection, Rail 2 pins FastMCP tools by SHA-256, and Rail 4 prevents cross-tenant leaks.";
}

export function FloatingAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Salam! Test an OmniAxiom Roman Urdu or English inquiry below, or launch Mission Control.",
    },
  ]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { role: "user", text: trimmed },
      { role: "ai", text: previewReply(trimmed) },
    ]);
    setInput("");
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div className="w-80 sm:w-96 rounded-3xl bg-theme-elevated border border-theme-border shadow-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 border-b border-theme-border bg-theme-card flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-orange-600 text-white flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-text-primary">
                  OmniAxiom NLU Preview
                </div>
                <div className="text-[10px] text-emerald-500 font-mono">
                  Frontend Interactive Sandbox
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 space-y-2.5 max-h-64 overflow-y-auto text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-3 rounded-2xl leading-relaxed border ${
                  m.role === "ai"
                    ? "bg-orange-500/10 border-orange-500/25 text-text-primary"
                    : "bg-theme-secondary border-theme-border text-text-primary ml-6"
                }`}
              >
                {m.text}
              </div>
            ))}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => sendMessage(p)}
                  className="text-[10px] px-2.5 py-1 rounded-full border border-theme-border bg-theme-card hover:border-orange-500/50 text-text-secondary hover:text-text-primary transition cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 border-t border-theme-border bg-theme-card space-y-2"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type Roman Urdu or English query..."
                className="flex-1 px-3 py-2 rounded-full border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-orange-500"
              />
              <button
                type="submit"
                aria-label="Send test message"
                className="w-8 h-8 rounded-full bg-orange-600 hover:bg-orange-500 text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <Link
              href="/diagnostics"
              className="text-[11px] font-semibold text-orange-500 hover:underline flex items-center justify-center gap-1 pt-0.5"
            >
              <span>Open Full NLU Diagnostics</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close OmniAxiom assistant" : "Open OmniAxiom assistant"}
        className="w-13 h-13 p-3.5 rounded-full bg-orange-600 hover:bg-orange-500 text-white btn-glow-orange flex items-center justify-center cursor-pointer"
      >
        {open ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
      </button>
    </div>
  );
}
