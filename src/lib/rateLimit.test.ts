import { describe, expect, it } from "vitest";
import { isRateLimited } from "./rateLimit";

describe("isRateLimited", () => {
  it("allows 20 requests per window and blocks the 21st", () => {
    const now = 1_000_000;
    for (let i = 0; i < 20; i++) expect(isRateLimited("1.1.1.1", now)).toBe(false);
    expect(isRateLimited("1.1.1.1", now)).toBe(true);
  });

  it("tracks each IP separately", () => {
    const now = 2_000_000;
    for (let i = 0; i < 21; i++) isRateLimited("2.2.2.2", now);
    expect(isRateLimited("3.3.3.3", now)).toBe(false);
  });

  it("starts a fresh window after 60 seconds", () => {
    const now = 3_000_000;
    for (let i = 0; i < 21; i++) isRateLimited("4.4.4.4", now);
    expect(isRateLimited("4.4.4.4", now + 60_001)).toBe(false);
  });
});
