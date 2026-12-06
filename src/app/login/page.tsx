"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import { ThemeToggle } from "../../components/common/ThemeToggle";
import { OmniAxiomLogo } from "../../components/common/OmniAxiomLogo";
import {
  pollWhatsappChallengeReal,
  startWhatsappSigninReal,
} from "../../lib/api/auth/real";
import { SigninStartResponse } from "../../lib/api/auth/schema";
import {
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
  ExternalLink,
  Copy,
  RefreshCw,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login, completeSessionAuth, enterDemoMode } = useAuth();
  const { backendReachable, setDemoMode } = useApp();
  const { showToast } = useToast();

  const [loginMethod, setLoginMethod] = useState<"whatsapp" | "email" | "phone">("whatsapp");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<SigninStartResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [passwordChallengeRequired, setPasswordChallengeRequired] = useState(false);
  const [challengePassword, setChallengePassword] = useState("");
  const [challengeActionBusy, setChallengeActionBusy] = useState(false);

  const finalizeWhatsappSignin = React.useCallback(
    (res: Awaited<ReturnType<typeof pollWhatsappChallengeReal>>) => {
      if (res.status !== "signed_in" || !res.auth) return;
      setPasswordChallengeRequired(false);
      setChallengePassword("");
      completeSessionAuth(res.auth);
      setDemoMode(false);
      if (!res.auth.tenant) {
        showToast({
          type: "info",
          title: res.is_new ? "Account Created via WhatsApp" : "Signed in via WhatsApp",
          message: "Create your business workspace to get started.",
        });
        router.push("/tenants?onboarding=create");
      } else {
        showToast({
          type: "success",
          title: `Welcome, ${res.auth.user?.full_name || res.auth.tenant.name}`,
          message: `Signed in to ${res.auth.tenant.name}.`,
        });
        router.push("/dashboard");
      }
    },
    [completeSessionAuth, router, setDemoMode, showToast]
  );

  useEffect(() => {
    if (!challenge) {
      setSecondsLeft(0);
      return;
    }
    setSecondsLeft(challenge.expires_in);
    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [challenge]);

  useEffect(() => {
    if (!challenge || passwordChallengeRequired) return;

    const intervalMs = Math.max(1500, (challenge.poll_interval || 2) * 1000);
    let stopped = false;

    const poll = async () => {
      if (stopped) return;
      try {
        const res = await pollWhatsappChallengeReal(
          challenge.challenge_id,
          challenge.challenge_secret
        );
        if (stopped) return;
        if (res.status === "signed_in" && res.auth) {
          stopped = true;
          finalizeWhatsappSignin(res);
        }
      } catch (err: any) {
        if (stopped) return;
        if (err?.status === 409 || err?.error_code === "ACCOUNT_PASSWORD_REQUIRED") {
          stopped = true;
          setPasswordChallengeRequired(true);
          setErrorMsg(null);
        } else if (err?.status === 403) {
          stopped = true;
          setChallenge(null);
          setPasswordChallengeRequired(false);
          setErrorMsg(err?.message || "This account is suspended or cannot sign in.");
        } else if (err?.status === 404) {
          stopped = true;
          setChallenge(null);
          setPasswordChallengeRequired(false);
          setErrorMsg("Sign-in code expired or already used. Request a new code.");
        }
      }
    };

    const pollId = window.setInterval(poll, intervalMs);
    return () => {
      stopped = true;
      window.clearInterval(pollId);
    };
  }, [challenge, finalizeWhatsappSignin, passwordChallengeRequired]);

  const handleConfirmChallengePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge) return;
    if (!challengePassword) {
      setErrorMsg("Enter that account's password, or choose Start New Account below.");
      return;
    }
    setErrorMsg(null);
    setChallengeActionBusy(true);
    try {
      const res = await pollWhatsappChallengeReal(
        challenge.challenge_id,
        challenge.challenge_secret,
        { accountPassword: challengePassword }
      );
      if (res.status === "signed_in" && res.auth) {
        finalizeWhatsappSignin(res);
      }
    } catch (err: any) {
      if (err?.status === 404) {
        setChallenge(null);
        setPasswordChallengeRequired(false);
        setChallengePassword("");
        setErrorMsg("Sign-in code expired or already used. Request a new code.");
      } else {
        setErrorMsg(err?.message || "Incorrect password for that account.");
      }
    } finally {
      setChallengeActionBusy(false);
    }
  };

  const handleClaimNewWhatsappAccount = async () => {
    if (!challenge) return;
    setErrorMsg(null);
    setChallengeActionBusy(true);
    try {
      const res = await pollWhatsappChallengeReal(
        challenge.challenge_id,
        challenge.challenge_secret,
        { newAccount: true }
      );
      if (res.status === "signed_in" && res.auth) {
        finalizeWhatsappSignin(res);
      }
    } catch (err: any) {
      if (err?.status === 404) {
        setChallenge(null);
        setPasswordChallengeRequired(false);
      }
      setErrorMsg(err?.message || "Could not create a fresh account for this phone.");
    } finally {
      setChallengeActionBusy(false);
    }
  };

  const handleStartWhatsappSignin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setPasswordChallengeRequired(false);
    setChallengePassword("");
    if (!phoneNumber.trim()) {
      setErrorMsg("Please enter your WhatsApp phone number.");
      return;
    }
    setIsSubmitting(true);
    try {
      const started = await startWhatsappSigninReal({
        phone_number: phoneNumber.trim(),
      });
      setChallenge(started);
      showToast({
        type: "info",
        title: "WhatsApp Sign-In Code Ready",
        message: `Send "${started.message}" to ${started.platform_number}.`,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not start WhatsApp sign-in.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (loginMethod === "email" && !email.trim()) {
      setErrorMsg("Please enter your registered email address.");
      return;
    }
    if (loginMethod === "phone" && !phoneNumber.trim()) {
      setErrorMsg("Please enter your registered phone number.");
      return;
    }
    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login({
        email: loginMethod === "email" ? email.trim() : null,
        phone_number: loginMethod === "phone" ? phoneNumber.trim() : null,
        password,
      });
      setDemoMode(false);
      if (!res.tenant) {
        showToast({
          type: "info",
          title: `Welcome, ${res.account?.full_name || "Account"}`,
          message: "Create a workspace to manage your business.",
        });
        router.push("/tenants?onboarding=create");
      } else {
        showToast({
          type: "success",
          title: `Welcome back, ${res.user?.full_name || res.tenant.name}`,
          message:
            res.whatsapp_setup_status === "pending_number_selection"
              ? "Finish selecting your WhatsApp Business number to go live."
              : `Signed in to ${res.tenant.name}.`,
        });
        router.push("/dashboard");
      }
    } catch (err: any) {
      if (err?.status === 429) {
        setErrorMsg("Too many failed login attempts. Please wait 15 minutes before retrying.");
      } else {
        setErrorMsg(err?.message || "Invalid credentials or backend unreachable.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinueDemo = () => {
    enterDemoMode();
    setDemoMode(true);
    showToast({
      type: "info",
      title: "Demo Mode Active",
      message: "Exploring OmniAxiom with realistic multi-tenant sample data.",
    });
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-theme-page text-text-primary flex flex-col justify-between p-4 sm:p-6 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-orange-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-orange-600/10 blur-[120px]" />

      <div className="flex items-center justify-between max-w-5xl w-full mx-auto relative z-10">
        <Link href="/" className="flex items-center gap-2.5">
          <OmniAxiomLogo size="lg" showSubtitle subtitle="Autonomous Conversational Ops" />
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

      <div className="max-w-md w-full mx-auto my-8 relative z-10">
        <div className="theme-card p-6 sm:p-8 rounded-3xl border-t border-t-orange-500/20 space-y-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-theme-accent">
              Agency Owner Sign In
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-text-primary mt-1">
              Sign in to your workspace
            </h1>
            <p className="text-xs text-text-secondary mt-1">
              Access your tenant inventory, dynamic schema, memory diagnostics, and WhatsApp onboarding.
            </p>
          </div>

          {/* Login Method Toggle */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-theme-secondary/30 border border-theme-border">
            <button
              type="button"
              onClick={() => {
                setLoginMethod("whatsapp");
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${loginMethod === "whatsapp"
                  ? "bg-theme-card text-text-primary shadow-xs border border-theme-border"
                  : "text-text-secondary hover:text-text-primary"
                }`}
            >
              <MessageCircle className="w-3.5 h-3.5 text-theme-success" />
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMethod("email");
                setChallenge(null);
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${loginMethod === "email"
                  ? "bg-theme-card text-text-primary shadow-xs border border-theme-border"
                  : "text-text-secondary hover:text-text-primary"
                }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMethod("phone");
                setChallenge(null);
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${loginMethod === "phone"
                  ? "bg-theme-card text-text-primary shadow-xs border border-theme-border"
                  : "text-text-secondary hover:text-text-primary"
                }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Password</span>
            </button>
          </div>

          {loginMethod === "whatsapp" ? (
            challenge ? (
              passwordChallengeRequired ? (
                <div className="space-y-4 text-xs">
                  <div className="p-4 rounded-2xl border border-theme-warning/40 bg-theme-warning/10 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-text-primary flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-theme-warning" />
                        <span>Phone Proven — Confirm Account Ownership</span>
                      </span>
                      <span className="font-mono text-[11px] text-text-secondary">
                        {secondsLeft}s left
                      </span>
                    </div>
                    <p className="text-[11px] text-text-secondary leading-relaxed">
                      <b className="font-mono text-text-primary">{phoneNumber}</b> was previously
                      entered on an account with a password and never verified. To prevent account
                      takeover, either enter that account&apos;s password or start a fresh account for
                      this phone.
                    </p>
                  </div>

                  <form onSubmit={handleConfirmChallengePassword} className="space-y-3">
                    <div>
                      <label className="block font-semibold text-text-primary mb-1">
                        Existing Account Password
                      </label>
                      <div className="relative">
                        <Lock className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          autoComplete="current-password"
                          placeholder="Enter account password (X-Account-Password)"
                          value={challengePassword}
                          onChange={(e) => setChallengePassword(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
                        />
                      </div>
                    </div>

                    {errorMsg && (
                      <div className="p-3 rounded-xl border border-theme-danger/40 bg-theme-danger/10 text-theme-danger font-medium flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={challengeActionBusy}
                      className="w-full py-2.5 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>
                        {challengeActionBusy ? "Verifying..." : "Verify Password & Sign In"}
                      </span>
                    </button>
                  </form>

                  <div className="pt-2 border-t border-theme-border space-y-2">
                    <button
                      type="button"
                      disabled={challengeActionBusy}
                      onClick={handleClaimNewWhatsappAccount}
                      className="w-full py-2.5 rounded-xl border border-theme-accent/50 bg-theme-accent/10 text-theme-accent hover:bg-theme-accent/20 font-bold transition disabled:opacity-50"
                    >
                      Not your existing account? Create a Brand-New Account
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setChallenge(null);
                        setPasswordChallengeRequired(false);
                        setChallengePassword("");
                        setErrorMsg(null);
                      }}
                      className="w-full py-2 rounded-xl border border-theme-border bg-theme-page text-text-secondary hover:text-text-primary font-semibold transition"
                    >
                      Use a different phone number
                    </button>
                  </div>
                </div>
              ) : (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl border border-theme-success/30 bg-theme-success/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-text-primary flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 text-theme-success animate-spin" />
                      Waiting for WhatsApp message...
                    </span>
                    <span className="font-mono text-[11px] text-text-secondary">
                      {secondsLeft}s left
                    </span>
                  </div>
                  <p className="text-[11px] text-text-secondary leading-relaxed">
                    From <b className="font-mono text-text-primary">{phoneNumber}</b>, send this exact message to{" "}
                    <b className="font-mono text-text-primary">{challenge.platform_number}</b>:
                  </p>
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-theme-page border border-theme-border font-mono font-bold text-sm text-theme-accent">
                    <span>{challenge.message}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(challenge.message);
                        showToast({ type: "success", title: "Copied sign-in code" });
                      }}
                      className="p-1.5 rounded-lg border border-theme-border text-text-secondary hover:text-text-primary"
                      title="Copy message"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl border border-theme-danger/40 bg-theme-danger/10 text-theme-danger font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <a
                  href={challenge.wa_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-full bg-theme-success text-white font-bold text-xs transition flex items-center justify-center gap-2 hover:opacity-90"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Open WhatsApp with Code Prefilled</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setChallenge(null);
                    setPasswordChallengeRequired(false);
                    setChallengePassword("");
                  }}
                  className="w-full py-2 rounded-xl border border-theme-border bg-theme-page text-text-secondary hover:text-text-primary font-semibold transition"
                >
                  Use a different phone number
                </button>
              </div>
              )
            ) : (
              <form onSubmit={handleStartWhatsappSignin} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-text-primary mb-1.5">
                    Your WhatsApp Number (Sign In or Sign Up)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      autoComplete="tel"
                      placeholder="+92 300 1234567 or 03001234567"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-theme-border bg-theme-page text-text-primary font-mono focus:outline-none focus:border-theme-accent"
                    />
                  </div>
                  <p className="text-[11px] text-text-secondary mt-1.5">
                    Passwordless WhatsApp verification via <code>POST /api/v1/auth/start</code>. New numbers automatically create an account.
                  </p>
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
                  <MessageCircle className="w-4 h-4" />
                  <span>{isSubmitting ? "Generating Code..." : "Continue with WhatsApp"}</span>
                </button>
              </form>
            )
          ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {loginMethod === "email" ? (
              <div>
                <label className="block font-semibold text-text-primary mb-1.5">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="owner@agency.pk"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block font-semibold text-text-primary mb-1.5">
                  Dealer / Owner Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    autoComplete="tel"
                    placeholder="+92 300 1234567 or 03001234567"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-theme-border bg-theme-page text-text-primary font-mono focus:outline-none focus:border-theme-accent"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block font-semibold text-text-primary mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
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
              <LogIn className="w-4 h-4" />
              <span>{isSubmitting ? "Signing In..." : "Sign In"}</span>
            </button>
          </form>
          )}

          <div className="pt-4 border-t border-theme-border space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-text-secondary">New agency?</span>
              <Link
                href="/register"
                className="font-bold text-theme-accent hover:underline flex items-center gap-1"
              >
                <span>Create Owner Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <button
              type="button"
              onClick={handleContinueDemo}
              className="w-full py-2 rounded-xl border border-theme-border bg-theme-page hover:border-theme-accent text-text-primary font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-theme-accent" />
              <span>Explore Dashboard in Demo Mode</span>
            </button>
          </div>
        </div>
      </div>

      <div className="text-center text-[11px] text-text-secondary">
        JWT Bearer authentication with tenant-scoped PostgreSQL RLS
      </div>
    </div>
  );
}
