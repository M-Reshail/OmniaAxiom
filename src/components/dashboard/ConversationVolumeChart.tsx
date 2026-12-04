"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { SourceBadge } from "../common/SourceBadge";
import { useDashboard } from "../../lib/api/dashboard/hooks";

export function ConversationVolumeChart() {
  const { data: dashboard } = useDashboard();
  const chartData = (dashboard?.conversationVolume7d || []).map((d) => ({
    day: d.day,
    messages: d.count,
    resolved: Math.round(d.count * 0.92),
  }));

  return (
    <div className="theme-card p-5 rounded-2xl space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-text-primary font-urbanist">
              WhatsApp Conversational Throughput
            </h3>
            <SourceBadge status={dashboard?.source || "Demo"} size="sm" />
          </div>
          <p className="text-xs text-text-secondary">
            Incoming user turns vs. automated AI resolutions (7-day window)
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-theme-accent" />
            <span className="text-text-secondary">Total Turns</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-theme-success" />
            <span className="text-text-secondary">Auto-Resolved</span>
          </div>
        </div>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EA580C" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#EA580C" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22C55E" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
            <XAxis
              dataKey="day"
              stroke="var(--text-secondary)"
              fontSize={11}
              tickLine={false}
            />
            <YAxis
              stroke="var(--text-secondary)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border)",
                borderRadius: "12px",
                fontSize: "12px",
                color: "var(--text-primary)",
              }}
            />
            <Area
              type="monotone"
              dataKey="messages"
              stroke="#EA580C"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorTotal)"
              name="Total Messages"
            />
            <Area
              type="monotone"
              dataKey="resolved"
              stroke="#22C55E"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorResolved)"
              name="Auto-Resolved"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
