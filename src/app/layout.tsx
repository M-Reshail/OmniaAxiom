import type { Metadata } from "next";
import { Urbanist, JetBrains_Mono } from "next/font/google";
import "../styles/globals.css";
import { ThemeProvider } from "../context/ThemeContext";
import { AppProvider } from "../context/AppContext";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../context/ToastContext";
import { QueryProvider } from "../lib/providers/QueryProvider";
import { AppShell } from "../components/layout/AppShell";

const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "OmniAxiom — Autonomous Multi-Tenant Conversational AI Platform",
  description:
    "Deploy domain-agnostic WhatsApp and Voice AI agents with Roman Urdu & English NLU, zero-token operator FSMs, and fail-closed guardrails.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`dark ${urbanist.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen font-sans antialiased bg-theme-page text-text-primary transition-colors duration-300 selection:bg-orange-500/30 selection:text-orange-200"
        suppressHydrationWarning
      >
        <QueryProvider>
          <AuthProvider>
            <ToastProvider>
              <ThemeProvider>
                <AppProvider>
                  <AppShell>{children}</AppShell>
                </AppProvider>
              </ThemeProvider>
            </ToastProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
