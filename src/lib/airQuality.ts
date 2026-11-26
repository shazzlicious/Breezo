import type { AirReading } from "@/types";

export async function fetchAirQuality(city: string): Promise<AirReading> {
  const name = city.trim();
  if (!name) throw new Error("Please enter a city name.");
  const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`);
  if (!geo.ok) throw new Error("Could not look up that city. Please try again.");
  const g = await geo.json();
  const place = g.results?.[0];
  if (!place) throw new Error(`We couldn't find "${name}". Check the spelling and try again.`);
  const aq = await fetch(
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${place.latitude}&longitude=${place.longitude}&current=us_aqi,pm2_5,pm10`,
  );
  if (!aq.ok) throw new Error("Air quality data is unavailable right now.");
  return parseAirQuality(await aq.json(), place.name, place.country);
}

export function parseAirQuality(data: any, city: string, country?: string): AirReading {
  const c = data?.current;
  if (!c || typeof c.us_aqi !== "number") throw new Error("No current air quality reading for this place.");
  return { city, ...(country ? { country } : {}), usAqi: Math.round(c.us_aqi), pm25: c.pm2_5 ?? 0, pm10: c.pm10 ?? 0, time: c.time };
}
