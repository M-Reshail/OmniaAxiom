"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "../../context/AppContext";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useToast } from "../../context/ToastContext";
import {
  useChangeOwnerPhone,
  useRequirements,
  useUpdateProfile,
} from "../../lib/api/auth/hooks";
import { WhatsAppOnboardingModal } from "../../components/auth/WhatsAppOnboardingModal";
import { BusinessVerificationCard } from "../../components/settings/BusinessVerificationCard";
import { SourceBadge } from "../../components/common/SourceBadge";
import {
  Sun,
  Moon,
  Database,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Phone,
  Lock,
  LogIn,
  MessageSquare,
} from "lucide-react";

export default function SettingsPage() {
  const {
    activeTenant,
    isDemoMode,
    toggleDemoMode,
    backendReachable,
    refreshBackendStatus,
  } = useApp();
  const { isAuthenticated, account, user, authTenant, whatsappSetupStatus } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const changePhoneMutation = useChangeOwnerPhone();
  const updateProfileMutation = useUpdateProfile();
  const { data: requirementsData } = useRequirements();

  const [fullNameInput, setFullNameInput] = useState(account?.full_name || "");
  const [newPhone, setNewPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [phoneResultMsg, setPhoneResultMsg] = useState<string | null>(null);
  const [askUpdateBusinessNum, setAskUpdateBusinessNum] = useState(false);
  const [isWaModalOpen, setIsWaModalOpen] = useState(false);

  const handleSaveFullName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullNameInput.trim()) return;
    try {
      await updateProfileMutation.mutateAsync({ full_name: fullNameInput.trim() });
      showToast({
        type: "success",
        title: "Profile Updated",
        message: "Account display name saved via /api/v1/auth/me/profile.",
      });
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Profile Update Failed",
        message: err?.message || "Could not update profile name.",
      });
    }
  };

  const handleChangePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneResultMsg(null);
    setAskUpdateBusinessNum(false);

    if (!newPhone.trim() || !currentPassword) {
      showToast({
        type: "warning",
        title: "Missing Fields",
        message: "Enter your new phone number and current password.",
      });
      return;
    }

    try {
      const res = await changePhoneMutation.mutateAsync({
        new_phone_number: newPhone.trim(),
        current_password: currentPassword,
      });
      setPhoneResultMsg(res.message);
      setAskUpdateBusinessNum(res.ask_update_business_number);
      setNewPhone("");
      setCurrentPassword("");
      showToast({
        type: "success",
        title: "Owner Phone Updated",
        message: "WhatsApp dealer identity updated.",
      });
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Phone Update Failed",
        message: err?.message || "Verify your current password and phone format.",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-theme-accent mb-1">
          Configuration &amp; Environment
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
          Platform &amp; Account Settings
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Manage appearance tokens, API integration mode, and authenticated owner security.
        </p>
      </div>

      {/* Owner Account & Security Panel (Live when authenticated) */}
      <div className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-theme-border pb-3">
          <div>
            <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-theme-accent" />
              <span>Owner Account &amp; WhatsApp Dealer Identity</span>
            </h2>
            <p className="text-xs text-text-secondary">
              Managed via <code>/api/v1/auth/me/phone</code> and{" "}
              <code>/api/v1/auth/tenant/whatsapp-number</code>.
            </p>
          </div>
          <SourceBadge status={isAuthenticated ? "Live" : "Demo"} size="sm" />
        </div>

        {isAuthenticated ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
            <div className="lg:col-span-5 p-4 rounded-xl border border-theme-border bg-theme-page space-y-2.5">
              <div className="font-bold text-text-primary">Current Authenticated Profile</div>
              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-text-secondary">Owner Name:</span>
                  <span className="text-text-primary font-semibold">{user.name}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-text-secondary">Email:</span>
                  <span className="text-text-primary">{user.email || "N/A"}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-text-secondary">Dealer Phone:</span>
                  <span className="text-text-primary font-bold">{user.phone}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-text-secondary">Business WhatsApp:</span>
                  <span className="text-text-primary">
                    {authTenant?.business_whatsapp_number || "Not configured"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-text-secondary">WA Setup Status:</span>
                  <span className="text-theme-accent font-semibold">{whatsappSetupStatus}</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsWaModalOpen(true)}
                  className="w-full py-2 rounded-xl border border-theme-border bg-theme-card hover:border-theme-accent font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-theme-accent" />
                  <span>Update Business WhatsApp Number</span>
                </button>

                <form onSubmit={handleSaveFullName} className="flex gap-2 pt-2 border-t border-theme-border">
                  <input
                    type="text"
                    placeholder={account?.full_name || "Set your full name"}
                    value={fullNameInput}
                    onChange={(e) => setFullNameInput(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-theme-border bg-theme-card text-text-primary text-[11px] focus:outline-none focus:border-theme-accent"
                  />
                  <button
                    type="submit"
                    disabled={updateProfileMutation.isPending}
                    className="px-3 py-1.5 rounded-lg bg-theme-accent text-white text-[11px] font-semibold hover:opacity-90 disabled:opacity-50"
                  >
                    Save Name
                  </button>
                </form>
              </div>
            </div>

            <form onSubmit={handleChangePhone} className="lg:col-span-7 space-y-3">
              <div className="font-bold text-text-primary">
                Change Owner / Dealer Phone Number
              </div>
              <p className="text-[11px] text-text-secondary">
                Re-authentication with your current password is required because this number
                identifies you as the agency dealer on WhatsApp.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-text-primary mb-1">
                    New Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="+923001234567"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-theme-border bg-theme-page font-mono text-text-primary focus:outline-none focus:border-theme-accent"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-text-primary mb-1">
                    Current Password
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      placeholder="Verify password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
                    />
                  </div>
                </div>
              </div>

              {phoneResultMsg && (
                <div className="p-3 rounded-xl border border-theme-info/30 bg-theme-info/10 text-text-primary space-y-2">
                  <div>{phoneResultMsg}</div>
                  {askUpdateBusinessNum && (
                    <button
                      type="button"
                      onClick={() => setIsWaModalOpen(true)}
                      className="px-3 py-1.5 rounded-lg bg-theme-accent text-white font-semibold text-[11px]"
                    >
                      Update Business WhatsApp Number Now
                    </button>
                  )}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={changePhoneMutation.isPending}
                  className="px-4 py-2 rounded-xl bg-theme-accent text-white font-semibold hover:opacity-90 shadow-sm disabled:opacity-50"
                >
                  {changePhoneMutation.isPending ? "Updating..." : "Update Owner Phone"}
                </button>
              </div>
            </form>
          </div>
        ) : null}

        {isAuthenticated && (requirementsData?.requirements?.length ?? 0) > 0 && (
          <div className="p-4 rounded-xl border border-theme-border bg-theme-page space-y-2.5 text-xs">
            <div className="font-bold text-text-primary">
              Workspace Requirements &amp; Quota Readiness (<code>/api/v1/auth/me/requirements</code>)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {requirementsData!.requirements.map((req) => (
                <div
                  key={req.action}
                  className={`p-2.5 rounded-lg border ${
                    req.allowed
                      ? "border-theme-success/30 bg-theme-success/5"
                      : "border-theme-warning/30 bg-theme-warning/5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="font-bold text-text-primary">{req.action}</span>
                    <span className={req.allowed ? "text-theme-success" : "text-theme-warning"}>
                      {req.allowed ? "READY" : "ACTION NEEDED"}
                    </span>
                  </div>
                  {!req.allowed && req.missing[0] && (
                    <div className="text-[11px] text-text-secondary mt-1">
                      {req.missing[0].message}
                    </div>
                  )}
                  {req.next_endpoint && !req.allowed && (
                    <div className="text-[10px] font-mono text-theme-accent mt-1">
                      Next: {req.next_endpoint}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {!isAuthenticated && (
          <div className="p-4 rounded-xl border border-theme-border bg-theme-page flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="text-text-secondary">
              You are currently in <strong>Demo Session</strong>. Sign in or register an agency
              owner account to manage live dealer phone credentials and WhatsApp Business setup.
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-xl bg-theme-accent text-white font-semibold hover:opacity-90 flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
              <Link
                href="/register"
                className="px-3.5 py-2 rounded-xl border border-theme-border bg-theme-card font-semibold hover:border-theme-accent"
              >
                Register Agency
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Business Identity Verification (CNIC, PR #20) */}
      <BusinessVerificationCard />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appearance & Theming Section */}
        <div className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-theme-border pb-3">
            <div>
              <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                <Sun className="w-4 h-4 text-theme-accent" />
                <span>Appearance &amp; Color System</span>
              </h2>
              <p className="text-xs text-text-secondary">
                Obsidian Dark &amp; Ice-Mist Light enterprise design tokens.
              </p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <span className="font-bold text-text-primary block mb-2">
                Active Theme Foundation
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setTheme("light")}
                  className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                    theme === "light"
                      ? "border-theme-accent bg-theme-secondary/40 ring-2 ring-theme-accent/20"
                      : "border-theme-border bg-theme-page hover:border-theme-accent/40"
                  }`}
                >
                  <Sun className="w-4 h-4 text-theme-accent" />
                  <div>
                    <div className="font-bold text-text-primary">
                      Ice-Mist Light
                    </div>
                    <div className="text-[10px] text-text-secondary">
                      Canvas: #ECF3F8
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setTheme("dark")}
                  className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                    theme === "dark"
                      ? "border-theme-accent bg-theme-secondary/40 ring-2 ring-theme-accent/20"
                      : "border-theme-border bg-theme-page hover:border-theme-accent/40"
                  }`}
                >
                  <Moon className="w-4 h-4 text-theme-accent" />
                  <div>
                    <div className="font-bold text-text-primary">
                      Obsidian Dark
                    </div>
                    <div className="text-[10px] text-text-secondary">
                      Canvas: #070708
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Token Table */}
            <div className="pt-2">
              <span className="font-bold text-text-primary block mb-1.5">
                Design System Palette Matrix:
              </span>
              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="p-2 rounded-lg bg-theme-page border border-theme-border flex items-center justify-between">
                  <span className="text-text-secondary">Primary Accent:</span>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-theme-accent" />
                    <b>#EA580C (Burnt Orange)</b>
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-theme-page border border-theme-border flex items-center justify-between">
                  <span className="text-text-secondary">Page Background:</span>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-theme-page border border-theme-border" />
                    <b>{theme === "light" ? "#ECF3F8" : "#070708"}</b>
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-theme-page border border-theme-border flex items-center justify-between">
                  <span className="text-text-secondary">Cards / Surfaces:</span>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-theme-card border border-theme-border" />
                    <b>{theme === "light" ? "#FFFFFF" : "#0F1013"}</b>
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-theme-page border border-theme-border flex items-center justify-between">
                  <span className="text-text-secondary">Success Token:</span>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-theme-success" />
                    <b>{theme === "light" ? "#15803D" : "#22C55E"}</b>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* API & Backend Integration Mode */}
        <div className="p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-theme-border pb-3">
            <div>
              <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                <Database className="w-4 h-4 text-theme-accent" />
                <span>Backend API &amp; Data Mode</span>
              </h2>
              <p className="text-xs text-text-secondary">
                Configure runtime integration with the FastAPI backend.
              </p>
            </div>

            <button
              onClick={() => refreshBackendStatus()}
              className="p-1.5 rounded-lg border border-theme-border text-text-secondary hover:text-text-primary"
              title="Ping Backend"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-theme-page border border-theme-border space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-text-primary">
                  FastAPI Health Status:
                </span>
                {backendReachable ? (
                  <span className="text-theme-success font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Connected (Port 8000)
                  </span>
                ) : (
                  <span className="text-theme-warning font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Offline (Localhost:8000)
                  </span>
                )}
              </div>

              <div className="text-text-secondary text-[11px] leading-relaxed">
                When the backend server (<code>uvicorn backend.main:app</code>) is
                running and you are signed in, mounted endpoints (<code>/auth</code>,{" "}
                <code>/workspaces</code>, <code>/workspace/numbers</code>,{" "}
                <code>/workspace/verification</code>, <code>/domains</code>,{" "}
                <code>/approvals</code>, <code>/fields</code>, <code>/properties</code>,{" "}
                <code>/memory</code>, <code>/calendar</code>) route live through Next.js rewrites to port 8000.
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-theme-page border border-theme-border">
              <div>
                <span className="font-bold text-text-primary block">
                  Data Simulation Mode
                </span>
                <span className="text-[11px] text-text-secondary">
                  Controls mounted endpoints (requires sign-in for Live API)
                </span>
              </div>

              <button
                onClick={toggleDemoMode}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  isDemoMode
                    ? "bg-theme-accent text-white"
                    : "bg-theme-secondary text-text-primary"
                }`}
              >
                {isDemoMode ? "Demo Mode Active" : "Live API Active"}
              </button>
            </div>

            <div className="space-y-1 font-mono text-[11px] text-text-secondary">
              <div>• Proxy Path: /api/backend/v1/* → http://localhost:8000/api/v1/*</div>
              <div>• Webhook Inbound: http://localhost:8000/api/v1/webhooks/whatsapp</div>
              <div>• Current Tenant: {activeTenant.name} ({activeTenant.id})</div>
              <div>
                • Staff Operations:{" "}
                <Link href="/admin" className="text-theme-accent underline font-sans font-semibold">
                  Open Platform Admin Console (/admin)
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <WhatsAppOnboardingModal
        isOpen={isWaModalOpen}
        onClose={() => setIsWaModalOpen(false)}
      />
    </div>
  );
}
