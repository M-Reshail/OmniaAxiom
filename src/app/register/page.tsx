"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import { useDomains } from "../../lib/api/auth/hooks";
import { ThemeToggle } from "../../components/common/ThemeToggle";
import { OmniAxiomLogo } from "../../components/common/OmniAxiomLogo";
import {
  User,
  Building2,
  Mail,
  Phone,
  Lock,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { register, enterDemoMode } = useAuth();
  const { backendReachable, setDemoMode } = useApp();
  const { showToast } = useToast();
  const { data: domainOptions = [] } = useDomains();

  const [fullName, setFullName] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("property");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");

  // Optional Step 2 WhatsApp decision during signup
  const [waChoice, setWaChoice] = useState<"later" | "same" | "custom">("later");
  const [customBusinessPhone, setCustomBusinessPhone] = useState("");
  const [confirmNotOnWhatsapp, setConfirmNotOnWhatsapp] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }

    if (waChoice !== "later" && !confirmNotOnWhatsapp) {
      setErrorMsg(
        "Please confirm that the WhatsApp Business number is NOT currently registered on a personal WhatsApp mobile app."
      );
      return;
    }

    if (waChoice === "custom" && customBusinessPhone.trim().length < 7) {
      setErrorMsg("Please enter a valid custom WhatsApp Business number.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await register({
        full_name: fullName.trim(),
        agency_name: agencyName.trim(),
        email: email.trim(),
        phone_number: phoneNumber.trim(),
        password,
        domain: selectedDomain || "property",
        use_as_business_number:
          waChoice === "later" ? null : waChoice === "same",
        business_whatsapp_number:
          waChoice === "custom" ? customBusinessPhone.trim() : null,
        confirm_not_on_whatsapp: waChoice !== "later" ? confirmNotOnWhatsapp : false,
      });

      setDemoMode(false);
      showToast({
        type: "success",
        title: `Agency "${res.tenant?.name || agencyName.trim()}" created!`,
        message:
          res.whatsapp_setup_status === "pending_number_selection"
            ? "Next step: confirm your WhatsApp Business number."
            : "Your workspace and WhatsApp number are saved.",
      });
      router.push("/dashboard");
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not create account. Please check your inputs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-theme-page text-text-primary flex flex-col justify-between p-4 sm:p-6 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-orange-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-orange-600/10 blur-[120px]" />

      <div className="flex items-center justify-between max-w-5xl w-full mx-auto relative z-10">
        <Link href="/" className="flex items-center gap-2.5">
          <OmniAxiomLogo size="lg" showSubtitle subtitle="Multi-Tenant Agency Onboarding" />
        </Link>

        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold flex items-center gap-1.5 ${backendReachable
                ? "bg-theme-success/10 border-theme-success/30 text-theme-success"
                : "bg-theme-warning/10 border-theme-warning/30 text-theme-warning"
              }`}
          >
            {backendReachable ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Backend Online</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Backend Offline</span>
              </>
            )}
          </span>
          <ThemeToggle variant="circle" />
        </div>
      </div>

      <div className="max-w-lg w-full mx-auto my-8 relative z-10">
        <div className="theme-card p-6 sm:p-8 rounded-3xl border-t border-t-orange-500/20 space-y-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-theme-accent">
              Step 1: Agency & Owner Registration
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-text-primary mt-1">
              Create your agency workspace
            </h1>
            <p className="text-xs text-text-secondary mt-1">
              Creates an isolated tenant and registers your owner phone as your WhatsApp dealer identity.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-text-primary mb-1">
                  Owner Full Name
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Muhammad Usman"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-text-primary mb-1">
                  Agency Name
                </label>
                <div className="relative">
                  <Building2 className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Lahore Prime Estates"
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-text-primary mb-1">
                  Business Vertical (<code>GET /api/v1/domains</code>)
                </label>
                <select
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
                >
                  {(domainOptions.length > 0
                    ? domainOptions
                    : [{ key: "property", display_name: "Real Estate & Housing" }]
                  ).map((d) => (
                    <option key={d.key} value={d.key}>
                      {d.display_name} ({d.key})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-text-primary mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="owner@agency.pk"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-text-primary mb-1">
                  Owner Phone (WhatsApp Dealer ID)
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="+923001234567"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary font-mono focus:outline-none focus:border-theme-accent"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Password (min 8 characters)
              </label>
              <div className="relative">
                <Lock className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Choose a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
                />
              </div>
            </div>

            {/* Optional Business WhatsApp Selection */}
            <div className="p-3.5 rounded-xl border border-theme-border bg-theme-page space-y-2.5">
              <div className="font-bold text-text-primary">
                WhatsApp Business API Number (Optional now)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: "later", label: "Decide After Signup" },
                  { id: "same", label: "Use Owner Phone" },
                  { id: "custom", label: "Different Number" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWaChoice(opt.id as "later" | "same" | "custom")}
                    className={`px-2.5 py-2 rounded-lg border font-semibold transition ${waChoice === opt.id
                        ? "border-theme-accent bg-theme-accent/10 text-theme-accent"
                        : "border-theme-border bg-theme-card text-text-secondary hover:text-text-primary"
                      }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {waChoice === "custom" && (
                <input
                  type="text"
                  placeholder="Dedicated business number e.g. +923007654321"
                  value={customBusinessPhone}
                  onChange={(e) => setCustomBusinessPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-card text-text-primary font-mono focus:outline-none focus:border-theme-accent"
                />
              )}

              {waChoice !== "later" && (
                <label className="flex items-start gap-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmNotOnWhatsapp}
                    onChange={(e) => setConfirmNotOnWhatsapp(e.target.checked)}
                    className="mt-0.5 accent-theme-accent"
                  />
                  <span className="text-[11px] text-text-secondary leading-relaxed">
                    I confirm this WhatsApp Business number is <strong>NOT</strong> currently registered on a personal WhatsApp mobile app.
                  </span>
                </label>
              )}
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl border border-theme-danger/40 bg-theme-danger/10 text-theme-danger font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs transition btn-glow-orange flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{isSubmitting ? "Creating Agency..." : "Create Agency & Sign In"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-theme-border space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-text-secondary">Prefer passwordless WhatsApp signup?</span>
              <Link href="/login" className="font-bold text-theme-success hover:underline">
                Continue with WhatsApp
              </Link>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-secondary">Already registered?</span>
              <Link href="/login" className="font-bold text-theme-accent hover:underline">
                Sign In instead
              </Link>
            </div>

            <button
              type="button"
              onClick={() => {
                enterDemoMode();
                setDemoMode(true);
                router.push("/dashboard");
              }}
              className="w-full py-2 rounded-xl border border-theme-border bg-theme-page hover:border-theme-accent text-text-primary font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-theme-accent" />
              <span>Explore in Demo Mode</span>
            </button>
          </div>
        </div>
      </div>

      <div className="text-center text-[11px] text-text-secondary">
        Tenant domain initialized as <code className="font-mono">{selectedDomain || "property"}</code>
      </div>
    </div>
  );
}
