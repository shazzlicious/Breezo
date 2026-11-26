import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AirQualityCard } from "@/components/AirQualityCard";
import { ChatPanel } from "@/components/ChatPanel";
import { Hero } from "@/components/Hero";
import { ResultsPanel } from "@/components/ResultsPanel";
import { RoutineForm } from "@/components/RoutineForm";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SkipLink } from "@/components/SkipLink";
import { generateAdvice } from "@/lib/advice";
import type { AdviceResult, AirReading, FamilyProfile } from "@/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Breezo — Every Breath Counts" },
      {
        name: "description",
        content: "Live air quality and a personalised clean-air plan for city families.",
      },
      { property: "og:title", content: "Breezo — Every Breath Counts" },
      {
        property: "og:description",
        content: "Live air quality and a personalised clean-air plan for city families.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [air, setAir] = useState<AirReading | null>(null);
  const [profile, setProfile] = useState<FamilyProfile | null>(null);
  const [result, setResult] = useState<AdviceResult | null>(null);

  function handlePlan(p: FamilyProfile) {
    setProfile(p);
    setResult(generateAdvice(p, air?.usAqi ?? null));
  }

  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main id="main" className="mx-auto max-w-5xl space-y-10 px-4 pb-16">
        <Hero />
        <AirQualityCard onReading={setAir} />
        <div id="planner" className="scroll-mt-6">
          <RoutineForm onSubmit={handlePlan} />
        </div>
        <ResultsPanel result={result} />
        <ChatPanel air={air} {...(profile ? { profile } : {})} />
      </main>
      <SiteFooter />
    </>
  );
}
