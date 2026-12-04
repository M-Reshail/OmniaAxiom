"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { DemoBanner } from "../common/DemoBanner";
import { WhatsAppOnboardingBanner } from "../auth/WhatsAppOnboardingBanner";

interface AppShellProps {
  children: React.ReactNode;
}

const STANDALONE_ROUTES = new Set(["/", "/pricing", "/contact", "/login", "/register"]);

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isStandalone = pathname ? STANDALONE_ROUTES.has(pathname) : false;

  if (isStandalone) {
    return <>{children}</>;
  }

  return (
    <div className="h-screen flex flex-col bg-theme-page text-text-primary overflow-hidden">
      {/* Top Demo vs Live Mode Status Banner */}
      <DemoBanner />

      {/* Main App Layout */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Sidebar */}
        <Sidebar />

        {/* Content Wrapper */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-y-auto overflow-x-hidden">
          {/* Top Header */}
          <Header />

          {/* Main Page Canvas */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
            <WhatsAppOnboardingBanner />
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
