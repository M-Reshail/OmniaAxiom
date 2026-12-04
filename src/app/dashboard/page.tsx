"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "../../context/AppContext";
import { useAuth } from "../../context/AuthContext";
import { useDashboard } from "../../lib/api/dashboard/hooks";
import { useProperties } from "../../lib/api/properties/hooks";
import { useFields } from "../../lib/api/fields/hooks";
import { useMemoryMetrics } from "../../lib/api/memory/hooks";
import { StatCard } from "../../components/common/StatCard";
import { ConversationVolumeChart } from "../../components/dashboard/ConversationVolumeChart";
import { DomainBreakdownChart } from "../../components/dashboard/DomainBreakdownChart";
import { RecentActivityFeed } from "../../components/dashboard/RecentActivityFeed";
import { AgentStatusGrid } from "../../components/dashboard/AgentStatusGrid";
import { SourceBadge } from "../../components/common/SourceBadge";
import {
  Building2,
  Bot,
  MessageSquare,
  Zap,
  ArrowRight,
  Sparkles,
  PlusCircle,
  Layers,
  Globe,
} from "lucide-react";

export default function DashboardPage() {
  const { activeTenant, activeDomain } = useApp();
  const { isAuthenticated } = useAuth();
  const { data: dashboard } = useDashboard();
  const { data: properties = [] } = useProperties({ status: "all" });
  const { data: fields = [] } = useFields("real_estate", "property");
  const { data: memory } = useMemoryMetrics();

  const propertiesSource = properties[0]?.source || (isAuthenticated ? "Live" : "Demo");
  const fieldsSource = fields[0]?.source || (isAuthenticated ? "Live" : "Demo");
  const memorySource = memory?.source || (isAuthenticated ? "Live" : "Demo");

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-widest text-orange-500 font-mono">
              Platform Overview
            </span>
            <span className="text-text-secondary text-xs">•</span>
            <span className="text-xs text-text-secondary">
              Scope: {activeTenant.name} ({activeDomain})
            </span>
            <SourceBadge status={isAuthenticated ? "Live" : "Demo"} size="sm" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary font-urbanist">
            OmniAxiom Mission Control
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Centralized control plane for multi-tenant conversational AI agents
            and business workflows.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="px-3.5 py-2 rounded-full text-xs font-semibold border border-theme-border bg-theme-card hover:border-orange-500/40 text-text-primary flex items-center gap-1.5 transition"
          >
            <Globe className="w-3.5 h-3.5 text-text-secondary" />
            <span>Public Showcase</span>
          </Link>
          <Link
            href="/conversations"
            className="px-3.5 py-2 rounded-full text-xs font-semibold border border-theme-border bg-theme-card hover:border-orange-500/50 text-text-primary flex items-center gap-1.5 transition shadow-sm"
          >
            <MessageSquare className="w-3.5 h-3.5 text-orange-500" />
            <span>Open Conversations</span>
          </Link>
          <Link
            href="/inventory"
            className="px-4 py-2 rounded-full text-xs font-semibold bg-orange-600 hover:bg-orange-500 text-white flex items-center gap-1.5 transition btn-glow-orange"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Manage Inventory</span>
          </Link>
        </div>
      </div>

      {/* Product Vision Callout Banner */}
      <div className="theme-card p-5 rounded-2xl border-t border-t-orange-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full bg-orange-500/10 blur-3xl" />
        <div className="flex items-start gap-3.5 relative z-10">
          <div className="p-2.5 rounded-xl bg-orange-500/15 border border-orange-500/25 text-orange-500 shrink-0 mt-0.5">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-text-primary font-urbanist">
                Universal Conversational Automation (WhatsApp + Voice)
              </h2>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-orange-600 text-white font-mono font-semibold">
                Domain-Agnostic
              </span>
            </div>
            <p className="text-xs text-text-secondary mt-1 max-w-3xl leading-relaxed">
              Business owners and operators manage inventory, bookings, and
              orders conversationally in <b>Roman Urdu</b> and <b>English</b> via
              WhatsApp without touching complicated software. End-customers
              discover offerings and initiate purchases seamlessly 24/7.
            </p>
          </div>
        </div>

        <Link
          href="/domains"
          className="relative z-10 text-xs font-bold text-orange-500 hover:text-orange-400 hover:underline flex items-center gap-1 shrink-0"
        >
          <span>Explore Domains</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Tenant Property Inventory"
          value={`${properties.length} Listings`}
          change={propertiesSource === "Live" ? "PostgreSQL RLS" : "Demo Catalog"}
          changeType="positive"
          subtitle="Draft, Available, Reserved, Sold"
          icon={Building2}
          badge={propertiesSource}
        />
        <StatCard
          title="Dynamic Schema Fields"
          value={`${fields.length} Slots`}
          change={fieldsSource === "Live" ? "/api/v1/fields" : "Simulated"}
          changeType="neutral"
          subtitle="JSONB + System Attributes"
          icon={Layers}
          badge={fieldsSource}
        />
        <StatCard
          title="Memory Assembly Latency"
          value={memory ? `${memory.retrievalLatencyMs.toFixed(1)} ms` : "—"}
          change={memory ? `${memory.totalTokens} tokens` : "Hybrid Memory"}
          changeType="positive"
          subtitle="Redis + Postgres Context"
          icon={Zap}
          badge={memorySource}
        />
        <StatCard
          title="Monthly AI Turns"
          value={(dashboard?.monthlyConversations ?? 3020).toLocaleString()}
          change={`${dashboard?.activeAgentsCount ?? 4} Configured Agents`}
          changeType="neutral"
          subtitle="Aggregate not exposed by backend"
          icon={Bot}
          badge={dashboard?.source || "Demo"}
        />
      </div>

      {/* Row 2: Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ConversationVolumeChart />
        </div>
        <div className="lg:col-span-5">
          <DomainBreakdownChart />
        </div>
      </div>

      {/* Row 3: Recent Activity & Agent Status Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <RecentActivityFeed />
        </div>
        <div className="lg:col-span-6">
          <AgentStatusGrid />
        </div>
      </div>
    </div>
  );
}
