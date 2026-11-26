import { buildSystemPrompt, chatRequestSchema, toGeminiContents } from "@/lib/chatApi";
import { askGemini } from "@/lib/gemini";
import { isRateLimited } from "@/lib/rateLimit";

const MAX_BODY_BYTES = 20_000;

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Best-effort client address, taken from the first x-forwarded-for entry. */
function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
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

  if (isRateLimited(clientIp(request))) {
    return json({ error: "Too many requests. Please wait a minute." }, 429);
  }

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return json({ error: "Request too large." }, 413);
  }

  // The header can be missing or wrong, so also check the real body length.
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return json({ error: "Request too large." }, 413);

  let raw: unknown;
  try {
    raw = JSON.parse(text);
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

  const reply = await askGemini(apiKey, body);
  if (reply) return json({ reply });
  return json({ error: "The AI service is busy. Please try again shortly." }, 502);
}
