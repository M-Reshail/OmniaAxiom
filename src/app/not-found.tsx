"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-5">
      <div className="w-16 h-16 rounded-2xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-500 shadow-[0_0_24px_rgba(234,88,12,0.2)]">
        <AlertCircle className="w-8 h-8" />
      </div>
      <div className="space-y-2">
        <h2 className="text-3xl font-extrabold tracking-tight text-text-primary font-urbanist">
          Page Not Found
        </h2>
        <p className="text-sm text-text-secondary max-w-md">
          The requested screen does not exist or has been relocated inside OmniAxiom.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-orange-600 hover:bg-orange-500 text-white transition btn-glow-orange"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Mission Control
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold border border-theme-border bg-theme-card hover:border-orange-500/40 text-text-primary transition"
        >
          <Home className="w-4 h-4" />
          Public Home
        </Link>
      </div>
    </div>
  );
}
