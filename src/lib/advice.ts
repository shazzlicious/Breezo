import type { AdviceResult, AqiCategory, CommuteMode, CookingFuel, FamilyProfile } from "@/types";
import { getAqiCategory } from "./aqi";

/** Rough average emissions in kg CO2 per km for each commute mode. */
const EMISSIONS_KG_PER_KM: Record<CommuteMode, number> = {
  walk: 0,
  cycle: 0,
  bike: 0.07,
  car: 0.17,
  public: 0.04,
};

const COMMUTE_DAYS_PER_MONTH = 22;
const AQI_UNHEALTHY = 150;
const AQI_SENSITIVE = 100;
const MAX_ITEMS = 5;
const SHORT_BIKE_TRIP_KM = 5;
const LONG_CAR_TRIP_KM = 20;
/** Share of car trips replaced when swapping two car days a week. */
const CAR_TRIPS_SWAPPED = 0.4;
/** Share of short bike trips replaced by cycling. */
const BIKE_TRIPS_CYCLED = 0.3;
const BIOMASS_SAVING_KG_PER_PERSON = 40;
const COOKING_TIPS_SAVING_KG_PER_PERSON = 3;
const GENERAL_SAVING_KG = 5;

const BASE_SCORE = 50;
const SCORE_BY_COMMUTE: Record<CommuteMode, number> = {
  walk: 20,
  cycle: 20,
  public: 14,
  bike: 6,
  car: 0,
};
const SCORE_BY_FUEL: Record<CookingFuel, number> = { electric: 12, png: 10, lpg: 8, biomass: 0 };
const HOME_AID_POINTS = { purifier: 5, windows: 3, plants: 3, exhaustFan: 5 } as const;
const LONG_CAR_TRIP_PENALTY = 5;

const MISSING_DATA_BANNER =
  "Live air data isn't loaded yet — check the air card above for today's conditions.";

/** Builds the headline advice for today's AQI, or a notice when live data is missing. */
function buildBanner(
  aqi: number | null,
  category: AqiCategory | null,
  vulnerable: boolean,
): string {
  if (aqi == null || !category) return MISSING_DATA_BANNER;
  const prefix = `AQI ${aqi} (${category.label}):`;
  if (aqi > AQI_UNHEALTHY) {
    return `${prefix} skip outdoor play today, wear N95 masks outside and keep windows shut.`;
  }
  if (aqi > AQI_SENSITIVE) {
    const lead = vulnerable
      ? "your family includes sensitive members — keep outdoor time short and"
      : "limit long outdoor exercise and";
    return `${prefix} ${lead} prefer early mornings.`;
  }
  return `${prefix} good time for outdoor play and airing out the home.`;
}

/** Builds low-emission steps and the estimated monthly CO2 saving in kg. */
function buildSteps(p: FamilyProfile): { steps: string[]; savedKg: number } {
  const steps: string[] = [];
  const monthlyKm = p.distanceKm * COMMUTE_DAYS_PER_MONTH;
  let savedKg = 0;

  if (p.commute === "car") {
    steps.push(
      "Swap two car days a week for metro or bus — it cuts your commute emissions by about 75% on those days.",
      "Carpool the school run with a neighbour family.",
    );
    savedKg +=
      monthlyKm * (EMISSIONS_KG_PER_KM.car - EMISSIONS_KG_PER_KM.public) * CAR_TRIPS_SWAPPED;
  } else if (p.commute === "bike") {
    steps.push("Keep tyres inflated and the engine serviced — it trims fuel use and smoke.");
    if (p.distanceKm <= SHORT_BIKE_TRIP_KM) {
      steps.push("For trips under 5 km, try cycling a couple of days a week.");
      savedKg += monthlyKm * EMISSIONS_KG_PER_KM.bike * BIKE_TRIPS_CYCLED;
    }
  } else {
    steps.push("Your commute is already low-emission — great work! Keep it up.");
  }

  if (p.fuel === "biomass") {
    steps.push(
      "Switching from wood/biomass to LPG or induction is the single biggest win for your lungs and the planet.",
    );
    savedKg += BIOMASS_SAVING_KG_PER_PERSON * p.familySize;
  }
  if (p.fuel === "lpg" || p.fuel === "png") {
    steps.push("Use lids on pots and a pressure cooker to cut cooking gas by up to 30%.");
    savedKg += COOKING_TIPS_SAVING_KG_PER_PERSON * p.familySize;
  }

  steps.push(
    "Never burn leaves or garbage — report open burning in your area.",
    "Unplug idle devices and switch to LED bulbs to cut power-plant emissions.",
  );
  savedKg += GENERAL_SAVING_KG;
  return { steps, savedKg };
}

/** Builds indoor air tips that depend on today's AQI and what the home already has. */
function buildIndoorTips(p: FamilyProfile, category: AqiCategory | null): string[] {
  const tips: string[] = [];
  const pollutedDay =
    category !== null && category.level !== "good" && category.level !== "moderate";

  if (pollutedDay) {
    tips.push("Keep windows closed during peak traffic (8–10 am and 6–9 pm).");
  } else if (p.windows) {
    tips.push("Open windows for cross-ventilation when AQI is low, ideally mid-afternoon.");
  }
  tips.push(
    p.exhaustFan
      ? "Run the kitchen exhaust fan for 10 minutes after cooking."
      : "Consider an exhaust fan in the kitchen to clear cooking smoke.",
  );
  tips.push(
    p.purifier
      ? "Run the purifier in the bedroom at night and clean its filter monthly."
      : "A HEPA purifier in the main bedroom helps a lot on smoggy days.",
  );
  if (!p.plants) {
    tips.push(
      "Add a few easy plants like snake plant or money plant — they make indoor spaces fresher.",
    );
  }
  if (p.hasAsthma) tips.push("Avoid incense, mosquito coils and aerosol sprays indoors.");
  return tips;
}

/** Scores the household from 0 to 100 based on commute, fuel and home air aids. */
function computeScore(p: FamilyProfile): number {
  let score = BASE_SCORE + SCORE_BY_COMMUTE[p.commute] + SCORE_BY_FUEL[p.fuel];
  score += p.purifier ? HOME_AID_POINTS.purifier : 0;
  score += p.windows ? HOME_AID_POINTS.windows : 0;
  score += p.plants ? HOME_AID_POINTS.plants : 0;
  score += p.exhaustFan ? HOME_AID_POINTS.exhaustFan : 0;
  if (p.commute === "car" && p.distanceKm > LONG_CAR_TRIP_KM) score -= LONG_CAR_TRIP_PENALTY;
  return Math.max(0, Math.min(100, score));
}

/**
 * Turns a family profile and the live AQI into a personalised plan.
 * @param p - The family's routine and home details.
 * @param aqi - Current US AQI, or null if live data has not loaded.
 * @returns A banner, up to five steps and tips, a monthly CO2 saving and a 0-100 score.
 */
export function generateAdvice(p: FamilyProfile, aqi: number | null): AdviceResult {
  const vulnerable = p.hasChildren || p.hasElderly || p.hasAsthma;
  const category = aqi == null ? null : getAqiCategory(aqi);
  const { steps, savedKg } = buildSteps(p);
  return {
    banner: buildBanner(aqi, category, vulnerable),
    steps: steps.slice(0, MAX_ITEMS),
    indoorTips: buildIndoorTips(p, category).slice(0, MAX_ITEMS),
    co2SavedKgPerMonth: Math.round(savedKg),
    score: computeScore(p),
  };
}
