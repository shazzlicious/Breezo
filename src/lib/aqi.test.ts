import { describe, expect, it } from "vitest";
import { aqiBgClass, getAqiCategory } from "./aqi";

describe("getAqiCategory", () => {
  it.each([
    [0, "good"],
    [50, "good"],
    [51, "moderate"],
    [100, "moderate"],
    [101, "sensitive"],
    [150, "sensitive"],
    [151, "unhealthy"],
    [200, "unhealthy"],
    [201, "very"],
    [300, "very"],
  ])("AQI %i is %s", (aqi, level) => {
    expect(getAqiCategory(aqi).level).toBe(level);
  });

  it("always returns a label and advice text", () => {
    const cat = getAqiCategory(191);
    expect(cat.label).toBe("Unhealthy");
    expect(cat.advice.length).toBeGreaterThan(0);
  });
});

describe("aqiBgClass", () => {
  it("has a class for every level", () => {
    expect(Object.keys(aqiBgClass).sort()).toEqual([
      "good",
      "moderate",
      "sensitive",
      "unhealthy",
      "very",
    ]);
  });
});
