import { afterEach, describe, expect, it, vi } from "vitest";
import type { AirReading } from "@/types";
import { askBreezo, fallbackReply } from "./askBreezo";

const air: AirReading = { city: "Lucknow", usAqi: 191, pm25: 80, pm10: 120, time: "t" };

afterEach(() => vi.unstubAllGlobals());

describe("askBreezo", () => {
  it("returns the AI reply on success and sends the AQI", async () => {
    const f = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ reply: "Stay in." }), { status: 200 }));
    vi.stubGlobal("fetch", f);
    expect(await askBreezo("Is it safe?", { air })).toBe("Stay in.");
    const sent = JSON.parse(f.mock.calls[0]![1].body as string);
    expect(sent.aqi).toBe(191);
    expect(sent.message).toBe("Is it safe?");
  });

  it("falls back when the API returns an error status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 502 })));
    expect(await askBreezo("Do I need a mask?", { air })).toContain("N95");
  });

  it("falls back when the network call throws", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await askBreezo("hello", { air: null })).toContain("couldn't reach");
  });

  it("falls back when the reply is empty", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ reply: "  " }), { status: 200 })),
    );
    expect(await askBreezo("hello", { air: null })).toContain("couldn't reach");
  });
});

describe("fallbackReply", () => {
  it("answers mask questions", () => {
    expect(fallbackReply("which mask?", air)).toContain("N95");
  });
  it("advises caution for outdoor play at high AQI", () => {
    expect(fallbackReply("can kids play outside", air)).toContain("191");
    expect(fallbackReply("can kids play outside", air)).toContain("indoors is safer");
  });
  it("encourages outdoor play at low AQI", () => {
    expect(fallbackReply("play outside?", { ...air, usAqi: 40 })).toContain("good time");
  });
  it("asks to check the air card when AQI is unknown", () => {
    expect(fallbackReply("play outside?", null)).toContain("live air card");
  });
});
