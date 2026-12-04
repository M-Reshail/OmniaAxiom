import React from "react";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  subtitle?: string;
  icon?: LucideIcon;
  badge?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  change,
  changeType = "positive",
  subtitle,
  icon: Icon,
  badge,
  className = "",
}: StatCardProps) {
  return (
    <div
      className={`theme-card relative overflow-hidden p-5 rounded-2xl border-t border-t-orange-500/20 hover:border-orange-500/40 transition-all duration-300 group ${className}`}
    >
      <div className="pointer-events-none absolute -bottom-10 -right-10 w-28 h-28 rounded-full bg-orange-500/5 blur-2xl group-hover:bg-orange-500/15 transition-colors duration-500" />
      <div className="flex items-center justify-between mb-2.5 relative z-10">
        <span className="text-[11px] font-bold text-text-secondary tracking-wider uppercase font-mono">
          {title}
        </span>
        {Icon && (
          <div className="p-2 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-500 group-hover:scale-105 transition-transform duration-200">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2 relative z-10">
        <span className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight font-urbanist">
          {value}
        </span>
        {badge && (
          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-theme-secondary text-text-primary border border-theme-border">
            {badge}
          </span>
        )}
      </div>

      {(change || subtitle) && (
        <div className="mt-2.5 text-xs flex flex-wrap items-center gap-1.5 font-medium relative z-10">
          {change && (
            <span
              className={
                changeType === "positive"
                  ? "text-theme-success font-semibold"
                  : changeType === "negative"
                    ? "text-theme-danger font-semibold"
                    : "text-text-secondary"
              }
            >
              {change}
            </span>
          )}
          {subtitle && (
            <span className="text-text-secondary opacity-80 font-normal">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
