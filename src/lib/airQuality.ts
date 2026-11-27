import type { AirReading } from "@/types";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";

interface GeocodingPlace {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: GeocodingPlace[];
}

interface AirQualityResponse {
  current?: { us_aqi?: unknown; pm2_5?: number; pm10?: number; time?: string };
}

/**
 * Looks up a city with the Open-Meteo geocoder, then fetches its current air quality.
 * @param city - City name typed by the user.
 * @throws Error with a user-friendly message if the city is empty, not found or the API fails.
 */
export async function fetchAirQuality(city: string): Promise<AirReading> {
  const name = city.trim();
  if (!name) throw new Error("Please enter a city name.");
  const geo = await fetch(`${GEOCODING_URL}?name=${encodeURIComponent(name)}&count=1`);
  if (!geo.ok) throw new Error("Could not look up that city. Please try again.");
  const geocoded = (await geo.json()) as GeocodingResponse;
  const place = geocoded.results?.[0];
  if (!place) throw new Error(`We couldn't find "${name}". Check the spelling and try again.`);
  const aq = await fetch(
    `${AIR_QUALITY_URL}?latitude=${place.latitude}&longitude=${place.longitude}&current=us_aqi,pm2_5,pm10`,
  );
  if (!aq.ok) throw new Error("Air quality data is unavailable right now.");
  return parseAirQuality(await aq.json(), place.name, place.country);
}

/**
 * Converts a raw Open-Meteo air quality response into an AirReading.
 * @param data - Parsed JSON from the Open-Meteo air quality API.
 * @param city - Display name of the city.
 * @param country - Optional country name.
 * @throws Error if the response has no numeric us_aqi value.
 */
export function parseAirQuality(data: unknown, city: string, country?: string): AirReading {
  const c = (data as AirQualityResponse | null)?.current;
  if (!c || typeof c.us_aqi !== "number") {
    throw new Error("No current air quality reading for this place.");
  }
  return {
    city,
    ...(country ? { country } : {}),
    usAqi: Math.round(c.us_aqi),
    pm25: c.pm2_5 ?? 0,
    pm10: c.pm10 ?? 0,
    time: c.time ?? "",
  };
}
