import { describe, expect, it } from "vitest";
import { validateProfile } from "./validateProfile";

const valid = { familySize: "4", distanceKm: "10", description: "School run at 8" };

describe("validateProfile", () => {
  it("accepts valid input", () => {
    expect(validateProfile(valid)).toEqual({});
  });

  it.each(["", "0", "21", "2.5", "abc", "-1"])("rejects family size %j", (familySize) => {
    expect(validateProfile({ ...valid, familySize })["familySize"]).toBeDefined();
  });

  it.each(["", "-1", "301", "abc"])("rejects distance %j", (distanceKm) => {
    expect(validateProfile({ ...valid, distanceKm })["distanceKm"]).toBeDefined();
  });

  it("accepts boundary values", () => {
    expect(validateProfile({ ...valid, familySize: "1", distanceKm: "0" })).toEqual({});
    expect(validateProfile({ ...valid, familySize: "20", distanceKm: "300" })).toEqual({});
  });

  it("rejects a description over 500 characters", () => {
    expect(
      validateProfile({ ...valid, description: "a".repeat(501) })["description"],
    ).toBeDefined();
    expect(
      validateProfile({ ...valid, description: "a".repeat(500) })["description"],
    ).toBeUndefined();
  });
});
