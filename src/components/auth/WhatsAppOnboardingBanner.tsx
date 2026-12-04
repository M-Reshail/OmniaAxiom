"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { WhatsAppOnboardingModal } from "./WhatsAppOnboardingModal";
import { AlertTriangle, MessageSquare, ArrowRight, Building2 } from "lucide-react";

export function WhatsAppOnboardingBanner() {
  const { isAuthenticated, authTenant, whatsappSetupStatus, onboardingPrompt, user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!isAuthenticated) {
    return null;
  }

  if (!authTenant) {
    return (
      <div className="mb-4 p-3.5 sm:p-4 rounded-2xl border border-theme-accent/40 bg-theme-accent/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-theme-accent/20 text-theme-accent shrink-0 mt-0.5">
            <Building2 className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <div className="font-bold text-text-primary">
              Create Your First Business Workspace
            </div>
            <p className="text-text-secondary mt-0.5 leading-relaxed">
              You are signed in ({user.phone || user.name}), but no workspace is attached to this session yet. Set your name and create a workspace to manage inventory and WhatsApp automation.
            </p>
          </div>
        </div>

        <Link
          href="/tenants?onboarding=create"
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-theme-accent text-white hover:opacity-90 flex items-center gap-1.5 transition shadow-sm shrink-0 self-start sm:self-center"
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Create Workspace</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  if (whatsappSetupStatus !== "pending_number_selection") {
    return null;
  }

  return (
    <>
      <div className="mb-4 p-3.5 sm:p-4 rounded-2xl border border-theme-warning/40 bg-theme-warning/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-theme-warning/20 text-theme-warning shrink-0 mt-0.5">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <div className="font-bold text-text-primary flex items-center gap-1.5">
              <span>WhatsApp Business Number Setup Pending</span>
            </div>
            <p className="text-text-secondary mt-0.5 leading-relaxed">
              {onboardingPrompt?.message ||
                `Your owner phone (${user.phone}) is saved. Confirm whether to use it as your WhatsApp Business number or set a different one.`}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          type="button"
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-theme-accent text-white hover:opacity-90 flex items-center gap-1.5 transition shadow-sm shrink-0 self-start sm:self-center"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Complete Setup</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <WhatsAppOnboardingModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
