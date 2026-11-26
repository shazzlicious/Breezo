import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchAirQuality, parseAirQuality } from "./airQuality";

const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

afterEach(() => vi.unstubAllGlobals());

describe("parseAirQuality", () => {
  it("parses a valid response and rounds the AQI", () => {
    const r = parseAirQuality(
      { current: { us_aqi: 190.6, pm2_5: 80.2, pm10: 120.5, time: "2026-11-26T10:00" } },
      "Lucknow",
      "India",
    );
    expect(r).toEqual({
      city: "Lucknow",
      country: "India",
      usAqi: 191,
      pm25: 80.2,
      pm10: 120.5,
      time: "2026-11-26T10:00",
    });
  });
  it("defaults missing particle values to 0 and omits an unknown country", () => {
    const r = parseAirQuality({ current: { us_aqi: 50, time: "t" } }, "Delhi");
    expect(r.pm25).toBe(0);
    expect(r.pm10).toBe(0);
    expect("country" in r).toBe(false);
  });
  it.each([null, {}, { current: {} }, { current: { us_aqi: "50" } }])(
    "throws for bad data %j",
    (data) => {
      expect(() => parseAirQuality(data, "X")).toThrow();
    },
  );
});

describe("fetchAirQuality", () => {
  it("rejects an empty city without calling the network", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    await expect(fetchAirQuality("   ")).rejects.toThrow("city name");
    expect(f).not.toHaveBeenCalled();
  });

  it("returns a reading after geocoding and fetching", async () => {
    const f = vi
      .fn()
      .mockResolvedValueOnce(
        ok({ results: [{ name: "Lucknow", country: "India", latitude: 26.8, longitude: 80.9 }] }),
      )
      .mockResolvedValueOnce(ok({ current: { us_aqi: 150, pm2_5: 60, pm10: 90, time: "t" } }));
    vi.stubGlobal("fetch", f);
    const r = await fetchAirQuality("Lucknow");
    expect(r.usAqi).toBe(150);
    expect(String(f.mock.calls[1]![0])).toContain("latitude=26.8");
  });

  it("explains when the city is not found", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok({})));
    await expect(fetchAirQuality("Nowhereville")).rejects.toThrow("couldn't find");
  });

  it("reports a geocoding failure", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 500 })));
    await expect(fetchAirQuality("Lucknow")).rejects.toThrow("look up that city");
  });

  it("reports an air quality API failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(ok({ results: [{ name: "Lucknow", latitude: 1, longitude: 2 }] }))
        .mockResolvedValueOnce(new Response("", { status: 503 })),
    );
    await expect(fetchAirQuality("Lucknow")).rejects.toThrow("unavailable");
  });
});
