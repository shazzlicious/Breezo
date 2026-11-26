import { describe, expect, it } from "vitest";
import type { FamilyProfile } from "@/types";
import { generateAdvice } from "./advice";

const base: FamilyProfile = {
  familySize: 4,
  hasChildren: false,
  hasElderly: false,
  hasAsthma: false,
  commute: "walk",
  distanceKm: 10,
  fuel: "lpg",
  purifier: false,
  windows: false,
  plants: false,
  exhaustFan: false,
  description: "",
};

describe("generateAdvice banner", () => {
  it("explains when live data is missing", () => {
    expect(generateAdvice(base, null).banner).toContain("isn't loaded");
  });
  it("tells families to skip outdoor play when AQI is above 150", () => {
    expect(generateAdvice(base, 191).banner).toContain("skip outdoor play");
  });
  it("mentions sensitive members for AQI 101-150 when relevant", () => {
    expect(generateAdvice({ ...base, hasChildren: true }, 120).banner).toContain(
      "sensitive members",
    );
    expect(generateAdvice(base, 120).banner).toContain("limit long outdoor exercise");
  });
  it("says it is a good time outdoors at low AQI", () => {
    expect(generateAdvice(base, 40).banner).toContain("good time for outdoor play");
  });
});

describe("generateAdvice steps and impact", () => {
  it("suggests carpooling and saves CO2 for car commuters", () => {
    const car = generateAdvice({ ...base, commute: "car" }, 80);
    expect(car.steps.join(" ")).toContain("Carpool");
    expect(car.co2SavedKgPerMonth).toBeGreaterThan(generateAdvice(base, 80).co2SavedKgPerMonth);
  });
  it("recommends switching away from biomass", () => {
    expect(generateAdvice({ ...base, fuel: "biomass" }, 80).steps.join(" ")).toContain(
      "wood/biomass",
    );
  });
  it("suggests cycling for short bike trips only", () => {
    expect(
      generateAdvice({ ...base, commute: "bike", distanceKm: 3 }, 80).steps.join(" "),
    ).toContain("cycling");
    expect(
      generateAdvice({ ...base, commute: "bike", distanceKm: 15 }, 80).steps.join(" "),
    ).not.toContain("under 5 km");
  });
  it("never returns more than 5 steps or tips", () => {
    const r = generateAdvice({ ...base, commute: "car", fuel: "biomass", hasAsthma: true }, 191);
    expect(r.steps.length).toBeLessThanOrEqual(5);
    expect(r.indoorTips.length).toBeLessThanOrEqual(5);
  });
});

describe("generateAdvice indoor tips", () => {
  it("advises closed windows at high AQI", () => {
    expect(generateAdvice({ ...base, windows: true }, 191).indoorTips.join(" ")).toContain(
      "windows closed",
    );
  });
  it("advises opening windows at low AQI when they open", () => {
    expect(generateAdvice({ ...base, windows: true }, 30).indoorTips.join(" ")).toContain(
      "Open windows",
    );
  });
  it("warns asthma households about incense", () => {
    expect(generateAdvice({ ...base, hasAsthma: true }, 80).indoorTips.join(" ")).toContain(
      "incense",
    );
  });
  it("suggests plants only when the home has none", () => {
    expect(generateAdvice(base, 80).indoorTips.join(" ")).toContain("plants");
    expect(generateAdvice({ ...base, plants: true }, 80).indoorTips.join(" ")).not.toContain(
      "snake plant",
    );
  });
});

describe("generateAdvice score", () => {
  it("rewards a clean, well-equipped home", () => {
    const best = {
      ...base,
      fuel: "electric" as const,
      purifier: true,
      windows: true,
      plants: true,
      exhaustFan: true,
    };
    expect(generateAdvice(best, 80).score).toBe(98);
  });
  it("penalises long car commutes with biomass cooking", () => {
    expect(
      generateAdvice({ ...base, commute: "car", fuel: "biomass", distanceKm: 30 }, 80).score,
    ).toBe(45);
  });
  it("keeps the score between 0 and 100", () => {
    const s = generateAdvice(base, 80).score;
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(100);
  });
});
