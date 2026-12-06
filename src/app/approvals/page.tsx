"use client";

import React, { useState } from "react";
import { useApprovals, useDecideApproval } from "../../lib/api/approvals/hooks";
import { UIApprovalItem } from "../../lib/api/approvals/schema";
import { useToast } from "../../context/ToastContext";
import { formatPKR } from "../../lib/utils/format";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import { TableSkeleton } from "../../components/common/Skeleton";
import { Modal } from "../../components/common/Modal";
import {
  CheckSquare,
  CheckCircle2,
  XCircle,
  ArrowRight,
  User,
  Clock,
} from "lucide-react";

function formatDiffValue(key: string, value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (key.toLowerCase().includes("price") && typeof value === "number") {
    return formatPKR(value);
  }
  return String(value);
}

export default function ApprovalsPage() {
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [decidingItem, setDecidingItem] = useState<{
    item: UIApprovalItem;
    decision: "approved" | "rejected";
  } | null>(null);
  const [decisionNotes, setDecisionNotes] = useState("");

  const { data: approvals = [], isLoading, isError, error, refetch } = useApprovals();
  const decideMutation = useDecideApproval();

  const filtered = approvals.filter((a) => statusFilter === "all" || a.status === statusFilter);
  const pendingCount = approvals.filter((a) => a.status === "pending").length;

  const handleConfirmDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!decidingItem) return;
    try {
      const targetCode = decidingItem.item.code || decidingItem.item.id;
      const res = await decideMutation.mutateAsync({
        approvalId: targetCode,
        decision: decidingItem.decision,
        notes: decisionNotes.trim() || undefined,
      });
      const outcome = ("decision" in res && res.decision) ? res.decision : res.status;
      const msg = ("message" in res && res.message) ? res.message : decidingItem.item.property_title;
      if (outcome === "failed") {
        showToast({
          type: "error",
          title: "Approval Approved, Apply Failed",
          message: msg,
        });
      } else {
        showToast({
          type: outcome === "approved" ? "success" : "warning",
          title: `Proposal ${outcome === "approved" ? "Approved" : "Rejected"}`,
          message: msg,
        });
      }
      setDecidingItem(null);
      setDecisionNotes("");
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Decision Failed",
        message: err?.message || "Could not submit approval decision.",
      });
    }
  };

  const sourceStatus = approvals[0]?.source || (isError ? "Blocked" : "Live");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
              Maker-Checker Governance
            </span>
            <SourceBadge status={sourceStatus} size="sm" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
            Human-in-the-Loop Approvals Queue
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Review agent-proposed listing creations, updates, and deletions via{" "}
            <code>GET /api/v1/approvals</code> or WhatsApp approval codes.
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl border border-theme-border bg-theme-card text-xs font-semibold flex items-center gap-2 self-start">
          <CheckSquare className="w-4 h-4 text-theme-accent" />
          <span>{pendingCount} Pending Reviews</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "approved", "rejected"] as const).map((tab) => (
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
        <TableSkeleton rows={3} />
      ) : isError ? (
        <ErrorState
          title="Could Not Load Approvals Queue"
          message={error?.message}
          onRetry={() => refetch()}
        />
      ) : filtered.length === 0 ? (
        <div className="p-10 rounded-2xl border border-dashed border-theme-border text-center text-xs text-text-secondary">
          No approval requests in &ldquo;{statusFilter}&rdquo; state.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-theme-border pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-sm text-text-primary">{item.property_title}</h3>
                    {item.code && (
                      <span className="px-2 py-0.5 rounded-md bg-theme-accent/15 text-theme-accent text-[10px] font-mono font-bold border border-theme-accent/30">
                        Code: {item.code}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-theme-secondary text-[10px] font-mono text-text-secondary border border-theme-border">
                      {item.change_type}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-text-secondary mt-1">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {item.proposed_by_name}
                      {item.proposed_by_phone ? ` (${item.proposed_by_phone})` : ""}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" />
                      {new Date(item.created_at).toLocaleString()}
                    </span>
                    {item.expires_at && (
                      <span className="font-mono text-theme-warning">
                        Expires: {new Date(item.expires_at).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border capitalize self-start ${
                    item.status === "approved"
                      ? "bg-theme-success/15 text-theme-success border-theme-success/30"
                      : item.status === "rejected"
                      ? "bg-theme-danger/15 text-theme-danger border-theme-danger/30"
                      : "bg-theme-warning/15 text-theme-warning border-theme-warning/30"
                  }`}
                >
                  {item.status}
                </span>
              </div>

              {/* Before / After Diff Viewer (shown when field-level diff is available) */}
              {Object.keys(item.diff).length > 0 && (
              <div className="space-y-2">
                {Object.entries(item.diff).map(([fieldKey, diffVal]) => (
                  <div
                    key={fieldKey}
                    className="p-3 rounded-xl border border-theme-border bg-theme-page grid grid-cols-1 md:grid-cols-11 items-center gap-2 text-xs"
                  >
                    <div className="md:col-span-3 font-mono font-bold text-text-primary">
                      {fieldKey}
                    </div>
                    <div className="md:col-span-3 p-2 rounded-lg bg-theme-danger/10 border border-theme-danger/20 text-theme-danger font-mono line-through">
                      {formatDiffValue(fieldKey, diffVal.old_value)}
                    </div>
                    <div className="md:col-span-1 flex justify-center text-text-secondary">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                    <div className="md:col-span-4 p-2 rounded-lg bg-theme-success/10 border border-theme-success/20 text-theme-success font-mono font-bold">
                      {formatDiffValue(fieldKey, diffVal.new_value)}
                    </div>
                  </div>
                ))}
              </div>
              )}

              {item.reason && (
                <div className="text-xs text-text-secondary bg-theme-secondary/20 px-3 py-2 rounded-xl border border-theme-border">
                  <strong>Reason:</strong> {item.reason}
                </div>
              )}

              {item.status === "pending" && (
                <div className="flex justify-end gap-2 pt-2 border-t border-theme-border/60">
                  <button
                    type="button"
                    onClick={() => setDecidingItem({ item, decision: "rejected" })}
                    className="px-3.5 py-2 rounded-xl border border-theme-danger/40 text-theme-danger hover:bg-theme-danger/10 text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDecidingItem({ item, decision: "approved" })}
                    className="px-4 py-2 rounded-xl bg-theme-success text-white hover:opacity-90 text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve Change</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Decision Confirmation Modal */}
      <Modal
        isOpen={Boolean(decidingItem)}
        onClose={() => setDecidingItem(null)}
        title={
          decidingItem?.decision === "approved"
            ? "Approve Proposed Change"
            : "Reject Proposed Change"
        }
        maxWidth="sm"
      >
        <form onSubmit={handleConfirmDecision} className="space-y-4 text-xs">
          <p className="text-text-secondary">
            Confirm{" "}
            <strong className="text-text-primary uppercase">{decidingItem?.decision}</strong> for{" "}
            <strong>{decidingItem?.item.property_title}</strong>?
          </p>
          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Reviewer Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={decisionNotes}
              onChange={(e) => setDecisionNotes(e.target.value)}
              placeholder="Add feedback for the submitting dealer..."
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-theme-border">
            <button
              type="button"
              onClick={() => setDecidingItem(null)}
              className="px-3.5 py-2 rounded-lg border border-theme-border font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={decideMutation.isPending}
              className={`px-4 py-2 rounded-lg text-white font-semibold ${
                decidingItem?.decision === "approved" ? "bg-theme-success" : "bg-theme-danger"
              }`}
            >
              {decideMutation.isPending ? "Submitting..." : "Confirm"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
