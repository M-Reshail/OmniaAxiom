import React from "react";
import { MarketingNavbar } from "../components/marketing/MarketingNavbar";
import { HeroSection } from "../components/marketing/HeroSection";
import { ProblemSection } from "../components/marketing/ProblemSection";
import { SolutionSimulatorSection } from "../components/marketing/SolutionSimulatorSection";
import { AgentSuiteSection } from "../components/marketing/AgentSuiteSection";
import { TimelineSection } from "../components/marketing/TimelineSection";
import { StickyReasonsSection } from "../components/marketing/StickyReasonsSection";
import { TargetAudienceAndComparison } from "../components/marketing/TargetAudienceAndComparison";
import { ScaleTelemetrySection } from "../components/marketing/ScaleTelemetrySection";
import { MarketingFooter } from "../components/marketing/MarketingFooter";
import { FloatingAssistantWidget } from "../components/marketing/FloatingAssistantWidget";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-theme-page text-text-primary flex flex-col">
      <MarketingNavbar />
      <main className="flex-1">
        <HeroSection />
        <ProblemSection />
        <SolutionSimulatorSection />
        <AgentSuiteSection />
        <TimelineSection />
        <StickyReasonsSection />
        <TargetAudienceAndComparison />
        <ScaleTelemetrySection />
      </main>
      <MarketingFooter />
      <FloatingAssistantWidget />
    </div>
  );
}
