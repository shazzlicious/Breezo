import { buildSystemPrompt, chatRequestSchema, toGeminiContents } from "@/lib/chatApi";

const RATE_LIMIT = 20; // requests
const WINDOW_MS = 60_000; // per minute, per IP
const MAX_BODY_BYTES = 20_000;
const ATTEMPT_TIMEOUT_MS = 10_000;
const DEFAULT_MODELS = ["gemini-3.8-flash", "gemini-3.5-flash", "gemini-flash-latest"];
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 1000) {
    for (const [key, v] of hits) if (v.resetAt < now) hits.delete(key);
  }
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Primary model from GEMINI_MODEL, followed by backups, without duplicates. */
function modelChain(): string[] {
  const primary = process.env["GEMINI_MODEL"]?.trim();
  return [...new Set([...(primary ? [primary] : []), ...DEFAULT_MODELS])];
}

type GeminiResponse = {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
};

/** Calls one model. Returns the reply text, or null if this model failed (so the next can be tried). */
async function callModel(
  model: string,
  apiKey: string,
  body: string,
): Promise<string | null> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body,
        signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
      },
    );
    if (!res.ok) {
      const detail = (await res.text()).slice(0, 200);
      console.error(`Gemini ${model} failed with status`, res.status, detail);
      return null;
    }
    const data = (await res.json()) as GeminiResponse;
    const reply = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
    if (!reply) {
      console.error(`Gemini ${model} returned no text. Finish reason:`, data.candidates?.[0]?.finishReason ?? "none");
      return null;
    }
    return reply;
  } catch (err) {
    console.error(`Gemini ${model} request error`, err instanceof Error ? err.name : "unknown");
    return null;
  }
}
/**
 * POST /api/chat handler. Checks the API key, rate limit (20 per minute per IP),
 * body size and schema, then tries each Gemini model in turn until one replies.
 * The API key is read from the environment and never sent to the browser.
 * @param request - The incoming HTTP request.
 * @returns JSON `{ reply }` on success, or `{ error }` with status 400, 413, 429, 500 or 502.
 */
export async function handleChat(request: Request): Promise<Response> {
  const apiKey = process.env["GEMINI_API_KEY"];
  if (!apiKey) {
    console.error("GEMINI_API_KEY is missing. Check your .env file and restart the server.");
    return json({ error: "Assistant is not configured." }, 500);
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) return json({ error: "Too many requests. Please wait a minute." }, 429);

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return json({ error: "Request too large." }, 413);
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ error: "Invalid JSON." }, 400);
  }
  const parsed = chatRequestSchema.safeParse(raw);
  if (!parsed.success) return json({ error: "Invalid request." }, 400);
  const { message, history, aqi, profile } = parsed.data;

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: buildSystemPrompt(aqi, profile) }] },
    contents: toGeminiContents(history, message),
    generationConfig: { temperature: 0.6, maxOutputTokens: 2048 },
  });

  for (const model of modelChain()) {
    const reply = await callModel(model, apiKey, body);
    if (reply) return json({ reply });
  }
  return json({ error: "The AI service is busy. Please try again shortly." }, 502);
}