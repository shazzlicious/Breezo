import { useEffect, useState, type FormEvent } from "react";
import { fetchAirQuality } from "@/lib/airQuality";
import { getAqiCategory } from "@/lib/aqi";
import type { AirReading } from "@/types";
import { AqiBadge } from "./AqiBadge";

export function AirQualityCard({ onReading }: { onReading: (r: AirReading | null) => void }) {
  const [city, setCity] = useState("Lucknow");
  const [reading, setReading] = useState<AirReading | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load(name: string) {
    setLoading(true);
    setError(null);
    try {
      const r = await fetchAirQuality(name);
      setReading(r);
      onReading(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load("Lucknow");
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (e: FormEvent) => {
    e.preventDefault();
    load(city);
  };

  return (
    <section aria-labelledby="air-title" className="card-warm">
      <h2 id="air-title" className="text-2xl font-extrabold">
        Live air quality
      </h2>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="city" className="sr-only">
          City
        </label>
        <input
          id="city"
          className="field"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          maxLength={80}
          placeholder="Search a city"
        />
        <button className="btn-primary" disabled={loading}>
          {loading ? "Checking…" : "Check air"}
        </button>
      </form>
      <div aria-live="polite" className="mt-5 min-h-24">
        {loading && <p className="text-muted-foreground">Loading air quality…</p>}
        {error && !loading && (
          <p role="alert" className="font-semibold text-destructive">
            {error}
          </p>
        )}
        {reading && !loading && !error && (
          <div className="space-y-4">
            <p className="font-bold">
              {reading.city}
              {reading.country ? `, ${reading.country}` : ""}
            </p>
            <AqiBadge aqi={reading.usAqi} />
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-muted p-3">
                <dt className="text-sm text-muted-foreground">PM2.5</dt>
                <dd className="text-xl font-extrabold">{reading.pm25.toFixed(1)} µg/m³</dd>
              </div>
              <div className="rounded-xl bg-muted p-3">
                <dt className="text-sm text-muted-foreground">PM10</dt>
                <dd className="text-xl font-extrabold">{reading.pm10.toFixed(1)} µg/m³</dd>
              </div>
            </dl>
            <p>{getAqiCategory(reading.usAqi).advice}</p>
          </div>
        )}
      </div>
    </section>
  );
}
