import type { AdviceResult } from "@/types";

export function ResultsPanel({ result }: { result: AdviceResult | null }) {
  return (
    <section
      aria-labelledby="results-title"
      aria-live="polite"
      className={result ? "space-y-5" : "sr-only"}
    >
      {result && (
        <>
          <h2 id="results-title" className="text-2xl font-extrabold">
            Your Breezo plan
          </h2>
          <p role="status" className="rounded-2xl bg-accent p-4 font-bold text-accent-foreground">
            {result.banner}
          </p>
          <div className="grid gap-5 md:grid-cols-3">
            <article className="card-warm">
              <h3 className="text-lg font-extrabold">Low-emission steps</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {result.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </article>
            <article className="card-warm">
              <h3 className="text-lg font-extrabold">Indoor air hacks</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {result.indoorTips.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </article>
            <article className="card-warm">
              <h3 className="text-lg font-extrabold">Your impact</h3>
              <p className="mt-3 text-4xl font-extrabold text-secondary">
                {result.co2SavedKgPerMonth} kg
              </p>
              <p className="text-muted-foreground">estimated CO₂ saved per month</p>
              <p className="mt-5 font-bold">Breezo score: {result.score}/100</p>
              <div
                role="progressbar"
                aria-valuenow={result.score}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Breezo score"
                className="mt-2 h-3 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-secondary transition-all"
                  style={{ width: `${result.score}%` }}
                />
              </div>
            </article>
          </div>
        </>
      )}
    </section>
  );
}
