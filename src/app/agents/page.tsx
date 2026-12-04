"use client";

import React, { useState } from "react";
import { useAgents } from "../../lib/api/agents/hooks";
import { UIAgentItem } from "../../lib/api/agents/schema";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import { TableSkeleton } from "../../components/common/Skeleton";
import { Modal } from "../../components/common/Modal";
import {
  Bot,
  Zap,
  MessageSquare,
  Cpu,
  Layers,
  CheckCircle2,
} from "lucide-react";

export default function AgentsPage() {
  const { data: agents = [], isLoading, isError, error, refetch } = useAgents();
  const [selectedAgent, setSelectedAgent] = useState<UIAgentItem | null>(null);
  const [domainFilter, setDomainFilter] = useState<string>("all");

  const filteredAgents = agents.filter(
    (a) => domainFilter === "all" || a.domain === domainFilter
  );

  const sourceStatus = agents[0]?.source || "Demo";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
            Operational Intelligence
          </span>
          <SourceBadge status={sourceStatus} size="sm" />
          <SourceBadge status="Not exposed by backend" size="sm" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
          Autonomous AI Agents & Execution Engines
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          OmniAxiom pairs asymmetric agent personas: high-entropy conversational
          SLMs for customers, and zero-cost deterministic FSMs for transactional
          operators.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {["all", "real_estate", "wholesale", "healthcare", "automotive"].map((tab) => (
          <button
            key={tab}
            onClick={() => setDomainFilter(tab)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              domainFilter === tab
                ? "bg-theme-accent text-white shadow-sm"
                : "bg-theme-card border border-theme-border text-text-secondary hover:text-text-primary"
            }`}
          >
            {tab === "all" ? "All Agents" : tab.replace("_", " ").toUpperCase()}
          </button>
        ))}
      </div>

      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : isError ? (
        <ErrorState
          title="Failed to Load AI Agents"
          message={error?.message}
          onRetry={() => refetch()}
        />
      ) : (
        /* Agent Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAgents.map((agent) => (
            <div
              key={agent.id}
              className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-xs hover:border-theme-accent/50 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-theme-accent/15 text-theme-accent flex items-center justify-center font-bold text-sm shrink-0 border border-theme-accent/30">
                      <Bot className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-text-primary">
                        {agent.name}
                      </h3>
                      <div className="text-xs text-text-secondary font-medium">
                        {agent.role}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      agent.status === "active"
                        ? "bg-theme-success/15 text-theme-success border-theme-success/30"
                        : "bg-theme-secondary text-text-secondary border-theme-border"
                    }`}
                  >
                    {agent.status}
                  </span>
                </div>

                <p className="text-xs text-text-secondary mt-3 leading-relaxed">
                  {agent.description}
                </p>

                <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-theme-border/60 text-xs text-text-secondary font-mono">
                  <div className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-text-secondary" />
                    <span>Domain: <b>{agent.domain}</b></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-theme-accent" />
                    <span>Accuracy: {(agent.accuracy_rate * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-theme-border/60 flex items-center justify-between text-xs">
                <span className="font-mono text-text-secondary text-[11px]">
                  {agent.messages_processed.toLocaleString()} turns processed
                </span>

                <button
                  onClick={() => setSelectedAgent(agent)}
                  className="px-3 py-1 rounded-lg border border-theme-border text-text-primary hover:bg-theme-secondary text-xs font-semibold transition"
                >
                  Inspect Agent
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inspect Agent Modal */}
      <Modal
        isOpen={Boolean(selectedAgent)}
        onClose={() => setSelectedAgent(null)}
        title={selectedAgent?.name || "Agent Persona"}
      >
        {selectedAgent && (
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-xl border border-theme-border bg-theme-secondary/20">
              <div className="font-bold text-text-primary text-sm mb-1">
                {selectedAgent.role}
              </div>
              <p className="text-text-secondary leading-relaxed">
                {selectedAgent.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg border border-theme-border bg-theme-page">
                <div className="text-[10px] text-text-secondary uppercase">
                  Language Processing
                </div>
                <div className="text-xs font-bold text-text-primary mt-1">
                  {selectedAgent.languages.join(", ")}
                </div>
              </div>

              <div className="p-3 rounded-lg border border-theme-border bg-theme-page">
                <div className="text-[10px] text-text-secondary uppercase">
                  Execution Model
                </div>
                <div className="text-xs font-bold text-text-primary mt-1">
                  Ollama Local Q4 + Groq Fallback
                </div>
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setSelectedAgent(null)}
                className="px-4 py-1.5 rounded-lg border border-theme-border text-xs font-semibold text-text-primary hover:bg-theme-secondary"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
