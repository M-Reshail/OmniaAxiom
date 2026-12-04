"use client";

import React from "react";
import { useActivity } from "../../lib/api/activity/hooks";
import { SourceBadge } from "../common/SourceBadge";
import { Skeleton } from "../common/Skeleton";
import { ErrorState } from "../common/ErrorState";
import { Activity, Clock, CheckCircle2, AlertTriangle, Info } from "lucide-react";

export function RecentActivityFeed() {
  const { data: activities = [], isLoading, isError, error, refetch } = useActivity();

  const getIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="w-3.5 h-3.5 text-theme-success" />;
      case "warning":
        return <AlertTriangle className="w-3.5 h-3.5 text-theme-warning" />;
      default:
        return <Info className="w-3.5 h-3.5 text-theme-info" />;
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 sm:p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="space-y-3 pt-1">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Failed to Load Activity"
        message={error?.message}
        onRetry={() => refetch()}
      />
    );
  }

  const sourceStatus = activities[0]?.source || "Demo";

  return (
    <div className="theme-card p-5 rounded-2xl space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-orange-500" />
          <h3 className="text-sm font-bold text-text-primary font-urbanist">
            Recent Platform Activity
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <SourceBadge status={sourceStatus} size="sm" />
          <span className="text-[11px] text-text-secondary">Audit Stream</span>
        </div>
      </div>

      <div className="divide-y divide-theme-border/60">
        {activities.slice(0, 5).map((act) => (
          <div key={act.id} className="py-2.5 flex items-start gap-3 text-xs">
            <div className="mt-0.5 shrink-0">{getIcon(act.status)}</div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-text-primary truncate">
                  {act.actor} ({act.actor_role})
                </span>
                <span className="text-[10px] text-text-secondary font-mono flex items-center gap-1 shrink-0">
                  <Clock className="w-2.5 h-2.5" />
                  {act.timestamp}
                </span>
              </div>
              <p className="text-text-secondary text-[11px] mt-0.5 leading-relaxed">
                {act.description}
              </p>
              {act.payload_summary && (
                <div className="text-[10px] text-theme-accent mt-1 font-mono truncate">
                  Payload: {act.payload_summary}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
