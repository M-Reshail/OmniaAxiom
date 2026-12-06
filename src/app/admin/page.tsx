"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  useAdminVerificationDetail,
  useAdminVerificationQueue,
  useApproveAdminVerification,
  useBindWorkspaceWhatsappChannel,
  useRejectAdminVerification,
} from "../../lib/api/admin/hooks";
import { fetchAdminPhotoBlobReal } from "../../lib/api/admin/real";
import { AdminQueueStatus } from "../../lib/api/admin/schema";
import { SourceBadge } from "../../components/common/SourceBadge";
import { TableSkeleton } from "../../components/common/Skeleton";
import { Modal } from "../../components/common/Modal";
import {
  BadgeCheck,
  CheckCircle2,
  Eye,
  Lock,
  Radio,
  ShieldAlert,
  XCircle,
} from "lucide-react";

export default function PlatformAdminPage() {
  const { isAuthenticated, authTenant } = useAuth();
  const { showToast } = useToast();

  const [queueStatus, setQueueStatus] = useState<AdminQueueStatus>("pending");
  const [selectedVerificationId, setSelectedVerificationId] = useState<string | null>(null);
  const [photoUrls, setPhotoUrls] = useState<Array<{ kind: string; url: string }>>([]);
  const [rejectReason, setRejectReason] = useState("");
  const [isRejectOpen, setIsRejectOpen] = useState(false);

  // S4 Channel Binding form state
  const [bindTenantId, setBindTenantId] = useState("");
  const [bindPhoneNumberId, setBindPhoneNumberId] = useState("");
  const [bindError, setBindError] = useState<string | null>(null);

  useEffect(() => {
    if (authTenant?.id && !bindTenantId) {
      setBindTenantId(authTenant.id);
    }
  }, [authTenant?.id, bindTenantId]);

  const {
    data: queue = [],
    isLoading: isQueueLoading,
    isError: isQueueError,
    error: queueError,
    refetch: refetchQueue,
  } = useAdminVerificationQueue(queueStatus);

  const {
    data: detail,
    isLoading: isDetailLoading,
  } = useAdminVerificationDetail(selectedVerificationId);

  const approveMutation = useApproveAdminVerification();
  const rejectMutation = useRejectAdminVerification();
  const bindChannelMutation = useBindWorkspaceWhatsappChannel();

  useEffect(() => {
    let active = true;
    const createdUrls: string[] = [];

    async function loadPhotos() {
      setPhotoUrls([]);
      if (!detail?.id || !detail.photo_files?.length) return;
      const loaded: Array<{ kind: string; url: string }> = [];
      for (const photo of detail.photo_files) {
        try {
          const blob = await fetchAdminPhotoBlobReal(detail.id, photo.index);
          const url = URL.createObjectURL(blob);
          createdUrls.push(url);
          loaded.push({ kind: photo.kind, url });
        } catch {
          // ignore unreadable photo
        }
      }
      if (active) {
        setPhotoUrls(loaded);
      }
    }

    loadPhotos();
    return () => {
      active = false;
      createdUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [detail]);

  const isForbidden = (queueError as any)?.status === 403 ||
    (queueError as any)?.error_code === "PLATFORM_ADMIN_REQUIRED";

  const handleApprove = async () => {
    if (!detail?.id) return;
    try {
      await approveMutation.mutateAsync(detail.id);
      showToast({
        type: "success",
        title: "Workspace Verified",
        message: `${detail.workspace} limits raised to 500 items / 10 numbers.`,
      });
      setSelectedVerificationId(null);
      refetchQueue();
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Approve Failed",
        message: err?.message || "Could not approve verification.",
      });
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail?.id || rejectReason.trim().length < 3) return;
    try {
      await rejectMutation.mutateAsync({
        verificationId: detail.id,
        reason: rejectReason.trim(),
      });
      showToast({
        type: "warning",
        title: "Verification Rejected",
        message: `${detail.workspace} notified of rejection reason.`,
      });
      setIsRejectOpen(false);
      setRejectReason("");
      setSelectedVerificationId(null);
      refetchQueue();
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Reject Failed",
        message: err?.message || "Could not reject verification.",
      });
    }
  };

  const handleBindChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    setBindError(null);
    if (!bindTenantId.trim() || !/^\d{5,100}$/.test(bindPhoneNumberId.trim())) {
      setBindError("Enter a valid workspace UUID and numeric Meta Phone Number ID (5+ digits).");
      return;
    }
    try {
      const updated = await bindChannelMutation.mutateAsync({
        tenantId: bindTenantId.trim(),
        payload: { whatsapp_phone_number_id: bindPhoneNumberId.trim() },
      });
      showToast({
        type: "success",
        title: "WhatsApp Channel Bound",
        message: `Bound Meta ID ${updated.whatsapp_phone_number_id} to ${updated.name}.`,
      });
      setBindPhoneNumberId("");
    } catch (err: any) {
      setBindError(err?.message || "Could not bind WhatsApp channel ID.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
              Platform Staff Console
            </span>
            <SourceBadge status={isAuthenticated ? "Live" : "Demo"} size="sm" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
            CNIC Review &amp; Channel Provisioning
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Requires <code>accounts.is_platform_admin</code> (<code>scripts/admin/grant_platform_admin.py</code>).
          </p>
        </div>
      </div>

      {!isAuthenticated ? (
        <div className="p-6 rounded-2xl border border-theme-border bg-theme-card text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-theme-warning shrink-0" />
            <span className="text-text-secondary">
              Sign in with a platform staff account to review CNIC submissions or bind Meta Phone Number IDs.
            </span>
          </div>
          <Link
            href="/login"
            className="px-4 py-2 rounded-xl bg-theme-accent text-white font-semibold shrink-0"
          >
            Sign In
          </Link>
        </div>
      ) : isForbidden ? (
        <div className="p-6 rounded-2xl border border-theme-warning/40 bg-theme-warning/10 text-xs flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-theme-warning shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-text-primary">Platform Staff Only (403 PLATFORM_ADMIN_REQUIRED)</div>
            <p className="text-text-secondary mt-1">
              Your signed-in account does not have platform-admin privileges. Staff accounts are
              marked with <code>python -m scripts.admin.grant_platform_admin</code> on the backend.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* S4 Meta Phone Number ID Binding */}
          <div className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-theme-border pb-3">
              <div>
                <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                  <Radio className="w-4 h-4 text-theme-accent" />
                  <span>Bind Meta WhatsApp Phone Number ID (S4)</span>
                </h2>
                <p className="text-text-secondary mt-0.5">
                  Routes inbound webhook traffic via{" "}
                  <code>PUT /api/v1/admin/workspaces/&#123;tenant_id&#125;/whatsapp-channel</code>.
                </p>
              </div>
              <SourceBadge status="Live" size="sm" />
            </div>

            <form onSubmit={handleBindChannel} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block font-semibold text-text-primary mb-1">Workspace UUID</label>
                <input
                  type="text"
                  required
                  placeholder="Workspace tenant UUID"
                  value={bindTenantId}
                  onChange={(e) => setBindTenantId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-theme-border bg-theme-page font-mono text-text-primary focus:outline-none focus:border-theme-accent"
                />
              </div>
              <div>
                <label className="block font-semibold text-text-primary mb-1">
                  Meta Phone Number ID
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 109876543210987"
                  value={bindPhoneNumberId}
                  onChange={(e) => setBindPhoneNumberId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-theme-border bg-theme-page font-mono text-text-primary focus:outline-none focus:border-theme-accent"
                />
              </div>
              <button
                type="submit"
                disabled={bindChannelMutation.isPending}
                className="px-4 py-2 rounded-xl bg-theme-accent text-white font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {bindChannelMutation.isPending ? "Binding..." : "Bind Channel"}
              </button>
            </form>
            {bindError && (
              <div className="p-2.5 rounded-xl border border-theme-danger/40 bg-theme-danger/10 text-theme-danger">
                {bindError}
              </div>
            )}
          </div>

          {/* CNIC Verification Queue */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-theme-border pb-3">
                <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                  <BadgeCheck className="w-4 h-4 text-theme-accent" />
                  <span>CNIC Queue</span>
                </h2>
                <select
                  value={queueStatus}
                  onChange={(e) => {
                    setQueueStatus(e.target.value as AdminQueueStatus);
                    setSelectedVerificationId(null);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-theme-border bg-theme-page font-semibold"
                >
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              {isQueueLoading ? (
                <TableSkeleton rows={3} />
              ) : isQueueError ? (
                <div className="p-3 rounded-xl border border-theme-danger/40 bg-theme-danger/10 text-theme-danger">
                  {queueError?.message || "Failed to load verification queue."}
                </div>
              ) : queue.length === 0 ? (
                <div className="py-8 text-center text-text-secondary">
                  No {queueStatus} verification requests.
                </div>
              ) : (
                <div className="space-y-2">
                  {queue.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedVerificationId(item.id)}
                      className={`w-full text-left p-3 rounded-xl border transition ${
                        selectedVerificationId === item.id
                          ? "border-theme-accent bg-theme-accent/10"
                          : "border-theme-border bg-theme-page hover:border-theme-accent/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-text-primary">{item.workspace}</span>
                        <Eye className="w-3.5 h-3.5 text-text-secondary" />
                      </div>
                      <div className="text-[11px] font-mono text-text-secondary mt-1">
                        {item.domain} • {item.kind} • {new Date(item.submitted_at).toLocaleString()}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4 text-xs">
              <div className="border-b border-theme-border pb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-text-primary">Submission Inspection</h2>
                {detail && <span className="font-mono text-[11px] text-text-secondary">{detail.tenant_id}</span>}
              </div>

              {!selectedVerificationId ? (
                <div className="py-12 text-center text-text-secondary">
                  Select a workspace submission from the queue to inspect its decrypted CNIC &amp; photos.
                </div>
              ) : isDetailLoading ? (
                <div className="text-text-secondary">Loading submission details (logged as view)...</div>
              ) : detail ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl border border-theme-border bg-theme-page font-mono text-[11px]">
                    <div>Workspace: <b>{detail.workspace}</b></div>
                    <div>Domain: <b>{detail.domain}</b></div>
                    <div>CNIC: <b className="text-theme-accent">{detail.cnic_number || "(deleted)"}</b></div>
                    <div>Status: <b className="uppercase">{detail.status || detail.workspace_status}</b></div>
                  </div>

                  {photoUrls.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {photoUrls.map((p) => (
                        <div key={p.url} className="p-2 rounded-xl border border-theme-border bg-theme-page space-y-1.5">
                          <div className="text-[11px] font-semibold uppercase text-text-secondary">{p.kind}</div>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.url} alt={p.kind} className="w-full rounded-lg border border-theme-border object-contain max-h-60" />
                        </div>
                      ))}
                    </div>
                  )}

                  {detail.status === "pending" && (
                    <div className="flex justify-end gap-2 pt-3 border-t border-theme-border">
                      <button
                        type="button"
                        onClick={() => setIsRejectOpen(true)}
                        className="px-3.5 py-2 rounded-xl border border-theme-danger/40 text-theme-danger hover:bg-theme-danger/10 font-semibold flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                      <button
                        type="button"
                        disabled={approveMutation.isPending}
                        onClick={handleApprove}
                        className="px-4 py-2 rounded-xl bg-theme-success text-white font-semibold hover:opacity-90 flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{approveMutation.isPending ? "Approving..." : "Approve Workspace"}</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={isRejectOpen}
        onClose={() => setIsRejectOpen(false)}
        title="Reject CNIC Verification"
        maxWidth="sm"
      >
        <form onSubmit={handleReject} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Reason (shown to owner, min 3 characters)
            </label>
            <textarea
              rows={3}
              required
              minLength={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Back photo is blurry; please resubmit."
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-theme-border">
            <button
              type="button"
              onClick={() => setIsRejectOpen(false)}
              className="px-3.5 py-2 rounded-lg border border-theme-border font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={rejectMutation.isPending}
              className="px-4 py-2 rounded-lg bg-theme-danger text-white font-semibold"
            >
              {rejectMutation.isPending ? "Rejecting..." : "Confirm Reject"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
