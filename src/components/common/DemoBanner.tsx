"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "../../context/AppContext";
import { useAuth } from "../../context/AuthContext";
import { AlertCircle, CheckCircle2, LogIn, RefreshCw, ShieldAlert, ShieldCheck, UserPlus } from "lucide-react";

export function DemoBanner() {
  const { isDemoMode, toggleDemoMode, backendReachable, refreshBackendStatus } = useApp();
  const { isAuthenticated, user, authTenant } = useAuth();

  return (
    <div className="bg-theme-secondary/40 border-b border-theme-border px-4 py-1.5 text-xs flex flex-wrap items-center justify-between gap-2 select-none">
      <div className="flex flex-wrap items-center gap-2">
        {backendReachable ? (
          <span className="flex items-center gap-1.5 text-theme-success font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Backend Live (Port 8000)
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-theme-warning font-semibold">
            <AlertCircle className="w-3.5 h-3.5" />
            Backend Offline (Port 8000)
          </span>
        )}
        <span className="text-text-secondary opacity-60 hidden sm:inline">•</span>
        {isAuthenticated ? (
          <span className="flex items-center gap-1.5 text-theme-success font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>
              Signed in as <b>{user.name}</b>
              {authTenant ? ` (${authTenant.name})` : ""}
            </span>
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-text-secondary">
            <ShieldAlert className="w-3.5 h-3.5 text-theme-warning" />
            <span>Demo session (not signed in)</span>
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {!isAuthenticated && (
          <>
            <Link
              href="/login"
              className="px-2 py-0.5 rounded-lg text-[11px] font-semibold border border-theme-border bg-theme-card text-text-primary hover:border-theme-accent flex items-center gap-1 transition"
            >
              <LogIn className="w-3 h-3 text-theme-accent" />
              <span>Sign In</span>
            </Link>
            <Link
              href="/register"
              className="px-2 py-0.5 rounded-lg text-[11px] font-semibold border border-theme-border bg-theme-card text-text-primary hover:border-theme-accent hidden sm:flex items-center gap-1 transition"
            >
              <UserPlus className="w-3 h-3 text-theme-accent" />
              <span>Register</span>
            </Link>
          </>
        )}

        <button
          onClick={() => refreshBackendStatus()}
          type="button"
          className="text-text-secondary hover:text-text-primary flex items-center gap-1 transition text-[11px]"
          title="Check if backend server is reachable"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Ping /health</span>
        </button>

        <button
          onClick={toggleDemoMode}
          type="button"
          className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold border transition ${
            isDemoMode
              ? "bg-theme-accent text-white border-theme-accent"
              : "bg-theme-card text-text-primary border-theme-border hover:border-theme-accent"
          }`}
          title="Toggle between demo mocks and live API calls for mounted endpoints"
        >
          {isDemoMode ? "Demo Mocks: ON" : "Live API: ON"}
        </button>
      </div>
    </div>
  );
}
