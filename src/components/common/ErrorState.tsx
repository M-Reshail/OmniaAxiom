"use client";

import React, { useState } from "react";
import { AlertTriangle, RefreshCw, Database, ChevronDown, ChevronRight } from "lucide-react";

interface FailingPath {
  path: string;
  message: string;
}

interface ErrorStateProps {
  title?: string;
  message?: string;
  error?: unknown;
  failingPaths?: FailingPath[];
  onRetry?: () => void;
  onUseDemo?: () => void;
  className?: string;
}

export function ErrorState({
  title,
  message,
  error,
  failingPaths: explicitPaths,
  onRetry,
  onUseDemo,
  className = "",
}: ErrorStateProps) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Detect ZodError if passed
  const isZodError =
    error &&
    typeof error === "object" &&
    ("name" in error && (error as any).name === "ZodError" || "issues" in error);

  const paths: FailingPath[] =
    explicitPaths ||
    (isZodError && Array.isArray((error as any).issues)
      ? (error as any).issues.map((issue: any) => ({
          path: Array.isArray(issue.path) && issue.path.length > 0 ? issue.path.join(".") : "(root)",
          message: issue.message || "Invalid value",
        }))
      : []);

  const displayTitle =
    title ||
    (paths.length > 0
      ? "Backend response did not match the expected shape"
      : "Backend Request Failed");

  const displayMessage =
    message ||
    (paths.length > 0
      ? "The live API returned a payload that violates the frontend contract specification."
      : "Could not fetch data from the server. The endpoint may be offline or unmounted.");

  return (
    <div
      className={`rounded-xl border border-theme-danger/30 bg-theme-danger/10 p-6 text-center text-text-primary ${className}`}
      data-testid="error-state"
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-theme-danger/20 text-theme-danger">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-theme-danger mb-1" data-testid="error-title">
        {displayTitle}
      </h3>
      <p className="text-sm text-text-secondary max-w-md mx-auto mb-3">
        {displayMessage}
      </p>

      {/* Collapsible Failing Schema Paths */}
      {paths.length > 0 && (
        <div className="max-w-lg mx-auto mb-4 text-left border border-theme-danger/25 bg-theme-card/60 rounded-lg p-2.5 text-xs">
          <button
            type="button"
            onClick={() => setIsDetailsOpen(!isDetailsOpen)}
            className="w-full flex items-center justify-between font-semibold text-theme-danger hover:opacity-80 transition py-0.5"
            data-testid="toggle-failing-paths"
          >
            <span>Schema Validation Violations ({paths.length})</span>
            {isDetailsOpen ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>

          {isDetailsOpen && (
            <ul className="mt-2 space-y-1.5 border-t border-theme-danger/20 pt-2 font-mono text-[11px] text-text-secondary max-h-40 overflow-y-auto" data-testid="failing-paths-list">
              {paths.map((p, idx) => (
                <li key={idx} className="flex flex-col bg-theme-danger/5 p-1 rounded border border-theme-danger/10">
                  <span className="font-bold text-theme-danger">{p.path}</span>
                  <span className="text-text-secondary">{p.message}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-theme-card border border-theme-border text-text-primary hover:bg-theme-secondary transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Call
          </button>
        )}
        {onUseDemo && (
          <button
            onClick={onUseDemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-theme-warning/20 border border-theme-warning/40 text-theme-warning hover:bg-theme-warning/30 transition-colors"
            data-testid="use-demo-button"
          >
            <Database className="h-3.5 w-3.5" />
            Use demo data
          </button>
        )}
      </div>
    </div>
  );
}

