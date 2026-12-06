"use client";

import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import {
  useUserPreference,
  useDeleteUserPreference,
  useConversationSummaries,
} from "../../lib/api/memory/hooks";
import { useExtractIntent } from "../../lib/api/intent/hooks";
import { UIExtractionResult } from "../../lib/api/intent/schema";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import { Modal } from "../../components/common/Modal";
import {
  BrainCircuit,
  Search,
  Trash2,
  MessageSquare,
  Sparkles,
  Clock,
  CheckCircle2,
  Terminal,
  Phone,
  Play,
} from "lucide-react";

const SAMPLE_PHONES = ["+923001234567", "+923337654321", "+923458899001"];

const SAMPLE_PROMPTS = [
  "DHA Phase 5 me 10 marla plot chahiye 2.5 cr tak",
  "5 marla plot Bahria Town mein add karo, demand 1.5 crore",
  "1 Kanal villa Phase 6 with gas and electricity",
];

export default function DiagnosticsPage() {
  const { activeTenant, setDemoMode } = useApp();
  const { showToast } = useToast();

  // Memory Lookup State
  const [phoneInput, setPhoneInput] = useState("+923001234567");
  const [activeLookupPhone, setActiveLookupPhone] = useState("+923001234567");
  const [confirmDeactivateOpen, setConfirmDeactivateOpen] = useState(false);

  const {
    data: preferenceData,
    isLoading: isPrefLoading,
    isError: isPrefError,
    error: prefError,
    refetch: refetchPref,
  } = useUserPreference(activeTenant.id, activeLookupPhone);

  const {
    data: summariesData,
    isLoading: isSummariesLoading,
    isError: isSummariesError,
    error: summariesError,
    refetch: refetchSummaries,
  } = useConversationSummaries(activeTenant.id, activeLookupPhone, 10);

  const deletePrefMutation = useDeleteUserPreference();

  // Intent Sandbox State
  const [intentText, setIntentText] = useState(SAMPLE_PROMPTS[0]);
  const [intentDomain, setIntentDomain] = useState("real_estate");
  const [intentProvider, setIntentProvider] = useState<"" | "ollama" | "groq">("");
  const [extractionResult, setExtractionResult] = useState<UIExtractionResult | null>(null);
  const extractMutation = useExtractIntent();

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim()) return;
    setActiveLookupPhone(phoneInput.trim());
  };

  const handleDeactivatePreference = async () => {
    try {
      await deletePrefMutation.mutateAsync({
        tenantId: activeTenant.id,
        phone: activeLookupPhone,
      });
      showToast({
        type: "success",
        title: "Preference Deactivated",
        message: `Soft-deleted durable preference for ${activeLookupPhone}.`,
      });
      setConfirmDeactivateOpen(false);
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Deactivation Failed",
        message: err?.message || "Could not deactivate user preference.",
      });
    }
  };

  const handleRunExtraction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!intentText.trim()) return;
    try {
      const res = await extractMutation.mutateAsync({
        text: intentText.trim(),
        domain: intentDomain,
        provider: intentProvider || null,
      });
      setExtractionResult(res);
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Extraction Failed",
        message: err?.message || "Intent endpoint is not mounted on backend.",
      });
    }
  };

  const memorySource = preferenceData?.source || "Demo";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
            Memory & NLU Inspector
          </span>
          <SourceBadge status={memorySource} size="sm" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
          Diagnostics, Buyer Memory & SLM Playground
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Inspect durable buyer preferences and archived conversation summaries via{" "}
          <code>/api/v1/memory/*</code>, and test Roman Urdu parameter extraction.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Live Memory Lookup & Summaries */}
        <div className="lg:col-span-7 space-y-5">
          {/* Phone Lookup Card */}
          <div className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-theme-border pb-3">
              <div>
                <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-theme-accent" />
                  <span>Buyer Memory & Summaries Lookup</span>
                </h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Scoped to tenant <code>{activeTenant.name}</code>
                </p>
              </div>
              <SourceBadge status={memorySource} size="sm" />
            </div>

            <form onSubmit={handleLookupSubmit} className="flex flex-col sm:flex-row gap-2 text-xs">
              <div className="relative flex-1">
                <Phone className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="+923001234567"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary font-mono focus:outline-none focus:border-theme-accent"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-theme-accent text-white font-semibold hover:opacity-90 flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Lookup Phone</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-text-secondary">Quick test numbers:</span>
              {SAMPLE_PHONES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPhoneInput(p);
                    setActiveLookupPhone(p);
                  }}
                  className={`px-2 py-0.5 rounded-md font-mono border transition ${
                    activeLookupPhone === p
                      ? "bg-theme-accent/15 border-theme-accent text-theme-accent font-semibold"
                      : "bg-theme-page border-theme-border text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Active Durable Preference */}
            <div className="p-4 rounded-xl border border-theme-border bg-theme-page space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                  Durable User Preference
                </span>
                {preferenceData?.preference && (
                  <button
                    type="button"
                    onClick={() => setConfirmDeactivateOpen(true)}
                    className="px-2.5 py-1 rounded-lg border border-theme-danger/40 bg-theme-danger/10 text-theme-danger hover:bg-theme-danger/20 text-[11px] font-semibold flex items-center gap-1 transition"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Deactivate</span>
                  </button>
                )}
              </div>

              {isPrefLoading ? (
                <div className="text-xs text-text-secondary">Loading preference...</div>
              ) : isPrefError ? (
                <ErrorState
                  title="Preference Lookup Failed"
                  message={prefError?.message}
                  onRetry={() => refetchPref()}
                  onUseDemo={() => setDemoMode(true)}
                />
              ) : preferenceData?.preference ? (
                <div className="space-y-2 text-xs">
                  <p className="font-medium text-text-primary leading-relaxed">
                    &ldquo;{preferenceData.preference}&rdquo;
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-text-secondary font-mono">
                    {preferenceData.confidence !== null && preferenceData.confidence !== undefined && (
                      <span>Confidence: {(preferenceData.confidence * 100).toFixed(0)}%</span>
                    )}
                    {preferenceData.extracted_from && (
                      <span>Source Conv: {preferenceData.extracted_from}</span>
                    )}
                    {preferenceData.last_updated && (
                      <span>
                        Updated: {new Date(preferenceData.last_updated).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-text-secondary">
                  {preferenceData?.message || "No active durable preference stored for this sender."}
                </div>
              )}
            </div>

            {/* Archived Conversation Summaries */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                  Archived Conversation Summaries ({summariesData?.summaries.length ?? 0})
                </span>
              </div>

              {isSummariesLoading ? (
                <div className="text-xs text-text-secondary">Loading archived summaries...</div>
              ) : isSummariesError ? (
                <ErrorState
                  title="Summaries Lookup Failed"
                  message={summariesError?.message}
                  onRetry={() => refetchSummaries()}
                  onUseDemo={() => setDemoMode(true)}
                />
              ) : !summariesData?.summaries.length ? (
                <div className="p-4 rounded-xl border border-dashed border-theme-border text-xs text-text-secondary text-center">
                  No archived conversation summaries found for <code>{activeLookupPhone}</code>.
                </div>
              ) : (
                <div className="space-y-2">
                  {summariesData.summaries.map((s) => (
                    <div
                      key={s.id}
                      className="p-3.5 rounded-xl border border-theme-border bg-theme-page space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] text-text-secondary font-mono">
                        <span className="flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 text-theme-accent" />
                          <span>{s.turn_count} turns</span>
                        </span>
                        {s.created_at && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{new Date(s.created_at).toLocaleString()}</span>
                          </span>
                        )}
                      </div>
                      <p className="text-text-primary leading-relaxed">{s.summary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Roman Urdu Intent Extraction Playground */}
        <div className="lg:col-span-5 p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4 h-fit">
          <div className="flex items-center justify-between border-b border-theme-border pb-3">
            <div>
              <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                <Terminal className="w-4 h-4 text-theme-accent" />
                <span>SLM Intent Extraction Sandbox</span>
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">
                Target contract: <code>POST /api/v1/intent/extract</code>
              </p>
            </div>
            <SourceBadge status="Not exposed by backend" size="sm" />
          </div>

          <div className="p-3 rounded-xl border border-theme-border bg-theme-secondary/20 text-[11px] text-text-secondary leading-relaxed">
            <strong>Note:</strong> <code>intent.py</code> is unmounted in backend <code>main</code>{" "}
            and removed as dead code in Phase 2 (<code>A11</code>), so this playground runs against
            the local Roman Urdu simulation adapter unless enabled via{" "}
            <code>NEXT_PUBLIC_USE_MOCK_INTENT=false</code>.
          </div>

          <form onSubmit={handleRunExtraction} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Roman Urdu / English Query
              </label>
              <textarea
                rows={3}
                value={intentText}
                onChange={(e) => setIntentText(e.target.value)}
                placeholder="Type a WhatsApp-style buyer or dealer message..."
                className="w-full px-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
              />
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {SAMPLE_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIntentText(prompt)}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-theme-page border border-theme-border text-text-secondary hover:text-theme-accent hover:border-theme-accent transition truncate max-w-[220px]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-text-primary mb-1">Domain</label>
                <select
                  value={intentDomain}
                  onChange={(e) => setIntentDomain(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
                >
                  <option value="real_estate">real_estate</option>
                  <option value="wholesale">wholesale</option>
                  <option value="healthcare">healthcare</option>
                  <option value="automotive">automotive</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-text-primary mb-1">
                  Provider Override
                </label>
                <select
                  value={intentProvider}
                  onChange={(e) => setIntentProvider(e.target.value as "" | "ollama" | "groq")}
                  className="w-full px-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
                >
                  <option value="">Auto (Primary + Fallback)</option>
                  <option value="ollama">Ollama Local</option>
                  <option value="groq">Groq Cloud</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={extractMutation.isPending}
              className="w-full py-2.5 rounded-xl bg-theme-accent text-white font-semibold hover:opacity-90 flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{extractMutation.isPending ? "Extracting..." : "Run Extraction"}</span>
            </button>
          </form>

          {extractionResult && (
            <div className="p-4 rounded-xl border border-theme-border bg-theme-page space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-text-primary flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-theme-accent" />
                  <span>Extracted Parameters</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-theme-success">
                    {extractionResult.latency_ms.toFixed(1)} ms ({extractionResult.provider})
                  </span>
                  <SourceBadge status={extractionResult.source} size="sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div className="p-2 rounded-lg bg-theme-card border border-theme-border">
                  <div className="text-text-secondary text-[10px]">action</div>
                  <div className="font-bold text-theme-accent">{extractionResult.action}</div>
                </div>
                <div className="p-2 rounded-lg bg-theme-card border border-theme-border">
                  <div className="text-text-secondary text-[10px]">target_entity</div>
                  <div className="font-bold text-text-primary">
                    {extractionResult.target_entity || "N/A"}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase text-text-secondary mb-1">
                  Structured Filters JSON
                </div>
                <pre className="p-3 rounded-lg bg-theme-card border border-theme-border font-mono text-[11px] text-text-primary overflow-x-auto">
                  {JSON.stringify(extractionResult.filters, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Confirm Deactivate Preference Modal */}
      <Modal
        isOpen={confirmDeactivateOpen}
        onClose={() => setConfirmDeactivateOpen(false)}
        title="Deactivate User Memory Preference"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          <p className="text-text-secondary leading-relaxed">
            Soft-delete active durable memory preference for{" "}
            <code className="font-mono text-text-primary">{activeLookupPhone}</code>? Future
            conversations will no longer recall this stored preference.
          </p>
          <div className="flex justify-end gap-2 pt-2 border-t border-theme-border">
            <button
              type="button"
              onClick={() => setConfirmDeactivateOpen(false)}
              className="px-3.5 py-2 rounded-lg border border-theme-border font-semibold text-text-primary hover:bg-theme-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeactivatePreference}
              disabled={deletePrefMutation.isPending}
              className="px-4 py-2 rounded-lg bg-theme-danger text-white font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {deletePrefMutation.isPending ? "Deactivating..." : "Deactivate"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
