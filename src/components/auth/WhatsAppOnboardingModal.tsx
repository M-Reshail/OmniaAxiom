"use client";

import React, { useEffect, useState } from "react";
import { Modal } from "../common/Modal";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useSetBusinessWhatsappNumber } from "../../lib/api/auth/hooks";
import { AlertTriangle, CheckCircle2, Phone, ShieldCheck } from "lucide-react";

interface WhatsAppOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WhatsAppOnboardingModal({ isOpen, onClose }: WhatsAppOnboardingModalProps) {
  const { user, authTenant, onboardingPrompt } = useAuth();
  const { showToast } = useToast();
  const setNumberMutation = useSetBusinessWhatsappNumber();

  const savedOwnerPhone = onboardingPrompt?.saved_owner_phone || user.phone;

  const [useSamePhone, setUseSamePhone] = useState(true);
  const [customPhone, setCustomPhone] = useState("");
  const [phoneNumberId, setPhoneNumberId] = useState(authTenant?.whatsapp_phone_number_id || "");
  const [confirmedNotOnWhatsapp, setConfirmedNotOnWhatsapp] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFormError(null);
      setPhoneNumberId(authTenant?.whatsapp_phone_number_id || "");
      if (authTenant?.business_whatsapp_number && authTenant.business_whatsapp_number !== savedOwnerPhone) {
        setUseSamePhone(false);
        setCustomPhone(authTenant.business_whatsapp_number);
      } else {
        setUseSamePhone(true);
      }
    }
  }, [isOpen, authTenant, savedOwnerPhone]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!confirmedNotOnWhatsapp) {
      setFormError(
        "Please confirm that this phone number is NOT currently registered on a personal WhatsApp mobile app."
      );
      return;
    }

    if (!useSamePhone && customPhone.trim().length < 7) {
      setFormError("Please enter a valid WhatsApp Business phone number (e.g. +923001234567).");
      return;
    }

    const trimmedId = phoneNumberId.trim();
    if (trimmedId && !/^\d{5,100}$/.test(trimmedId)) {
      setFormError("Meta Phone Number ID must be digits only (at least 5 digits).");
      return;
    }

    try {
      await setNumberMutation.mutateAsync({
        use_same_as_owner_phone: useSamePhone,
        custom_business_phone: useSamePhone ? null : customPhone.trim(),
        confirm_not_registered_on_whatsapp: confirmedNotOnWhatsapp,
        whatsapp_phone_number_id: trimmedId || null,
      });

      showToast({
        type: "success",
        title: "WhatsApp Business Number Saved",
        message: trimmedId
          ? "Channel connected and synced for webhook routing."
          : "Number confirmed! Add your Meta Phone Number ID anytime in Channels.",
      });
      onClose();
    } catch (err: any) {
      setFormError(err?.message || "Failed to save WhatsApp Business number.");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Configure WhatsApp Business Number"
      description="Step 2 of agency onboarding: choose the WhatsApp number your customers will message."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="p-3 rounded-xl border border-theme-warning/40 bg-theme-warning/10 flex items-start gap-2.5 text-text-primary">
          <AlertTriangle className="w-4 h-4 text-theme-warning shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Important Meta Rule:</strong> Your WhatsApp Business API number must{" "}
            <strong>NOT</strong> be currently registered on a personal WhatsApp mobile app
            (delete the WhatsApp account on that number first).
          </div>
        </div>

        <div className="space-y-2">
          <label className="block font-bold text-text-primary">Select Business Number</label>

          <label
            className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
              useSamePhone
                ? "border-theme-accent bg-theme-secondary/30"
                : "border-theme-border bg-theme-page"
            }`}
          >
            <input
              type="radio"
              name="wa_number_choice"
              checked={useSamePhone}
              onChange={() => setUseSamePhone(true)}
              className="mt-0.5 accent-theme-accent"
            />
            <div>
              <div className="font-semibold text-text-primary">
                Use my saved owner phone ({savedOwnerPhone})
              </div>
              <div className="text-[11px] text-text-secondary">
                Recommended if you are dedicating this SIM to WhatsApp Cloud API.
              </div>
            </div>
          </label>

          <label
            className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
              !useSamePhone
                ? "border-theme-accent bg-theme-secondary/30"
                : "border-theme-border bg-theme-page"
            }`}
          >
            <input
              type="radio"
              name="wa_number_choice"
              checked={!useSamePhone}
              onChange={() => setUseSamePhone(false)}
              className="mt-0.5 accent-theme-accent"
            />
            <div className="flex-1 space-y-2">
              <div className="font-semibold text-text-primary">
                Use a different business WhatsApp number
              </div>
              {!useSamePhone && (
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="+92 300 7654321"
                    value={customPhone}
                    onChange={(e) => setCustomPhone(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-theme-border bg-theme-card text-text-primary focus:outline-none focus:border-theme-accent font-mono"
                    required={!useSamePhone}
                  />
                </div>
              )}
            </div>
          </label>
        </div>

        <div>
          <label className="block font-semibold text-text-primary mb-1">
            Meta Phone Number ID (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. 109876543210987 (from Meta WhatsApp Manager)"
            value={phoneNumberId}
            onChange={(e) => setPhoneNumberId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-text-primary font-mono focus:outline-none focus:border-theme-accent"
          />
          <p className="text-[10px] text-text-secondary mt-1">
            Providing this immediately activates live webhook routing (`status: connected`).
          </p>
        </div>

        <label className="flex items-start gap-2.5 p-3 rounded-xl border border-theme-border bg-theme-page cursor-pointer">
          <input
            type="checkbox"
            checked={confirmedNotOnWhatsapp}
            onChange={(e) => setConfirmedNotOnWhatsapp(e.target.checked)}
            className="mt-0.5 accent-theme-accent"
          />
          <span className="text-text-primary leading-relaxed">
            I confirm that this number is <strong>not</strong> active on any personal WhatsApp app.
          </span>
        </label>

        {formError && (
          <div className="p-2.5 rounded-lg border border-theme-danger/40 bg-theme-danger/10 text-theme-danger font-medium">
            {formError}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-theme-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-theme-border text-text-secondary hover:text-text-primary font-semibold"
          >
            Later
          </button>
          <button
            type="submit"
            disabled={setNumberMutation.isPending}
            className="px-4 py-2 rounded-lg bg-theme-accent text-white font-semibold hover:opacity-90 flex items-center gap-1.5 disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {setNumberMutation.isPending ? "Saving..." : "Confirm Business Number"}
            </span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
