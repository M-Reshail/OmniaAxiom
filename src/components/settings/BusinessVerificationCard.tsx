"use client";

import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  useSubmitWorkspaceVerification,
  useWorkspaceVerification,
} from "../../lib/api/verification/hooks";
import { SourceBadge } from "../common/SourceBadge";
import {
  AlertTriangle,
  BadgeCheck,
  Clock,
  FileCheck2,
  ShieldCheck,
  Upload,
  XCircle,
} from "lucide-react";

const CNIC_REGEX = /^\d{5}-?\d{7}-?\d$/;
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png"]);

function validateImageFile(file: File | null, label: string): string | null {
  if (!file) return `${label} is required.`;
  if (!ALLOWED_MIME.has(file.type)) {
    return `${label}: please choose a JPEG or PNG photo.`;
  }
  if (file.size > MAX_BYTES) {
    return `${label}: file size exceeds the 5 MB limit.`;
  }
  return null;
}

export function BusinessVerificationCard() {
  const { isAuthenticated, authTenant } = useAuth();
  const { showToast } = useToast();
  const { data: verification, isLoading } = useWorkspaceVerification();

  const isLive = verification?.source === "Live";
  const submitMutation = useSubmitWorkspaceVerification(isLive);

  const [cnicNumber, setCnicNumber] = useState("");
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const status = verification?.workspace_status || "unverified";
  const canSubmit = status === "unverified" || status === "rejected";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!CNIC_REGEX.test(cnicNumber.trim())) {
      setFormError("CNIC must contain 13 digits (e.g. 12345-1234567-1).");
      return;
    }

    const frontErr = validateImageFile(frontFile, "CNIC Front photo");
    if (frontErr) {
      setFormError(frontErr);
      return;
    }
    const backErr = validateImageFile(backFile, "CNIC Back photo");
    if (backErr) {
      setFormError(backErr);
      return;
    }
    if (selfieFile) {
      const selfieErr = validateImageFile(selfieFile, "Selfie with CNIC");
      if (selfieErr) {
        setFormError(selfieErr);
        return;
      }
    }

    try {
      const res = await submitMutation.mutateAsync({
        cnic_number: cnicNumber.trim(),
        cnic_front: frontFile!,
        cnic_back: backFile!,
        selfie_with_cnic: selfieFile,
      });
      showToast({
        type: "success",
        title: isLive ? "CNIC Submitted for Review" : "CNIC Submitted (Preview)",
        message: `Workspace status is now "${res.workspace_status}". Platform admins review manually.`,
      });
      setCnicNumber("");
      setFrontFile(null);
      setBackFile(null);
      setSelfieFile(null);
    } catch (err: any) {
      setFormError(err?.message || "Failed to submit CNIC verification.");
    }
  };

  return (
    <div
      id="verification"
      className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4 text-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-theme-border pb-3">
        <div>
          <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
            <BadgeCheck className="w-4 h-4 text-theme-accent" />
            <span>Business Identity Verification (CNIC)</span>
          </h2>
          <p className="text-xs text-text-secondary">
            Unverified workspaces allow <strong>20 active items</strong> and{" "}
            <strong>3 operator numbers</strong>. Verification lifts limits to{" "}
            <strong>500 items</strong> and <strong>10 numbers</strong> via{" "}
            <code>/api/v1/workspace/verification</code>.
          </p>
        </div>
        <SourceBadge status={verification?.source || "Demo"} size="sm" />
      </div>

      {verification?.source === "Not exposed by backend" && (
        <div className="p-3 rounded-xl border border-theme-warning/30 bg-theme-warning/10 text-text-secondary">
          <strong className="text-text-primary">Verification Route Unavailable:</strong>{" "}
          <code>/api/v1/workspace/verification</code> returned 404/501. Ensure the backend has
          applied Alembic migrations (<code>alembic upgrade head</code>) and configured{" "}
          <code>PII_ENCRYPTION_KEY</code>.
        </div>
      )}

      {isLoading ? (
        <div className="text-text-secondary">Loading verification status...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Status Summary */}
          <div className="lg:col-span-5 p-4 rounded-xl border border-theme-border bg-theme-page space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-text-primary">Current Verification Status</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${
                  status === "verified"
                    ? "bg-theme-success/15 text-theme-success border-theme-success/30"
                    : status === "pending"
                    ? "bg-theme-info/15 text-theme-info border-theme-info/30"
                    : status === "rejected"
                    ? "bg-theme-danger/15 text-theme-danger border-theme-danger/30"
                    : "bg-theme-warning/15 text-theme-warning border-theme-warning/30"
                }`}
              >
                {status}
              </span>
            </div>

            <div className="space-y-1.5 font-mono text-[11px] text-text-secondary">
              <div className="flex justify-between">
                <span>Workspace:</span>
                <span className="text-text-primary font-semibold">
                  {authTenant?.name || "Demo Workspace"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Active Item Cap:</span>
                <span className="text-text-primary font-bold">
                  {status === "verified" ? "500 items" : "20 items"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Operator Number Cap:</span>
                <span className="text-text-primary font-bold">
                  {status === "verified" ? "10 numbers" : "3 numbers"}
                </span>
              </div>
              {verification?.number_last4 && (
                <div className="flex justify-between">
                  <span>CNIC Ending:</span>
                  <span className="text-text-primary">****-*******-{verification.number_last4}</span>
                </div>
              )}
              {verification?.submitted_at && (
                <div className="flex justify-between">
                  <span>Submitted:</span>
                  <span className="text-text-primary">
                    {new Date(verification.submitted_at).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>

            {status === "rejected" && verification?.reason && (
              <div className="p-3 rounded-lg border border-theme-danger/40 bg-theme-danger/10 text-theme-danger flex items-start gap-2">
                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Rejection Reason</div>
                  <div>{verification.reason}</div>
                </div>
              </div>
            )}

            <div className="p-3 rounded-lg border border-theme-border bg-theme-card text-[11px] text-text-secondary flex items-start gap-2 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-theme-accent shrink-0 mt-0.5" />
              <span>
                CNIC numbers are encrypted at rest; EXIF/GPS metadata is stripped from uploaded
                photos and raw documents are purged 30 days after review.
              </span>
            </div>
          </div>

          {/* Submission Form or Status Banner */}
          <div className="lg:col-span-7">
            {canSubmit ? (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block font-semibold text-text-primary mb-1">
                    Primary Owner CNIC (13 Digits)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="12345-1234567-1"
                    value={cnicNumber}
                    onChange={(e) => setCnicNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary font-mono focus:outline-none focus:border-theme-accent"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-text-primary mb-1">
                      CNIC Front (JPEG/PNG, max 5 MB) *
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={(e) => setFrontFile(e.target.files?.[0] || null)}
                      className="w-full text-[11px] text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-theme-border file:bg-theme-page file:text-text-primary file:font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-text-primary mb-1">
                      CNIC Back (JPEG/PNG, max 5 MB) *
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={(e) => setBackFile(e.target.files?.[0] || null)}
                      className="w-full text-[11px] text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-theme-border file:bg-theme-page file:text-text-primary file:font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-text-primary mb-1">
                    Selfie Holding CNIC (Optional, JPEG/PNG, max 5 MB)
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={(e) => setSelfieFile(e.target.files?.[0] || null)}
                    className="w-full text-[11px] text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-theme-border file:bg-theme-page file:text-text-primary file:font-semibold"
                  />
                </div>

                {formError && (
                  <div className="p-2.5 rounded-xl border border-theme-danger/40 bg-theme-danger/10 text-theme-danger flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-text-secondary">
                    {isAuthenticated
                      ? "Primary owner submission required for live upload."
                      : "Sign in as primary owner for live submission (or test Demo preview)."}
                  </span>
                  <button
                    type="submit"
                    disabled={submitMutation.isPending}
                    className="px-4 py-2 rounded-xl bg-theme-accent text-white font-semibold hover:opacity-90 flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {submitMutation.isPending ? "Uploading..." : "Submit for Verification"}
                    </span>
                  </button>
                </div>
              </form>
            ) : status === "pending" ? (
              <div className="p-5 rounded-xl border border-theme-info/30 bg-theme-info/10 flex items-start gap-3">
                <Clock className="w-5 h-5 text-theme-info shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-text-primary">Verification Under Review</div>
                  <p className="text-text-secondary leading-relaxed">
                    Your CNIC submission has been queued for manual platform-admin review. Your
                    workspace stays fully functional with 20 active items / 3 operator numbers in the meantime.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-xl border border-theme-success/30 bg-theme-success/10 flex items-start gap-3">
                <FileCheck2 className="w-5 h-5 text-theme-success shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-text-primary">Business Verified</div>
                  <p className="text-text-secondary leading-relaxed">
                    Your workspace is verified — expanded limits of{" "}
                    <strong>500 active catalogue items</strong> and{" "}
                    <strong>10 WhatsApp operator numbers</strong> are active.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
