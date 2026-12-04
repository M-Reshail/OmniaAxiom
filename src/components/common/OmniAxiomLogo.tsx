import React from "react";

interface OmniAxiomLogoProps {
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  subtitle?: string;
  compact?: boolean;
  textClassName?: string;
}

export function OmniAxiomLogo({
  size = "md",
  showSubtitle = false,
  subtitle = "Autonomous Ops",
  compact = false,
  textClassName = "text-text-primary",
}: OmniAxiomLogoProps) {
  const boxSize =
    size === "sm" ? "w-7 h-7" : size === "lg" ? "w-9 h-9" : "w-8 h-8";
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-xl" : "text-lg";

  return (
    <span className="inline-flex items-center gap-2.5 select-none shrink-0">
      <span
        className={`${boxSize} rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-[0_0_16px_rgba(234,88,12,0.35)] shrink-0`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 stroke-current fill-none"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6.5 18.5h3.2a5.5 5.5 0 1 1 4.6 0h3.2" />
          <circle cx="12" cy="11" r="2" className="fill-white stroke-none" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-urbanist font-extrabold tracking-tight ${textSize} ${textClassName}`}
          >
            OmniAxiom<span className="text-orange-500">.</span>
          </span>
          {showSubtitle && (
            <span className="text-[10px] font-medium text-text-secondary mt-0.5 tracking-wide">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
