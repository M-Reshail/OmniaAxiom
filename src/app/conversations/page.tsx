"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "../../context/AppContext";
import { useConversations } from "../../lib/api/conversations/hooks";
import { useUserPreference, useConversationSummaries } from "../../lib/api/memory/hooks";
import { UIConversationThread, MessageItem } from "../../lib/api/conversations/schema";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import { Skeleton } from "../../components/common/Skeleton";
import {
  MessageSquare,
  Search,
  Send,
  Phone,
  BrainCircuit,
  ArrowUpRight,
} from "lucide-react";

export default function ConversationsPage() {
  const { activeTenant } = useApp();
  const { data: initialThreads = [], isLoading, isError, error, refetch } = useConversations();
  const [localThreads, setLocalThreads] = useState<UIConversationThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>("");
  const [replyText, setReplyText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const threads = localThreads.length > 0 ? localThreads : initialThreads;
  const activeThread =
    threads.find((t) => t.id === activeThreadId) || threads[0] || null;

  const normalizedLookupPhone = activeThread?.sender_phone
    ? activeThread.sender_phone.replace(/\s+/g, "")
    : "";

  const { data: prefData, isLoading: isPrefLoading } = useUserPreference(
    activeTenant.id,
    normalizedLookupPhone
  );
  const { data: summaryData } = useConversationSummaries(
    activeTenant.id,
    normalizedLookupPhone,
    3
  );

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeThread) return;

    const newMsg: MessageItem = {
      id: `m-${Date.now()}`,
      sender: "agent",
      sender_name: "Human Operator (Takeover)",
      text: replyText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      language: "Roman Urdu",
    };

    const updated = threads.map((t) => {
      if (t.id === activeThread.id) {
        return {
          ...t,
          status: "escalated" as const,
          last_message: replyText,
          messages: [...t.messages, newMsg],
        };
      }
      return t;
    });

    setLocalThreads(updated);
    setReplyText("");
  };

  const filteredThreads = threads.filter(
    (t) =>
      t.sender_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.sender_phone.includes(searchQuery) ||
      t.last_message.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sourceStatus = threads[0]?.source || "Demo";

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
              Omnichannel Messaging Core
            </span>
            <SourceBadge status={sourceStatus} size="sm" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
            WhatsApp Live Conversations & SLM Inspector
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Real-time conversational streaming over WhatsApp Cloud API with
            bilingual extraction in Roman Urdu & English.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-text-secondary bg-theme-secondary/40 border border-theme-border px-3 py-1 rounded-xl">
            Webhook: <code>/api/v1/webhooks/whatsapp</code>
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[580px]">
          <div className="lg:col-span-4 p-4 border border-theme-border bg-theme-card rounded-2xl space-y-3">
            <Skeleton className="h-8 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-8 p-4 border border-theme-border bg-theme-card rounded-2xl">
            <Skeleton className="h-full w-full rounded-xl" />
          </div>
        </div>
      ) : isError ? (
        <ErrorState
          title="Could Not Load Conversations"
          message={error?.message}
          onRetry={() => refetch()}
        />
      ) : !activeThread ? (
        <div className="p-12 text-center text-text-secondary">No conversations available.</div>
      ) : (
        /* Main Split Interface */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[calc(100vh-210px)] min-h-[580px]">
          {/* Left Column: Conversation Threads List (4 cols) */}
          <div className="lg:col-span-4 rounded-2xl border border-theme-border bg-theme-card shadow-sm flex flex-col overflow-hidden">
            {/* Search box */}
            <div className="p-3 border-b border-theme-border">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search phone, name, content..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-theme-page border border-theme-border text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-theme-accent"
                />
              </div>
            </div>

            {/* Threads List */}
            <div className="flex-1 overflow-y-auto divide-y divide-theme-border/60">
              {filteredThreads.map((thread) => {
                const isSelected = thread.id === activeThread.id;

                return (
                  <button
                    key={thread.id}
                    onClick={() => setActiveThreadId(thread.id)}
                    className={`w-full text-left p-3.5 transition flex items-start gap-3 ${
                      isSelected
                        ? "bg-theme-secondary/40 border-l-4 border-l-theme-accent"
                        : "hover:bg-theme-secondary/20"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-theme-secondary text-text-primary font-bold flex items-center justify-center shrink-0 border border-theme-border text-xs">
                      {thread.sender_name.slice(0, 2).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="font-bold text-xs text-text-primary truncate">
                          {thread.sender_name}
                        </span>
                        <span className="text-[10px] text-text-secondary shrink-0 font-mono">
                          {thread.last_activity}
                        </span>
                      </div>

                      <div className="text-[11px] text-text-secondary font-mono flex items-center gap-1 mb-1">
                        <Phone className="w-2.5 h-2.5" />
                        <span>{thread.sender_phone}</span>
                      </div>

                      <p className="text-xs text-text-secondary line-clamp-1">
                        {thread.last_message}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center Column: Chat Messages Viewport (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm flex flex-col overflow-hidden">
            {/* Chat Header */}
            <div className="p-3 border-b border-theme-border bg-theme-card/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-theme-secondary text-text-primary font-bold flex items-center justify-center text-xs">
                  {activeThread.sender_name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-xs text-text-primary">
                    {activeThread.sender_name}
                  </h3>
                  <div className="text-[10px] text-text-secondary font-mono">
                    {activeThread.sender_phone} · Domain: <b>{activeThread.domain}</b>
                  </div>
                </div>
              </div>

              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-theme-secondary text-text-secondary border-theme-border">
                {activeThread.status}
              </span>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-theme-page/40">
              {activeThread.messages.map((msg) => {
                const isUser = msg.sender === "user";

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? "items-start" : "items-end"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-3 text-xs shadow-xs space-y-1 ${
                        isUser
                          ? "bg-theme-card text-text-primary border border-theme-border rounded-tl-xs"
                          : "bg-theme-accent text-white rounded-tr-xs"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 text-[10px] opacity-75 font-mono">
                        <span>{isUser ? activeThread.sender_name : "OmniAxiom Agent"}</span>
                        <span>{msg.timestamp}</span>
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    </div>
                    {msg.extracted_intent && (
                      <span className="text-[10px] font-mono text-theme-accent mt-0.5 px-1">
                        intent: {msg.extracted_intent}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Reply Input Box */}
            <form onSubmit={handleSendReply} className="p-3 border-t border-theme-border bg-theme-card space-y-1.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Simulate operator reply (local preview only)..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl text-xs bg-theme-page border border-theme-border text-text-primary focus:outline-none focus:border-theme-accent"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-theme-accent text-white hover:opacity-90 transition shadow-sm shrink-0 flex items-center gap-1.5 text-xs font-semibold"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Simulate</span>
                </button>
              </div>
              <div className="text-[10px] text-text-secondary">
                Conversations stream &amp; manual reply REST endpoints are not exposed by backend yet; replies update local preview state only.
              </div>
            </form>
          </div>

          {/* Right Column: SLM & Memory Inspector (3 cols) */}
          <div className="lg:col-span-3 rounded-2xl border border-theme-border bg-theme-card shadow-sm p-4 space-y-4 overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-theme-border pb-2.5">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-theme-accent" />
                <h3 className="font-bold text-xs text-text-primary">
                  Context Inspector
                </h3>
              </div>
              <SourceBadge status={prefData?.source || "Demo"} size="sm" />
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[10px] font-bold text-text-secondary uppercase block mb-1">
                  Active Domain Strategy
                </span>
                <div className="p-2.5 rounded-xl bg-theme-page border border-theme-border font-mono text-[11px] text-text-primary">
                  domain: {activeThread.domain}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold text-text-secondary uppercase block mb-1">
                  Contact Channel
                </span>
                <div className="p-2.5 rounded-xl bg-theme-page border border-theme-border space-y-1">
                  <div className="font-mono text-text-primary">{activeThread.sender_phone}</div>
                  <div className="text-[10px] text-text-secondary">E.164 Normalized WhatsApp</div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold text-text-secondary uppercase">
                    Durable Preference
                  </span>
                  <Link
                    href="/diagnostics"
                    className="text-[10px] text-theme-accent font-semibold hover:underline flex items-center gap-0.5"
                  >
                    <span>Diagnostics</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
                <div className="p-2.5 rounded-xl bg-theme-secondary/20 border border-theme-border text-text-primary text-[11px] leading-relaxed">
                  {isPrefLoading
                    ? "Loading buyer memory..."
                    : prefData?.preference
                    ? `“${prefData.preference}”`
                    : "No stored preference for this contact."}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold text-text-secondary uppercase block mb-1">
                  Archived Summaries ({summaryData?.summaries.length ?? 0})
                </span>
                {summaryData?.summaries && summaryData.summaries.length > 0 ? (
                  <div className="space-y-2">
                    {summaryData.summaries.map((s) => (
                      <div
                        key={s.id}
                        className="p-2.5 rounded-xl bg-theme-page border border-theme-border text-[11px] text-text-secondary leading-relaxed"
                      >
                        <div className="font-mono text-[10px] text-theme-accent mb-0.5">
                          {s.turn_count} turns
                        </div>
                        {s.summary}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-theme-page border border-theme-border text-[11px] text-text-secondary">
                    No archived summaries found.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
