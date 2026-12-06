"use client";

import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  useInviteTeamMember,
  useInviteWorkspaceNumber,
  useMakePrimaryWorkspaceNumber,
  useRevokeWorkspaceNumber,
  useTeamMembers,
  useUpdateTeamMemberRole,
} from "../../lib/api/team/hooks";
import { NumberInvitedResponse } from "../../lib/api/team/schema";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import { TableSkeleton } from "../../components/common/Skeleton";
import { Modal } from "../../components/common/Modal";
import {
  Users,
  UserPlus,
  Phone,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Crown,
  Trash2,
  Copy,
} from "lucide-react";

export default function TeamPage() {
  const { isAuthenticated, user, authTenant } = useAuth();
  const { showToast } = useToast();

  const { data: members = [], isLoading, isError, error, refetch } = useTeamMembers();
  const updateRoleMutation = useUpdateTeamMemberRole();
  const inviteDemoMutation = useInviteTeamMember();
  const inviteNumberMutation = useInviteWorkspaceNumber();
  const revokeMutation = useRevokeWorkspaceNumber();
  const makePrimaryMutation = useMakePrimaryWorkspaceNumber();

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [invitePhone, setInvitePhone] = useState("+923");
  const [inviteRole, setInviteRole] = useState<"dealer" | "operator" | "admin">("dealer");
  const [liveRole, setLiveRole] = useState<"owner" | "agent">("agent");
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [latestInvitation, setLatestInvitation] = useState<NumberInvitedResponse | null>(null);

  const sourceStatus = members[0]?.source || "Demo";
  const isLiveNumbers = sourceStatus === "Live";

  const handleRoleChange = async (
    memberId: string,
    role: "admin" | "dealer" | "operator"
  ) => {
    try {
      await updateRoleMutation.mutateAsync({ memberId, role });
      showToast({
        type: "success",
        title: "Role Updated",
        message: `Member role updated to ${role}.`,
      });
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Role Update Failed",
        message: err?.message || "Could not update member role.",
      });
    }
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError(null);

    const cleanedPhone = invitePhone.trim().replace(/\s+/g, "");
    if (!/^\+?\d{7,15}$/.test(cleanedPhone)) {
      setInviteError("Enter a valid phone number (e.g. +923001234567 or 03001234567).");
      return;
    }

    try {
      if (isLiveNumbers) {
        const res = await inviteNumberMutation.mutateAsync({
          phone_number: cleanedPhone,
          role: liveRole,
          label: inviteName.trim() || null,
        });
        setLatestInvitation(res);
        showToast({
          type: "success",
          title: `Operator Invite Ready (${res.join_code})`,
          message: res.instructions,
        });
      } else {
        await inviteDemoMutation.mutateAsync({
          display_name: inviteName.trim(),
          phone_number: cleanedPhone,
          role: inviteRole,
        });
        showToast({
          type: "success",
          title: "Member Added (Demo Preview)",
          message: `${inviteName.trim()} added as ${inviteRole}.`,
        });
      }
      setIsInviteOpen(false);
      setInviteName("");
      setInvitePhone("+923");
    } catch (err: any) {
      if (err?.error_code === "NUMBER_LIMIT_REACHED") {
        setInviteError(`${err.message} Verify your business CNIC in Settings (/settings#verification) to unlock up to 10 operator numbers.`);
      } else {
        setInviteError(err?.message || "Could not invite operator number.");
      }
    }
  };

  const handleRevoke = async (memberId: string, label: string) => {
    try {
      await revokeMutation.mutateAsync(memberId);
      showToast({
        type: "warning",
        title: "Operator Access Revoked",
        message: `${label} will be treated as a customer on WhatsApp.`,
      });
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Revoke Failed",
        message: err?.message || "Could not revoke operator number.",
      });
    }
  };

  const handleMakePrimary = async (memberId: string, label: string) => {
    try {
      await makePrimaryMutation.mutateAsync(memberId);
      showToast({
        type: "success",
        title: "Primary Owner Transferred",
        message: `${label} is now primary owner.`,
      });
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Transfer Failed",
        message: err?.message || "Only another owner with dashboard login can become primary.",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
              WhatsApp Role &amp; Operator Numbers
            </span>
            <SourceBadge status={sourceStatus} size="sm" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
            Team &amp; Operator Numbers
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            {isLiveNumbers
              ? "Invite owners and agents to join this workspace on WhatsApp with JOIN <code> via /api/v1/workspace/numbers."
              : sourceStatus === "Not exposed by backend"
              ? "Operator numbers endpoint (/api/v1/workspace/numbers) returned 404/501; run backend migrations (alembic upgrade head) to switch live."
              : "WhatsApp incoming messages classify users as owners, agents, or buyers by normalized phone number."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsInviteOpen(true)}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-theme-accent text-white hover:opacity-90 flex items-center gap-1.5 shadow-sm self-start"
        >
          <UserPlus className="w-4 h-4" />
          <span>{isLiveNumbers ? "Invite WhatsApp Number" : "Invite Team Member"}</span>
        </button>
      </div>

      {/* Live Authenticated Owner Card */}
      {isAuthenticated && (
        <div className="p-4 rounded-2xl border border-theme-success/30 bg-theme-success/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-theme-success shrink-0" />
            <div>
              <div className="font-bold text-text-primary">
                Authenticated Account: {user.name}
              </div>
              <div className="text-text-secondary font-mono mt-0.5">
                WhatsApp Phone: {user.phone} · Workspace: {authTenant?.name || "None"} · Role:{" "}
                <strong className="uppercase">{user.role}</strong>
              </div>
            </div>
          </div>
          <SourceBadge status="Live" size="sm" />
        </div>
      )}

      {/* Latest Live Join-Code Card */}
      {latestInvitation && (
        <div className="p-4 rounded-2xl border border-theme-accent/40 bg-theme-accent/10 text-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-text-primary">
              Invitation Ready — Send JOIN Code on WhatsApp
            </span>
            <button
              type="button"
              onClick={() => setLatestInvitation(null)}
              className="text-[11px] text-text-secondary hover:text-text-primary"
            >
              Dismiss
            </button>
          </div>
          <p className="text-text-secondary">{latestInvitation.instructions}</p>
          <div className="flex flex-wrap items-center gap-2 font-mono">
            <span className="px-2.5 py-1 rounded-lg bg-theme-card border border-theme-border font-bold text-theme-accent">
              {latestInvitation.join_message}
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(latestInvitation.join_message);
                showToast({ type: "success", title: "Copied JOIN message" });
              }}
              className="px-2.5 py-1 rounded-lg border border-theme-border bg-theme-card hover:border-theme-accent flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </button>
            {latestInvitation.join_link && (
              <a
                href={latestInvitation.join_link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1 rounded-lg bg-theme-success text-white font-semibold flex items-center gap-1"
              >
                <span>Open WhatsApp Link</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      )}

      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : isError ? (
        <ErrorState
          title={
            (error as any)?.error_code === "OWNER_REQUIRED"
              ? "Owner Access Required"
              : "Could Not Load Team Roster"
          }
          message={
            (error as any)?.error_code === "OWNER_REQUIRED"
              ? "Only a workspace owner can view or manage WhatsApp operator numbers."
              : error?.message
          }
          onRetry={() => refetch()}
        />
      ) : (
        <div className="rounded-2xl border border-theme-border bg-theme-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-theme-secondary/20 border-b border-theme-border text-text-secondary uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="px-4 py-3">Member / Label</th>
                  <th className="px-4 py-3">Normalized Phone (WhatsApp ID)</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  {isLiveNumbers && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border/60">
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-theme-secondary/20 transition">
                    <td className="px-4 py-3.5 font-bold text-text-primary flex items-center gap-2">
                      <Users className="w-4 h-4 text-theme-accent shrink-0" />
                      <span>{m.display_name}</span>
                      {m.is_primary && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-theme-accent/15 text-theme-accent text-[10px] font-semibold">
                          <Crown className="w-3 h-3" />
                          Primary
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-text-secondary">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-theme-accent" />
                        {m.phone_number_normalized}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {isLiveNumbers ? (
                        <span className="px-2.5 py-1 rounded-lg border border-theme-border bg-theme-page text-text-primary font-semibold capitalize">
                          {m.role}
                        </span>
                      ) : (
                        <select
                          value={m.role}
                          onChange={(e) =>
                            handleRoleChange(
                              m.id,
                              e.target.value as "admin" | "dealer" | "operator"
                            )
                          }
                          className="px-2.5 py-1 rounded-lg border border-theme-border bg-theme-page text-text-primary font-semibold capitalize focus:outline-none focus:border-theme-accent"
                        >
                          <option value="admin">admin</option>
                          <option value="dealer">dealer</option>
                          <option value="operator">operator</option>
                        </select>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${
                          m.is_active
                            ? "bg-theme-success/15 text-theme-success border-theme-success/30"
                            : "bg-theme-warning/15 text-theme-warning border-theme-warning/30"
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {m.invite_status || (m.is_active ? "Active" : "Inactive")}
                      </span>
                    </td>
                    {isLiveNumbers && (
                      <td className="px-4 py-3.5 text-right space-x-2">
                        {!m.is_primary && m.role === "owner" && m.is_active && (
                          <button
                            type="button"
                            onClick={() => handleMakePrimary(m.id, m.display_name)}
                            className="px-2 py-1 rounded-lg border border-theme-border text-[11px] font-semibold hover:border-theme-accent"
                          >
                            Make Primary
                          </button>
                        )}
                        {!m.is_primary && m.invite_status !== "revoked" && (
                          <button
                            type="button"
                            onClick={() => handleRevoke(m.id, m.display_name)}
                            className="px-2 py-1 rounded-lg border border-theme-danger/40 text-theme-danger hover:bg-theme-danger/10 text-[11px] font-semibold inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Revoke</span>
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      <Modal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        title={isLiveNumbers ? "Invite WhatsApp Operator Number" : "Invite Team Member (Demo Preview)"}
        maxWidth="sm"
      >
        <form onSubmit={handleInviteSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-text-primary mb-1">
              {isLiveNumbers ? "Operator Label (Optional)" : "Display Name *"}
            </label>
            <input
              type="text"
              required={!isLiveNumbers}
              placeholder="e.g. Ali (Manager)"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>
          <div>
            <label className="block font-semibold text-text-primary mb-1">
              WhatsApp Phone *
            </label>
            <input
              type="text"
              required
              placeholder="+923001234567"
              value={invitePhone}
              onChange={(e) => setInvitePhone(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary font-mono focus:outline-none focus:border-theme-accent"
            />
          </div>
          <div>
            <label className="block font-semibold text-text-primary mb-1">Role</label>
            {isLiveNumbers ? (
              <select
                value={liveRole}
                onChange={(e) => setLiveRole(e.target.value as "owner" | "agent")}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
              >
                <option value="agent">Agent (Edits require owner approval)</option>
                <option value="owner">Co-Owner (Acts as owner on WhatsApp)</option>
              </select>
            ) : (
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as "dealer" | "operator" | "admin")}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
              >
                <option value="dealer">Dealer (Inventory + Visits)</option>
                <option value="operator">Operator (Approvals + Monitoring)</option>
                <option value="admin">Admin</option>
              </select>
            )}
          </div>

          {inviteError && (
            <div className="p-2.5 rounded-lg border border-theme-danger/40 bg-theme-danger/10 text-theme-danger font-medium">
              {inviteError}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-theme-border">
            <button
              type="button"
              onClick={() => setIsInviteOpen(false)}
              className="px-3.5 py-2 rounded-lg border border-theme-border font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={inviteDemoMutation.isPending || inviteNumberMutation.isPending}
              className="px-4 py-2 rounded-lg bg-theme-accent text-white font-semibold hover:opacity-90"
            >
              {inviteDemoMutation.isPending || inviteNumberMutation.isPending
                ? "Inviting..."
                : isLiveNumbers
                ? "Generate JOIN Code"
                : "Add Member"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
