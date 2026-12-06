"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useChannelConfig, useUpdateChannelConfig } from "../../lib/api/channels/hooks";
import { WhatsAppOnboardingModal } from "../../components/auth/WhatsAppOnboardingModal";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import {
  Radio,
  Copy,
  Check,
  ShieldCheck,
  Phone,
  AlertTriangle,
  Save,
  KeyRound,
} from "lucide-react";

export default function ChannelsPage() {
  const { isAuthenticated, authTenant, whatsappSetupStatus } = useAuth();
  const { showToast } = useToast();

  const { data: channel, isLoading, isError, error, refetch } = useChannelConfig();
  const updateChannelMutation = useUpdateChannelConfig();

  const [isWaModalOpen, setIsWaModalOpen] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // Demo WABA Form State
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [wabaId, setWabaId] = useState("");
  const [verifyToken, setVerifyToken] = useState("");
  const [accessToken, setAccessToken] = useState("");

  useEffect(() => {
    if (channel) {
      setPhoneNumberId(authTenant?.whatsapp_phone_number_id || channel.phone_number_id);
      setWabaId(channel.waba_id);
      setVerifyToken(channel.verify_token);
    }
  }, [channel, authTenant]);

  const webhookCallbackUrl =
    channel?.webhook_url || "http://localhost:8000/api/v1/webhooks/whatsapp";

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(webhookCallbackUrl);
      setCopiedWebhook(true);
      showToast({ type: "success", title: "Webhook URL Copied" });
      setTimeout(() => setCopiedWebhook(false), 2000);
    } catch {
      showToast({ type: "error", title: "Could not copy to clipboard" });
    }
  };

  const handleSaveDemoChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateChannelMutation.mutateAsync({
        phone_number_id: phoneNumberId.trim(),
        waba_id: wabaId.trim(),
        verify_token: verifyToken.trim(),
      });
      setAccessToken(""); // Write-only field cleared immediately
      showToast({
        type: "success",
        title: "Channel Credentials Saved (Demo)",
        message: "Write-only Meta token cleared from memory.",
      });
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Save Failed",
        message: err?.message || "Could not update channel configuration.",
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
              WhatsApp Cloud API Hub
            </span>
            <SourceBadge status={isAuthenticated ? "Live" : "Demo"} size="sm" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
            WhatsApp Channels & Webhook Onboarding
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Configure your agency&apos;s WhatsApp Business number (live via{" "}
            <code>/api/v1/auth/tenant/whatsapp-number</code>) and inspect Meta Cloud API webhook settings.
          </p>
        </div>

        {isAuthenticated && (
          <button
            type="button"
            onClick={() => setIsWaModalOpen(true)}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-theme-accent text-white hover:opacity-90 flex items-center gap-1.5 shadow-sm self-start"
          >
            <Phone className="w-4 h-4" />
            <span>Configure Business Number</span>
          </button>
        )}
      </div>

      {/* Live Authenticated Tenant WhatsApp Status */}
      {isAuthenticated && authTenant && (
        <div className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-theme-border pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-theme-success" />
              <h2 className="text-base font-bold text-text-primary">
                Live Tenant WhatsApp Binding ({authTenant.name})
              </h2>
            </div>
            <SourceBadge status="Live" size="sm" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl border border-theme-border bg-theme-page">
              <div className="text-[10px] uppercase text-text-secondary font-bold">
                Setup Status
              </div>
              <div className="font-bold text-sm text-text-primary mt-1 font-mono">
                {whatsappSetupStatus}
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-theme-border bg-theme-page">
              <div className="text-[10px] uppercase text-text-secondary font-bold">
                Business WhatsApp Number
              </div>
              <div className="font-bold text-sm text-text-primary mt-1 font-mono">
                {authTenant.business_whatsapp_number || "Not selected yet"}
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-theme-border bg-theme-page">
              <div className="text-[10px] uppercase text-text-secondary font-bold">
                Meta Phone Number ID
              </div>
              <div className="font-bold text-sm text-text-primary mt-1 font-mono">
                {authTenant.whatsapp_phone_number_id || "Pending Meta ID"}
              </div>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="p-6 rounded-2xl border border-theme-border bg-theme-card text-xs text-text-secondary">
          Loading channel details...
        </div>
      ) : isError ? (
        <ErrorState
          title="Could Not Load Channel Config"
          message={error?.message}
          onRetry={() => refetch()}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Webhook Endpoint Info */}
          <div className="lg:col-span-5 p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-theme-border pb-3">
              <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                <Radio className="w-4 h-4 text-theme-accent" />
                <span>Inbound Meta Webhook</span>
              </h2>
              <SourceBadge status="Live" size="sm" />
            </div>

            <div>
              <span className="block font-semibold text-text-primary mb-1">
                Callback URL (Mounted in Backend)
              </span>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2.5 rounded-xl border border-theme-border bg-theme-page font-mono text-[11px] break-all">
                  {webhookCallbackUrl}
                </code>
                <button
                  type="button"
                  onClick={handleCopyWebhook}
                  className="p-2.5 rounded-xl border border-theme-border bg-theme-page hover:border-theme-accent transition"
                  title="Copy Webhook URL"
                >
                  {copiedWebhook ? (
                    <Check className="w-4 h-4 text-theme-success" />
                  ) : (
                    <Copy className="w-4 h-4 text-text-secondary" />
                  )}
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl border border-theme-border bg-theme-page space-y-1.5">
              <div className="font-bold text-text-primary">Security Requirements Enforced:</div>
              <ul className="space-y-1 text-text-secondary">
                <li>• Mandatory <code>X-Hub-Signature-256</code> HMAC verification</li>
                <li>• 24h Redis <code>wamid</code> deduplication + 3s turn debounce</li>
                <li>• <code>GET /api/v1/webhooks/whatsapp</code> Meta challenge verification</li>
              </ul>
            </div>

            <div className="p-3 rounded-xl border border-theme-warning/40 bg-theme-warning/10 flex items-start gap-2 text-[11px] text-text-primary">
              <AlertTriangle className="w-4 h-4 text-theme-warning shrink-0 mt-0.5" />
              <span>
                Numbers connected to WhatsApp Cloud API cannot simultaneously be logged into a
                personal WhatsApp mobile app.
              </span>
            </div>
          </div>

          {/* WABA Credentials Card (Demo Adapter unless /api/v1/channels exposed) */}
          <div className="lg:col-span-7 p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-theme-border pb-3">
              <div>
                <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-theme-accent" />
                  <span>WABA &amp; Meta App Credentials</span>
                </h2>
                <p className="text-[11px] text-text-secondary mt-0.5">
                  Full WABA secret rotation endpoints (<code>/api/v1/channels</code>) are not exposed yet;
                  Meta Phone Number IDs are bound by platform staff via{" "}
                  <Link href="/admin" className="text-theme-accent underline font-semibold">
                    Platform Admin
                  </Link>{" "}
                  (<code>PUT /api/v1/admin/workspaces/&#123;tenant_id&#125;/whatsapp-channel</code>).
                </p>
              </div>
              <SourceBadge status={channel?.source || "Demo"} size="sm" />
            </div>

            <form onSubmit={handleSaveDemoChannel} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-text-primary mb-1">
                    Phone Number ID
                  </label>
                  <input
                    type="text"
                    value={phoneNumberId}
                    onChange={(e) => setPhoneNumberId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-theme-border bg-theme-page font-mono text-text-primary focus:outline-none focus:border-theme-accent"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-text-primary mb-1">
                    WhatsApp Business Account ID (WABA)
                  </label>
                  <input
                    type="text"
                    value={wabaId}
                    onChange={(e) => setWabaId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-theme-border bg-theme-page font-mono text-text-primary focus:outline-none focus:border-theme-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-text-primary mb-1">
                  Webhook Verify Token
                </label>
                <input
                  type="text"
                  value={verifyToken}
                  onChange={(e) => setVerifyToken(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-theme-border bg-theme-page font-mono text-text-primary focus:outline-none focus:border-theme-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-text-primary mb-1">
                  Permanent Meta Access Token (Write-Only)
                </label>
                <input
                  type="password"
                  placeholder="EAAG... (never echoed back after save)"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-theme-border bg-theme-page font-mono text-text-primary focus:outline-none focus:border-theme-accent"
                />
              </div>

              <div className="flex justify-end pt-2 border-t border-theme-border">
                <button
                  type="submit"
                  disabled={updateChannelMutation.isPending}
                  className="px-4 py-2 rounded-xl bg-theme-accent text-white font-semibold hover:opacity-90 flex items-center gap-1.5 shadow-sm"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Channel Settings (Demo)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <WhatsAppOnboardingModal
        isOpen={isWaModalOpen}
        onClose={() => setIsWaModalOpen(false)}
      />
    </div>
  );
}
