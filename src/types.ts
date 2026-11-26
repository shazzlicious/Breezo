export type CommuteMode = "walk" | "cycle" | "bike" | "car" | "public";
export type CookingFuel = "lpg" | "electric" | "biomass" | "png";

export interface FamilyProfile {
  familySize: number;
  hasChildren: boolean;
  hasElderly: boolean;
  hasAsthma: boolean;
  commute: CommuteMode;
  distanceKm: number;
  fuel: CookingFuel;
  purifier: boolean;
  windows: boolean;
  plants: boolean;
  exhaustFan: boolean;
  description: string;
}

export interface AirReading {
  city: string;
  country?: string;
  usAqi: number;
  pm25: number;
  pm10: number;
  time: string;
}

export type AqiLevel = "good" | "moderate" | "sensitive" | "unhealthy" | "very";

export interface AqiCategory {
  level: AqiLevel;
  label: string;
  advice: string;
}

export interface AdviceResult {
  banner: string;
  steps: string[];
  indoorTips: string[];
  co2SavedKgPerMonth: number;
  score: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "breezo";
  text: string;
}
