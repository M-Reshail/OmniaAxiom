"use client";

import React, { useState } from "react";
import { useActivity } from "../../lib/api/activity/hooks";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import { TableSkeleton } from "../../components/common/Skeleton";
import {
  Activity,
  Search,
  CheckCircle2,
  AlertTriangle,
  Info,
  Clock,
  Layers,
} from "lucide-react";

export default function ActivityPage() {
  const { data: logs = [], isLoading, isError, error, refetch } = useActivity();
  const [filterType, setFilterType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLogs = logs.filter((log) => {
    const matchesFilter =
      filterType === "all" || log.event_type === filterType;

    const matchesSearch =
      log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.domain.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="w-4 h-4 text-theme-success" />;
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-theme-warning" />;
      default:
        return <Info className="w-4 h-4 text-theme-info" />;
    }
  };

  const sourceStatus = logs[0]?.source || "Demo";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
            Audit Trail & Security
          </span>
          <SourceBadge status={sourceStatus} size="sm" />
          <SourceBadge status="Not exposed by backend" size="sm" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
          Platform Activity & Transaction Logs
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Complete transparent log of all WhatsApp inbound commands, AI
          intent extractions, MCP tool calls, and database updates.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl border border-theme-border bg-theme-card shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by description or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {["all", "whatsapp_message", "listing_created", "order_placed", "visit_booked"].map(
            (t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                  filterType === t
                    ? "bg-theme-accent text-white"
                    : "bg-theme-page border border-theme-border text-text-secondary hover:text-text-primary"
                }`}
              >
                {t === "all" ? "All Events" : t.replace("_", " ")}
              </button>
            )
          )}
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <ErrorState
          title="Could Not Load Activity Logs"
          message={error?.message}
          onRetry={() => refetch()}
        />
      ) : (
        /* Activity List */
        <div className="rounded-2xl border border-theme-border bg-theme-card shadow-sm divide-y divide-theme-border/60 overflow-hidden">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-text-secondary">
              No matching activity events found.
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-theme-secondary/20 transition flex items-start gap-4 text-xs">
                <div className="mt-0.5 shrink-0">{getStatusIcon(log.status)}</div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-text-primary">
                        {log.actor} ({log.actor_role})
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-theme-secondary font-mono text-[10px] text-text-secondary border border-theme-border">
                        {log.domain}
                      </span>
                    </div>

                    <span className="text-[11px] font-mono text-text-secondary flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />
                      {log.timestamp}
                    </span>
                  </div>

                  <p className="text-text-primary text-xs leading-relaxed font-medium">
                    {log.description}
                  </p>

                  {log.payload_summary && (
                    <div className="mt-2 p-2 rounded-lg bg-theme-page border border-theme-border font-mono text-[11px] text-text-secondary truncate">
                      {log.payload_summary}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
