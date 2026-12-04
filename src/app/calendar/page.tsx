"use client";

import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import { useCalendarConfig, useBookingIcs } from "../../lib/api/calendar/hooks";
import { getBookingIcsDownloadUrl } from "../../lib/api/calendar/real";
import { useVisits } from "../../lib/api/visits/hooks";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import {
  CalendarDays,
  Download,
  ExternalLink,
  CheckCircle2,
  Clock,
  FileText,
  Search,
} from "lucide-react";

export default function CalendarPage() {
  const { isDemoMode } = useApp();
  const { showToast } = useToast();

  const { data: calConfig } = useCalendarConfig();
  const { data: scheduledVisits = [] } = useVisits("scheduled");

  const [tokenInput, setTokenInput] = useState("sample-booking-token");
  const [activeToken, setActiveToken] = useState("");

  const {
    data: icsPreview,
    isLoading: isIcsLoading,
    isError: isIcsError,
    error: icsError,
  } = useBookingIcs(activeToken);

  const handleFetchIcs = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    setActiveToken(tokenInput.trim());
  };

  const handleDownloadPreview = () => {
    if (!icsPreview) return;
    const blob = new Blob([icsPreview], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `booking-${activeToken.slice(0, 8) || "invite"}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast({
      type: "success",
      title: "Calendar File Downloaded",
      message: "RFC 5545 .ics file saved.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
            Calendar & RFC 5545 Sync
          </span>
          <SourceBadge status={isDemoMode ? "Demo" : "Live"} size="sm" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
          Calendar Sync & Signed .ics Invites
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Download RFC 5545 calendar events from the mounted{" "}
          <code>/api/v1/calendar/bookings/&#123;token&#125;.ics</code> endpoint.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Live .ics Token Downloader */}
        <div className="lg:col-span-7 p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-theme-border pb-3">
            <div>
              <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                <FileText className="w-4 h-4 text-theme-accent" />
                <span>Booking .ics Token Fetcher</span>
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">
                WhatsApp confirmation messages embed an HMAC-signed expiring token for each booking.
              </p>
            </div>
            <SourceBadge status={isDemoMode ? "Demo" : "Live"} size="sm" />
          </div>

          <form onSubmit={handleFetchIcs} className="flex flex-col sm:flex-row gap-2 text-xs">
            <input
              type="text"
              placeholder="Paste HMAC-signed booking token..."
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary font-mono focus:outline-none focus:border-theme-accent"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-theme-accent text-white font-semibold hover:opacity-90 flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Fetch .ics</span>
            </button>
          </form>

          {isIcsLoading && (
            <div className="p-4 rounded-xl border border-theme-border bg-theme-page text-xs text-text-secondary">
              Fetching RFC 5545 calendar payload...
            </div>
          )}

          {isIcsError && (
            <ErrorState
              title="Invalid or Expired Booking Token"
              message={icsError?.message}
            />
          )}

          {icsPreview && !isIcsError && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-theme-success flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Valid VCALENDAR Payload</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadPreview}
                    className="px-3 py-1.5 rounded-lg bg-theme-accent text-white text-xs font-semibold hover:opacity-90 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .ics</span>
                  </button>
                  {!isDemoMode && activeToken && (
                    <a
                      href={getBookingIcsDownloadUrl(activeToken)}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg border border-theme-border text-xs font-semibold text-text-primary hover:border-theme-accent flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Direct Link</span>
                    </a>
                  )}
                </div>
              </div>

              <pre className="p-3.5 rounded-xl border border-theme-border bg-theme-page font-mono text-[11px] text-text-primary overflow-x-auto leading-relaxed">
                {icsPreview}
              </pre>
            </div>
          )}
        </div>

        {/* Right: Google Calendar Sync Status + Upcoming Visits */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-theme-border pb-2.5">
              <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-theme-accent" />
                <span>Google Calendar Integration</span>
              </h2>
              <SourceBadge status="Not exposed by backend" size="sm" />
            </div>

            <p className="text-text-secondary leading-relaxed">
              Backend Celery workers synchronize confirmed bookings automatically when{" "}
              <code>Tenant.google_calendar_refresh_token</code> is configured. Web OAuth setup
              endpoints are not exposed in REST API yet.
            </p>

            <div className="p-3 rounded-xl border border-theme-border bg-theme-page space-y-1.5 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-text-secondary">Demo Email:</span>
                <span className="text-text-primary font-semibold">
                  {calConfig?.calendarEmail || "operations@apexrealty.pk"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Auto Sync:</span>
                <span className="text-theme-success font-semibold">
                  {calConfig?.autoSyncVisits ? "Enabled (Worker)" : "Manual .ics"}
                </span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-theme-border pb-2.5">
              <h2 className="text-sm font-bold text-text-primary flex items-center gap-2">
                <Clock className="w-4 h-4 text-theme-accent" />
                <span>Upcoming Visits Agenda (Demo)</span>
              </h2>
              <SourceBadge status="Demo" size="sm" />
            </div>

            <div className="space-y-2">
              {scheduledVisits.map((v) => (
                <div
                  key={v.id}
                  className="p-3 rounded-xl border border-theme-border bg-theme-page flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-text-primary truncate">{v.property_title}</div>
                    <div className="text-[11px] text-text-secondary">
                      {v.buyer_name} · Dealer: {v.dealer_name}
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-theme-accent shrink-0">
                    {v.visit_time ? new Date(v.visit_time).toLocaleDateString() : "TBD"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
