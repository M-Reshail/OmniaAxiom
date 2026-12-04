"use client";

import React, { useMemo, useState } from "react";
import { useVisits, useUpdateVisit } from "../../lib/api/visits/hooks";
import { useTeamMembers } from "../../lib/api/team/hooks";
import { UIVisitItem } from "../../lib/api/visits/schema";
import { fetchVisitIcsMock } from "../../lib/api/calendar/mock";
import { useToast } from "../../context/ToastContext";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import { TableSkeleton } from "../../components/common/Skeleton";
import { Modal } from "../../components/common/Modal";
import {
  MapPin,
  CalendarDays,
  Table2,
  UserCheck,
  Clock,
  XCircle,
  Download,
  Phone,
  Building2,
} from "lucide-react";

const VISIT_STATUS_TABS = ["all", "scheduled", "rescheduled", "completed", "cancelled"] as const;

function visitStatusBadge(status: string): string {
  switch (status) {
    case "scheduled":
      return "bg-theme-success/15 text-theme-success border-theme-success/30";
    case "rescheduled":
      return "bg-theme-warning/15 text-theme-warning border-theme-warning/30";
    case "cancelled":
      return "bg-theme-danger/15 text-theme-danger border-theme-danger/30";
    case "completed":
    default:
      return "bg-theme-info/15 text-theme-info border-theme-info/30";
  }
}

