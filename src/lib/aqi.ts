import type { AqiCategory } from "@/types";

export function getAqiCategory(aqi: number): AqiCategory {
  if (aqi <= 50) return { level: "good", label: "Good", advice: "Air is clean. A great day for outdoor play and walking." };
  if (aqi <= 100) return { level: "moderate", label: "Moderate", advice: "Air is okay. Very sensitive people may limit long outdoor exertion." };
  if (aqi <= 150) return { level: "sensitive", label: "Unhealthy for Sensitive Groups", advice: "Children, elderly and people with asthma should reduce long outdoor activity." };
  if (aqi <= 200) return { level: "unhealthy", label: "Unhealthy", advice: "Keep outdoor play short, wear N95 masks outside and keep windows closed." };
  return { level: "very", label: "Very Unhealthy", advice: "Stay indoors where possible, run purifiers and wear N95 masks if you must go out." };
}

export const aqiBgClass: Record<AqiCategory["level"], string> = {
  good: "bg-aqi-good",
  moderate: "bg-aqi-moderate",
  sensitive: "bg-aqi-sensitive",
  unhealthy: "bg-aqi-unhealthy",
  very: "bg-aqi-very",
};
