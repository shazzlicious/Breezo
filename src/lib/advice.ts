import type { AdviceResult, FamilyProfile } from "@/types";
import { getAqiCategory } from "./aqi";

// kg CO2 per km, rough averages
const EMISSIONS: Record<FamilyProfile["commute"], number> = {
  walk: 0,
  cycle: 0,
  bike: 0.07,
  car: 0.17,
  public: 0.04,
};

/**
 * Builds a personalised plan from a family profile and the live AQI.
 * Rule-based: no network calls, so it is fast and fully testable.
 * @param p - The family's routine, cooking fuel and home features.
 * @param aqi - Current US AQI, or null if live data has not loaded.
 * @returns A banner, up to 5 low-emission steps, up to 5 indoor tips,
 *          estimated monthly CO2 saved (kg) and a 0-100 score.
 */
export function generateAdvice(p: FamilyProfile, aqi: number | null): AdviceResult {
  const vulnerable = p.hasChildren || p.hasElderly || p.hasAsthma;
  const cat = aqi == null ? null : getAqiCategory(aqi);
  let banner = "Live air data isn't loaded yet — check the air card above for today's conditions.";
  if (cat && aqi != null) {
    banner =
      aqi > 150
        ? `AQI ${aqi} (${cat.label}): skip outdoor play today, wear N95 masks outside and keep windows shut.`
        : aqi > 100
          ? `AQI ${aqi} (${cat.label}): ${vulnerable ? "your family includes sensitive members — keep outdoor time short and" : "limit long outdoor exercise and"} prefer early mornings.`
          : `AQI ${aqi} (${cat.label}): good time for outdoor play and airing out the home.`;
  }

  const steps: string[] = [];
  const monthlyKm = p.distanceKm * 22;
  let saved = 0;
  if (p.commute === "car") {
    steps.push(
      "Swap two car days a week for metro or bus — it cuts your commute emissions by about 75% on those days.",
    );
    steps.push("Carpool the school run with a neighbour family.");
    saved += monthlyKm * (EMISSIONS.car - EMISSIONS.public) * 0.4;
  } else if (p.commute === "bike") {
    steps.push("Keep tyres inflated and the engine serviced — it trims fuel use and smoke.");
    if (p.distanceKm <= 5) {
      steps.push("For trips under 5 km, try cycling a couple of days a week.");
      saved += monthlyKm * EMISSIONS.bike * 0.3;
    }
  } else {
    steps.push("Your commute is already low-emission — great work! Keep it up.");
  }
  if (p.fuel === "biomass") {
    steps.push(
      "Switching from wood/biomass to LPG or induction is the single biggest win for your lungs and the planet.",
    );
    saved += 40 * p.familySize;
  }
  if (p.fuel === "lpg" || p.fuel === "png") {
    steps.push("Use lids on pots and a pressure cooker to cut cooking gas by up to 30%.");
    saved += 3 * p.familySize;
  }
  steps.push("Never burn leaves or garbage — report open burning in your area.");
  steps.push("Unplug idle devices and switch to LED bulbs to cut power-plant emissions.");
  saved += 5;

  const indoorTips: string[] = [];
  if (cat && cat.level !== "good" && cat.level !== "moderate")
    indoorTips.push("Keep windows closed during peak traffic (8–10 am and 6–9 pm).");
  else if (p.windows)
    indoorTips.push("Open windows for cross-ventilation when AQI is low, ideally mid-afternoon.");
  indoorTips.push(
    p.exhaustFan
      ? "Run the kitchen exhaust fan for 10 minutes after cooking."
      : "Consider an exhaust fan in the kitchen to clear cooking smoke.",
  );
  indoorTips.push(
    p.purifier
      ? "Run the purifier in the bedroom at night and clean its filter monthly."
      : "A HEPA purifier in the main bedroom helps a lot on smoggy days.",
  );
  if (!p.plants)
    indoorTips.push(
      "Add a few easy plants like snake plant or money plant — they make indoor spaces fresher.",
    );
  if (p.hasAsthma) indoorTips.push("Avoid incense, mosquito coils and aerosol sprays indoors.");

  let score = 50;
  score += { walk: 20, cycle: 20, public: 14, bike: 6, car: 0 }[p.commute];
  score += { electric: 12, png: 10, lpg: 8, biomass: 0 }[p.fuel];
  score += (p.purifier ? 5 : 0) + (p.windows ? 3 : 0) + (p.plants ? 3 : 0) + (p.exhaustFan ? 5 : 0);
  if (p.commute === "car" && p.distanceKm > 20) score -= 5;

  return {
    banner,
    steps: steps.slice(0, 5),
    indoorTips: indoorTips.slice(0, 5),
    co2SavedKgPerMonth: Math.round(saved),
    score: Math.max(0, Math.min(100, score)),
  };
}