export default function VisitsPage() {
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"table" | "agenda">("table");

  const {
    data: visits = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useVisits(statusFilter === "all" ? undefined : statusFilter);

  const { data: teamMembers = [] } = useTeamMembers();
  const dealers = useMemo(
    () => teamMembers.filter((m) => m.role === "dealer" || m.role === "admin"),
    [teamMembers]
  );

  const updateVisitMutation = useUpdateVisit();

  // Modals State
  const [reassignVisit, setReassignVisit] = useState<UIVisitItem | null>(null);
  const [selectedDealerId, setSelectedDealerId] = useState("");

  const [rescheduleVisit, setRescheduleVisit] = useState<UIVisitItem | null>(null);
  const [newVisitDateTime, setNewVisitDateTime] = useState("");
  const [rescheduleNotes, setRescheduleNotes] = useState("");

  const [cancelVisit, setCancelVisit] = useState<UIVisitItem | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const openReassign = (v: UIVisitItem) => {
    setReassignVisit(v);
    setSelectedDealerId(v.dealer_id || dealers[0]?.id || "");
  };

  const openReschedule = (v: UIVisitItem) => {
    setRescheduleVisit(v);
    const isoLocal = v.visit_time
      ? new Date(v.visit_time).toISOString().slice(0, 16)
      : "2026-12-01T15:00";
    setNewVisitDateTime(isoLocal);
    setRescheduleNotes(v.notes || "");
  };

  const handleReassignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reassignVisit) return;
    const dealer = dealers.find((d) => d.id === selectedDealerId);
    try {
      await updateVisitMutation.mutateAsync({
        visitId: reassignVisit.id,
        payload: {
          dealer_id: dealer?.id || selectedDealerId,
          dealer_name: dealer?.display_name || "Assigned Dealer",
        },
      });
      showToast({
        type: "success",
        title: "Dealer Reassigned",
        message: `${reassignVisit.buyer_name}'s visit assigned to ${dealer?.display_name || "dealer"}.`,
      });
      setReassignVisit(null);
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Reassign Failed",
        message: err?.message || "Could not reassign dealer.",
      });
    }
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleVisit || !newVisitDateTime) return;
    try {
      await updateVisitMutation.mutateAsync({
        visitId: rescheduleVisit.id,
        payload: {
          visit_time: new Date(newVisitDateTime).toISOString(),
          status: "rescheduled",
          notes: rescheduleNotes.trim() || rescheduleVisit.notes,
        },
      });
      showToast({
        type: "success",
        title: "Visit Rescheduled",
        message: `Updated appointment time for ${rescheduleVisit.buyer_name}.`,
      });
      setRescheduleVisit(null);
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Reschedule Failed",
        message: err?.message || "Could not reschedule visit.",
      });
    }
  };

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelVisit) return;
    try {
      await updateVisitMutation.mutateAsync({
        visitId: cancelVisit.id,
        payload: {
          status: "cancelled",
          notes: cancelReason.trim() || cancelVisit.notes,
        },
      });
      showToast({
        type: "warning",
        title: "Visit Cancelled",
        message: `Marked ${cancelVisit.property_title} visit as cancelled.`,
      });
      setCancelVisit(null);
      setCancelReason("");
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Cancellation Failed",
        message: err?.message || "Could not cancel visit.",
      });
    }
  };

  const handleDownloadIcs = async (visit: UIVisitItem) => {
    try {
      const icsContent = await fetchVisitIcsMock(visit.id);
      const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `booking-${visit.id}.ics`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast({
        type: "info",
        title: "Demo .ics Downloaded",
        message: "Generated sample RFC 5545 invite (live bookings use signed tokens on /calendar).",
      });
    } catch {
      showToast({ type: "error", title: "Download Failed" });
    }
  };

  const groupedAgenda = useMemo(() => {
    const groups: Record<string, UIVisitItem[]> = {};
    for (const v of visits) {
      const dayKey = v.visit_time
        ? new Date(v.visit_time).toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "Unscheduled";
      if (!groups[dayKey]) groups[dayKey] = [];
      groups[dayKey].push(v);
    }
    return Object.entries(groups);
  }, [visits]);

  const sourceStatus = visits[0]?.source || "Demo";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
              Booking Operations
            </span>
            <SourceBadge status={sourceStatus} size="sm" />
            <SourceBadge status="Not exposed by backend" size="sm" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
            Site Visits & Dealer Schedule
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Operational preview for buyer site visits, dealer assignment, and rescheduling. Live
            bookings currently execute over WhatsApp &amp; MCP tools.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl border border-theme-border bg-theme-card self-start">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              viewMode === "table"
                ? "bg-theme-accent text-white"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span>Table</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("agenda")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              viewMode === "agenda"
                ? "bg-theme-accent text-white"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Agenda</span>
          </button>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {VISIT_STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize border transition ${
              statusFilter === tab
                ? "bg-theme-accent text-white border-theme-accent"
                : "bg-theme-card text-text-secondary border-theme-border hover:text-text-primary"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : isError ? (
        <ErrorState
          title="Could Not Load Site Visits"
          message={error?.message}
          onRetry={() => refetch()}
        />
      ) : viewMode === "table" ? (
        <div className="rounded-2xl border border-theme-border bg-theme-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-theme-secondary/20 border-b border-theme-border text-text-secondary uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="px-4 py-3">Property & Notes</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Assigned Dealer</th>
                  <th className="px-4 py-3">Visit Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border/60">
                {visits.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-text-secondary">
                      No visits match the selected status filter.
                    </td>
                  </tr>
                ) : (
                  visits.map((v) => (
                    <tr key={v.id} className="hover:bg-theme-secondary/20 transition">
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-text-primary flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-theme-accent shrink-0" />
                          <span>{v.property_title}</span>
                        </div>
                        {v.notes && (
                          <div className="text-[11px] text-text-secondary mt-0.5 line-clamp-1">
                            {v.notes}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-text-primary">{v.buyer_name}</div>
                        <div className="text-[11px] font-mono text-text-secondary flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          <span>{v.buyer_phone_normalized}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-text-primary">
                        {v.dealer_name}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-text-secondary">
                        {v.visit_time ? new Date(v.visit_time).toLocaleString() : "TBD"}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${visitStatusBadge(
                            v.status
                          )}`}
                        >
                          {v.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openReassign(v)}
                            className="p-1.5 rounded-lg border border-theme-border text-text-secondary hover:text-theme-accent hover:border-theme-accent transition"
                            title="Reassign Dealer"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openReschedule(v)}
                            className="p-1.5 rounded-lg border border-theme-border text-text-secondary hover:text-theme-accent hover:border-theme-accent transition"
                            title="Reschedule Visit"
                          >
                            <Clock className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadIcs(v)}
                            className="p-1.5 rounded-lg border border-theme-border text-text-secondary hover:text-theme-success hover:border-theme-success transition"
                            title="Download .ics Calendar Invite"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          {v.status !== "cancelled" && (
                            <button
                              type="button"
                              onClick={() => setCancelVisit(v)}
                              className="p-1.5 rounded-lg border border-theme-border text-text-secondary hover:text-theme-danger hover:border-theme-danger transition"
                              title="Cancel Visit"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Agenda View */
        <div className="space-y-4">
          {groupedAgenda.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-theme-border text-center text-xs text-text-secondary">
              No visits to display in Agenda view.
            </div>
          ) : (
            groupedAgenda.map(([day, items]) => (
              <div
                key={day}
                className="p-4 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-3"
              >
                <div className="font-bold text-sm text-text-primary flex items-center gap-2 border-b border-theme-border pb-2">
                  <CalendarDays className="w-4 h-4 text-theme-accent" />
                  <span>{day}</span>
                  <span className="text-[11px] font-mono text-text-secondary">
                    ({items.length} visits)
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {items.map((v) => (
                    <div
                      key={v.id}
                      className="p-3.5 rounded-xl border border-theme-border bg-theme-page space-y-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-text-primary">{v.property_title}</div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${visitStatusBadge(
                            v.status
                          )}`}
                        >
                          {v.status}
                        </span>
                      </div>
                      <div className="text-text-secondary flex flex-wrap gap-3 font-mono text-[11px]">
                        <span>Buyer: {v.buyer_name}</span>
                        <span>Dealer: {v.dealer_name}</span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-theme-border/60">
                        <span className="text-[11px] font-mono text-theme-accent">
                          {v.visit_time ? new Date(v.visit_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "TBD"}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openReassign(v)}
                            className="px-2 py-1 rounded-md border border-theme-border hover:border-theme-accent text-[11px] font-semibold"
                          >
                            Reassign
                          </button>
                          <button
                            type="button"
                            onClick={() => openReschedule(v)}
                            className="px-2 py-1 rounded-md border border-theme-border hover:border-theme-accent text-[11px] font-semibold"
                          >
                            Reschedule
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Reassign Dealer Modal */}
      <Modal
        isOpen={Boolean(reassignVisit)}
        onClose={() => setReassignVisit(null)}
        title="Reassign Site Visit Dealer"
        maxWidth="sm"
      >
        <form onSubmit={handleReassignSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Select Dealer / Admin
            </label>
            <select
              value={selectedDealerId}
              onChange={(e) => setSelectedDealerId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
            >
              {dealers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.display_name} ({d.role} · {d.phone_number_normalized})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-theme-border">
            <button
              type="button"
              onClick={() => setReassignVisit(null)}
              className="px-3.5 py-2 rounded-lg border border-theme-border font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateVisitMutation.isPending}
              className="px-4 py-2 rounded-lg bg-theme-accent text-white font-semibold hover:opacity-90"
            >
              Assign Dealer
            </button>
          </div>
        </form>
      </Modal>

      {/* Reschedule Visit Modal */}
      <Modal
        isOpen={Boolean(rescheduleVisit)}
        onClose={() => setRescheduleVisit(null)}
        title="Reschedule Site Visit"
        maxWidth="sm"
      >
        <form onSubmit={handleRescheduleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-text-primary mb-1">
              New Date & Time
            </label>
            <input
              type="datetime-local"
              required
              value={newVisitDateTime}
              onChange={(e) => setNewVisitDateTime(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary font-mono focus:outline-none focus:border-theme-accent"
            />
          </div>
          <div>
            <label className="block font-semibold text-text-primary mb-1">Notes</label>
            <textarea
              rows={2}
              value={rescheduleNotes}
              onChange={(e) => setRescheduleNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-theme-border">
            <button
              type="button"
              onClick={() => setRescheduleVisit(null)}
              className="px-3.5 py-2 rounded-lg border border-theme-border font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateVisitMutation.isPending}
              className="px-4 py-2 rounded-lg bg-theme-accent text-white font-semibold hover:opacity-90"
            >
              Save New Time
            </button>
          </div>
        </form>
      </Modal>

      {/* Cancel Visit Confirmation Modal */}
      <Modal
        isOpen={Boolean(cancelVisit)}
        onClose={() => setCancelVisit(null)}
        title="Cancel Site Visit"
        maxWidth="sm"
      >
        <form onSubmit={handleCancelSubmit} className="space-y-4 text-xs">
          <p className="text-text-secondary">
            Cancel site visit with <strong>{cancelVisit?.buyer_name}</strong> for{" "}
            <strong>{cancelVisit?.property_title}</strong>?
          </p>
          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Cancellation Reason
            </label>
            <input
              type="text"
              placeholder="e.g. Buyer requested postponement"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-theme-border">
            <button
              type="button"
              onClick={() => setCancelVisit(null)}
              className="px-3.5 py-2 rounded-lg border border-theme-border font-semibold"
            >
              Keep Visit
            </button>
            <button
              type="submit"
              disabled={updateVisitMutation.isPending}
              className="px-4 py-2 rounded-lg bg-theme-danger text-white font-semibold hover:opacity-90"
            >
              Confirm Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
