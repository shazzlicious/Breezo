import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import logo from "@/assets/breezo_logo.png";
import icon from "@/assets/breezo_icon.png";
import badge from "@/assets/breezo_badge.png";
import { AirQualityCard } from "@/components/AirQualityCard";
import { RoutineForm } from "@/components/RoutineForm";
import { ResultsPanel } from "@/components/ResultsPanel";
import { ChatPanel } from "@/components/ChatPanel";
import { generateAdvice } from "@/lib/advice";
import type { AdviceResult, AirReading } from "@/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Breezo — Every Breath Counts" },
      { name: "description", content: "Live air quality and a personalised clean-air plan for city families." },
      { property: "og:title", content: "Breezo — Every Breath Counts" },
      { property: "og:description", content: "Live air quality and a personalised clean-air plan for city families." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [air, setAir] = useState<AirReading | null>(null);
  const [result, setResult] = useState<AdviceResult | null>(null);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:font-bold focus:text-primary-foreground">Skip to content</a>
      <header className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-5">
        <img src={icon} alt="" className="h-12 w-12" />
        <div><p className="text-2xl font-extrabold leading-none">Breezo</p><p className="text-sm text-muted-foreground">Every Breath Counts</p></div>
      </header>
      <main id="main" className="mx-auto max-w-5xl space-y-10 px-4 pb-16">
        <section aria-labelledby="hero-title" className="grid items-center gap-8 py-8 md:grid-cols-2">
          <div>
            <h1 id="hero-title" className="text-4xl font-extrabold leading-tight md:text-5xl">Plan your family's day around the air.</h1>
            <p className="mt-4 text-lg text-muted-foreground">Check live air quality, then get simple steps to cut emissions and keep your home's air clean.</p>
            <a href="#planner" className="btn-primary mt-6">Start planning</a>
          </div>
          <img src={logo} alt="Breezo logo — Every Breath Counts" className="mx-auto w-full max-w-sm" />
        </section>
        <AirQualityCard onReading={setAir} />
        <RoutineForm onSubmit={(p) => setResult(generateAdvice(p, air?.usAqi ?? null))} />
        <ResultsPanel result={result} />
        <ChatPanel air={air} />
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4 py-8 text-center">
          <img src={badge} alt="Breezo badge" className="h-20 w-20" />
          <p className="font-extrabold">Breezo - Every Breath Counts</p>
          <p className="text-sm text-muted-foreground">Advice is general guidance only, not medical advice.</p>
        </div>
      </footer>
    </>
  );
}
