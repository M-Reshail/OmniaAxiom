"use client";

import React from "react";
import { useAgents } from "../../lib/api/agents/hooks";
import { SourceBadge } from "../common/SourceBadge";
import { ErrorState } from "../common/ErrorState";
import { Skeleton } from "../common/Skeleton";
import { Bot, Zap } from "lucide-react";

export function AgentStatusGrid() {
  const { data: agents = [], isLoading, isError, error, refetch } = useAgents();

  if (isLoading) {
    return (
      <div className="p-4 sm:p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-16 rounded-full" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Failed to Load Agents"
        message={error?.message}
        onRetry={() => refetch()}
      />
    );
  }

  const sourceStatus = agents[0]?.source || "Demo";

  return (
    <div className="theme-card p-5 rounded-2xl space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-orange-500" />
          <h3 className="text-sm font-bold text-text-primary font-urbanist">
            Active Multi-Tenant AI Agents
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <SourceBadge status={sourceStatus} size="sm" />
          <span className="text-[11px] text-text-secondary">{agents.length} Deployed</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="p-3 rounded-xl border border-theme-border bg-theme-page/60 hover:border-theme-accent/50 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-text-primary truncate">
                  {agent.name}
                </span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${agent.status === "active"
                      ? "bg-theme-success/15 text-theme-success border-theme-success/30"
                      : "bg-theme-secondary text-text-secondary border-theme-border"
                    }`}
                >
                  {agent.status}
                </span>
              </div>

              <div className="text-[11px] text-text-secondary">
                {agent.role} · <b>{agent.domain}</b>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-theme-border/60 flex items-center justify-between text-[10px] font-mono text-text-secondary">
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-theme-accent" />
                Accuracy {(agent.accuracy_rate * 100).toFixed(1)}%
              </span>
              <span>
                {agent.messages_processed.toLocaleString()} turns
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
