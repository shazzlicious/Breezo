import { describe, expect, it } from "vitest";
import { buildSystemPrompt, chatRequestSchema, toGeminiContents } from "./chatApi";

describe("chatRequestSchema", () => {
  it("accepts a valid message", () => {
    expect(chatRequestSchema.safeParse({ message: "Is it safe to jog?" }).success).toBe(true);
  });
  it("rejects an empty message", () => {
    expect(chatRequestSchema.safeParse({ message: "   " }).success).toBe(false);
  });
  it("rejects a message longer than 500 characters", () => {
    expect(chatRequestSchema.safeParse({ message: "a".repeat(501) }).success).toBe(false);
  });
  it("rejects an out-of-range AQI", () => {
    expect(chatRequestSchema.safeParse({ message: "hi", aqi: 99999 }).success).toBe(false);
  });
});

describe("buildSystemPrompt", () => {
  it("includes the AQI when known", () => {
    expect(buildSystemPrompt(180)).toContain("180");
  });
  it("says AQI is unknown when missing", () => {
    expect(buildSystemPrompt(null)).toContain("unknown");
  });
});

describe("toGeminiContents", () => {
  it("drops a leading assistant greeting, maps roles and appends the new message", () => {
    const out = toGeminiContents(
      [
        { role: "breezo", text: "Hi!" },
        { role: "user", text: "Q1" },
        { role: "breezo", text: "A1" },
      ],
      "Q2",
    );
    expect(out.map((c) => c.role)).toEqual(["user", "model", "user"]);
    expect(out[2]?.parts[0]?.text).toBe("Q2");
  });
});
