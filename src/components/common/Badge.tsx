import React from "react";

export type BadgeVariant =
  | "default"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "outline";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: "sm" | "md";
  className?: string;
  dot?: boolean;
}

export function Badge({
  children,
  variant = "default",
  size = "sm",
  className = "",
  dot = false,
}: BadgeProps) {
  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs";

  const variantMap: Record<BadgeVariant, string> = {
    default: "bg-theme-secondary/40 text-text-primary border-theme-border",
    accent: "bg-theme-accent/15 text-theme-accent border-theme-accent/30",
    success: "bg-theme-success/15 text-theme-success border-theme-success/30",
    warning: "bg-theme-warning/15 text-theme-warning border-theme-warning/30",
    danger: "bg-theme-danger/15 text-theme-danger border-theme-danger/30",
    info: "bg-theme-info/15 text-theme-info border-theme-info/30",
    outline: "bg-transparent text-text-secondary border-theme-border",
  };

  const dotColorMap: Record<BadgeVariant, string> = {
    default: "bg-text-secondary",
    accent: "bg-theme-accent",
    success: "bg-theme-success",
    warning: "bg-theme-warning",
    danger: "bg-theme-danger",
    info: "bg-theme-info",
    outline: "bg-text-secondary",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border transition ${variantMap[variant]} ${sizeClasses} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColorMap[variant]}`} />}
      {children}
    </span>
  );
}

