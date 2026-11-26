import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleChat } from "./chatHandler";

let ipCounter = 0;
const nextIp = () => `10.0.0.${++ipCounter}`;

function makeRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": nextIp(), ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const geminiOk = (text: string) =>
  new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), {
    status: 200,
  });

describe("handleChat", () => {
  beforeEach(() => {
    process.env["GEMINI_API_KEY"] = "test-key";
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete process.env["GEMINI_API_KEY"];
  });

  it("returns 500 when the API key is missing", async () => {
    delete process.env["GEMINI_API_KEY"];
    const res = await handleChat(makeRequest({ message: "hi" }));
    expect(res.status).toBe(500);
  });

  it("returns 400 for invalid JSON", async () => {
    const res = await handleChat(makeRequest("{not json"));
    expect(res.status).toBe(400);
  });

  it("returns 400 for an empty message", async () => {
    const res = await handleChat(makeRequest({ message: "   " }));
    expect(res.status).toBe(400);
  });

  it("returns 400 for a message over 500 characters", async () => {
    const res = await handleChat(makeRequest({ message: "a".repeat(501) }));
    expect(res.status).toBe(400);
  });

  it("returns 413 when the body is too large", async () => {
    const res = await handleChat(makeRequest({ message: "hi" }, { "content-length": "999999" }));
    expect(res.status).toBe(413);
  });

  it("returns a reply when Gemini succeeds", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(geminiOk("Keep play short today.")));
    const res = await handleChat(makeRequest({ message: "Is it safe to play outside?", aqi: 191 }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ reply: "Keep play short today." });
  });

  it("sends the API key in a header, not in the URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue(geminiOk("ok"));
    vi.stubGlobal("fetch", fetchMock);
    await handleChat(makeRequest({ message: "hi" }));
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).not.toContain("test-key");
    expect(init.headers["x-goog-api-key"]).toBe("test-key");
  });

  it("returns 502 when Gemini responds with an error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("boom", { status: 500 })));
    const res = await handleChat(makeRequest({ message: "hi" }));
    expect(res.status).toBe(502);
  });

  it("returns 502 when Gemini returns no text", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ candidates: [] }), { status: 200 })),
    );
    const res = await handleChat(makeRequest({ message: "hi" }));
    expect(res.status).toBe(502);
  });

  it("returns 502 when the network call throws", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));
    const res = await handleChat(makeRequest({ message: "hi" }));
    expect(res.status).toBe(502);
  });

  it("rate limits after 20 requests from the same IP", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async () => geminiOk("ok")),
    );
    const headers = { "x-forwarded-for": "203.0.113.9" };
    let last = 200;
    for (let i = 0; i < 21; i++) {
      last = (await handleChat(makeRequest({ message: "hi" }, headers))).status;
    }
    expect(last).toBe(429);
  });
});
