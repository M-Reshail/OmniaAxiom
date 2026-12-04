"use client";

import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import { SourceBadge } from "../common/SourceBadge";
import { useDashboard } from "../../lib/api/dashboard/hooks";

const DOMAIN_COLORS = ["#EA580C", "#22C55E", "#3B82F6", "#8B5CF6"];

export function DomainBreakdownChart() {
  const { data: dashboard } = useDashboard();
  const chartData = (dashboard?.domainBreakdown || []).map((item, idx) => ({
    name: item.domain,
    value: item.percentage,
    threads: item.activeThreads,
    color: DOMAIN_COLORS[idx % DOMAIN_COLORS.length],
  }));

  return (
    <div className="theme-card p-5 rounded-2xl space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-text-primary font-urbanist">
            Multi-Domain Workload Distribution
          </h3>
          <p className="text-xs text-text-secondary">
            Active and preview domain verticals on the OmniAxiom engine
          </p>
        </div>
        <SourceBadge status={dashboard?.source || "Demo"} size="sm" />
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
        <div className="h-48 w-48 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                innerRadius={50}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border)",
                  borderRadius: "12px",
                  fontSize: "12px",
                  color: "var(--text-primary)",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="space-y-2 flex-1 text-xs">
          {chartData.map((d) => (
            <div
              key={d.name}
              className="flex items-center justify-between p-2 rounded-xl bg-theme-secondary/20 border border-theme-border/60"
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: d.color }}
                />
                <span className="font-medium text-text-primary">{d.name}</span>
              </div>
              <span className="font-bold font-mono text-text-secondary">
                {d.value}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
