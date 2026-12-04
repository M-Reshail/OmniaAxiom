"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "../../context/AppContext";
import { useMemoryMetrics } from "../../lib/api/memory/hooks";
import { useHealth } from "../../lib/api/health/hooks";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import { StatCard } from "../../components/common/StatCard";
import { CardSkeleton } from "../../components/common/Skeleton";
import {
  Cpu,
  Zap,
  Server,
  Activity,
  HardDrive,
  RefreshCw,
  Database,
  Radio,
} from "lucide-react";

export default function MonitoringPage() {
  const { setDemoMode, refreshBackendStatus } = useApp();
  const { data: health, isLoading: isHealthLoading, refetch: refetchHealth } = useHealth();
  const {
    data: memory,
    isLoading: isMemoryLoading,
    isError: isMemoryError,
    error: memoryError,
    refetch: refetchMemory,
  } = useMemoryMetrics();

  const handleRefresh = () => {
    refreshBackendStatus();
    refetchHealth();
    refetchMemory();
  };

  const memorySource = memory?.source || "Demo";

  const totalTokens = memory?.totalTokens ?? 271;
  const recentMsgTokens = memory?.tokensRecentMessages ?? 142;
  const prefTokens = memory?.tokensDurablePreferences ?? 84;
  const workflowTokens = memory?.tokensWorkflowState ?? 45;
  const latencyMs = memory?.retrievalLatencyMs ?? 14.2;
  const hits = memory?.preferenceHits ?? 18;
  const misses = memory?.preferenceMisses ?? 3;

  const tokenBudget = 2000;
  const pctAllocated = Math.min(100, Math.round((totalTokens / tokenBudget) * 100));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
              Telemetry & Subsystems
            </span>
            <SourceBadge status={memorySource} size="sm" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
            AI Inference & Hybrid Memory Diagnostics
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Real-time telemetry across the inference pipeline and hybrid context layers (Redis/PostgreSQL).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/diagnostics"
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-theme-border bg-theme-card hover:border-theme-accent text-text-primary flex items-center gap-1.5 transition shadow-sm"
          >
            <span>Inspect Buyer Memory</span>
          </Link>
          <button
            onClick={handleRefresh}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-theme-border bg-theme-card hover:border-theme-accent text-text-primary flex items-center gap-1.5 transition shadow-sm shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-theme-accent" />
            <span>Refresh All Telemetry</span>
          </button>
        </div>
      </div>

      {/* 4 Inference & Memory KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Context Assembly Latency"
          value={`${latencyMs.toFixed(1)} ms`}
          change="Hybrid Memory"
          changeType="positive"
          subtitle="Redis + Postgres Join"
          icon={Cpu}
          badge={memorySource}
        />
        <StatCard
          title="Total Allocated Tokens"
          value={`${totalTokens} tokens`}
          change={`${pctAllocated}% of budget`}
          changeType="neutral"
          subtitle="Budget: 2,000 Tokens"
          icon={HardDrive}
          badge={memorySource}
        />
        <StatCard
          title="Preference Hits"
          value={`${hits} hits`}
          change={`${misses} misses`}
          changeType="positive"
          subtitle="Durable Facts Recall"
          icon={Zap}
          badge={memorySource}
        />
        <StatCard
          title="Fast-Path Executions"
          value="Zero Cost"
          change="Deterministic FSM"
          changeType="positive"
          subtitle="Greeting, Ack, Ordinals"
          icon={Activity}
          badge="Demo"
        />
      </div>

      {/* Hybrid Memory Token Budget Allocation */}
      <div className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-theme-border pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-theme-accent" />
                <span>Hybrid Memory Layer Allocation</span>
              </h2>
              <SourceBadge status={memorySource} size="sm" />
            </div>
            <p className="text-xs text-text-secondary mt-0.5">
              Live token budgeting from <code>/api/v1/memory/metrics</code> across three context tiers.
            </p>
          </div>

          <div className="text-xs font-mono font-bold text-text-primary">
            {totalTokens} / {tokenBudget} Tokens ({pctAllocated}% Allocated)
          </div>
        </div>

        {isMemoryLoading ? (
          <CardSkeleton />
        ) : isMemoryError ? (
          <ErrorState
            title="Could Not Load Memory Telemetry"
            message={memoryError?.message}
            onRetry={() => refetchMemory()}
            onUseDemo={() => setDemoMode(true)}
          />
        ) : (
          <div className="space-y-3">
            {/* Stacked Progress Bar */}
            <div className="h-3 w-full bg-theme-secondary/40 rounded-full overflow-hidden flex">
              <div
                style={{ width: `${Math.max(4, (workflowTokens / tokenBudget) * 100)}%` }}
                className="bg-theme-accent h-full transition-all"
                title={`Workflow State: ${workflowTokens} tokens`}
              />
              <div
                style={{ width: `${Math.max(4, (recentMsgTokens / tokenBudget) * 100)}%` }}
                className="bg-theme-success h-full transition-all"
                title={`Recent Messages: ${recentMsgTokens} tokens`}
              />
              <div
                style={{ width: `${Math.max(4, (prefTokens / tokenBudget) * 100)}%` }}
                className="bg-theme-info h-full transition-all"
                title={`Durable Preferences: ${prefTokens} tokens`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="p-3.5 rounded-xl bg-theme-page border border-theme-border">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-theme-accent" />
                  <span className="font-bold text-text-primary">
                    1. Workflow State
                  </span>
                </div>
                <div className="text-[11px] text-text-secondary">
                  Storage: <b>PostgreSQL</b> (Session Critical)
                </div>
                <div className="text-xs font-bold font-mono text-text-primary mt-1">
                  {workflowTokens} tokens
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-theme-page border border-theme-border">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-theme-success" />
                  <span className="font-bold text-text-primary">
                    2. Short-Term Context
                  </span>
                </div>
                <div className="text-[11px] text-text-secondary">
                  Storage: <b>Redis (TTL: 24h)</b>
                </div>
                <div className="text-xs font-bold font-mono text-text-primary mt-1">
                  {recentMsgTokens} tokens
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-theme-page border border-theme-border">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-theme-info" />
                  <span className="font-bold text-text-primary">
                    3. Durable Facts
                  </span>
                </div>
                <div className="text-[11px] text-text-secondary">
                  Storage: <b>PostgreSQL JSONB</b> (User Lifetime)
                </div>
                <div className="text-xs font-bold font-mono text-text-primary mt-1">
                  {prefTokens} tokens
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Infrastructure Connectivity Matrix (Honest Status Reporting) */}
      <div className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
            <Server className="w-4 h-4 text-theme-accent" />
            <span>Infrastructure Connectivity Matrix</span>
          </h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Real health probes vs unexposed backend subsystems.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Tile 1: FastAPI Health (LIVE) */}
          <div className="p-3.5 rounded-xl border border-theme-border bg-theme-page flex items-center justify-between">
            <div>
              <div className="font-bold text-xs text-text-primary">
                FastAPI Engine
              </div>
              <div className="text-[10px] text-text-secondary font-mono">
                /health
              </div>
            </div>
            {health?.isHealthy ? (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-theme-success/15 text-theme-success border border-theme-success/30">
                <span className="w-1.5 h-1.5 rounded-full bg-theme-success animate-pulse" />
                Live 200 OK
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-theme-warning/15 text-theme-warning border border-theme-warning/30">
                Offline
              </span>
            )}
          </div>

          {/* Tile 2: PostgreSQL (Not exposed by backend) */}
          <div className="p-3.5 rounded-xl border border-theme-border bg-theme-page flex items-center justify-between">
            <div>
              <div className="font-bold text-xs text-text-primary">
                PostgreSQL DB
              </div>
              <div className="text-[10px] text-text-secondary font-mono">
                Database Pool
              </div>
            </div>
            <SourceBadge status="Not exposed by backend" size="sm" />
          </div>

          {/* Tile 3: Redis Cache (Not exposed by backend) */}
          <div className="p-3.5 rounded-xl border border-theme-border bg-theme-page flex items-center justify-between">
            <div>
              <div className="font-bold text-xs text-text-primary">
                Redis Subsystem
              </div>
              <div className="text-[10px] text-text-secondary font-mono">
                Debounce & Context
              </div>
            </div>
            <SourceBadge status="Not exposed by backend" size="sm" />
          </div>

          {/* Tile 4: WhatsApp Cloud API (Not exposed by backend) */}
          <div className="p-3.5 rounded-xl border border-theme-border bg-theme-page flex items-center justify-between">
            <div>
              <div className="font-bold text-xs text-text-primary">
                WhatsApp Cloud
              </div>
              <div className="text-[10px] text-text-secondary font-mono">
                Meta Webhook
              </div>
            </div>
            <SourceBadge status="Not exposed by backend" size="sm" />
          </div>

          {/* Tile 5: Qdrant Vector DB (Not exposed by backend) */}
          <div className="p-3.5 rounded-xl border border-theme-border bg-theme-page flex items-center justify-between">
            <div>
              <div className="font-bold text-xs text-text-primary">
                Qdrant Vector DB
              </div>
              <div className="text-[10px] text-text-secondary font-mono">
                Tool RAG
              </div>
            </div>
            <SourceBadge status="Not exposed by backend" size="sm" />
          </div>
        </div>
      </div>
    </div>
  );
}
