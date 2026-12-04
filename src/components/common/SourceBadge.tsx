"use client";

import React from "react";
import { SourceStatus } from "../../lib/api/client";

interface SourceBadgeProps {
  status: SourceStatus;
  size?: "sm" | "md";
  className?: string;
}

export function SourceBadge({ status, size = "sm", className = "" }: SourceBadgeProps) {
  const getBadgeStyle = () => {
    switch (status) {
      case "Live":
        return "bg-theme-success/15 text-theme-success border-theme-success/30";
      case "Demo":
        return "bg-theme-warning/15 text-theme-warning border-theme-warning/30";
      case "Blocked":
        return "bg-theme-danger/15 text-theme-danger border-theme-danger/30";
      case "Not exposed by backend":
      default:
        return "bg-text-secondary/15 text-text-secondary border-text-secondary/30";
    }
  };

  const getDotStyle = () => {
    switch (status) {
      case "Live":
        return "bg-theme-success animate-pulse";
      case "Demo":
        return "bg-theme-warning";
      case "Blocked":
        return "bg-theme-danger";
      case "Not exposed by backend":
      default:
        return "bg-text-secondary";
    }
  };

  const px = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border whitespace-nowrap shrink-0 ${getBadgeStyle()} ${px} ${className}`}
      title={`Data source: ${status}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${getDotStyle()}`} />
      <span>{status}</span>
    </span>
  );
}

