const ATTEMPT_TIMEOUT_MS = 10_000;
const DEFAULT_MODELS = ["gemini-3.8-flash", "gemini-3.5-flash", "gemini-flash-latest"];
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";

type GeminiResponse = {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
};

/** Primary model from GEMINI_MODEL, followed by backups, without duplicates. */
function modelChain(): string[] {
  const primary = process.env["GEMINI_MODEL"]?.trim();
  return [...new Set([...(primary ? [primary] : []), ...DEFAULT_MODELS])];
}

/** Calls one model. Returns the reply text, or null if this model failed (so the next can be tried). */
async function callModel(model: string, apiKey: string, body: string): Promise<string | null> {
  try {
    const res = await fetch(`${GEMINI_BASE_URL}/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body,
      signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
    });
    if (!res.ok) {
      const detail = (await res.text()).slice(0, 200);
      console.error(`Gemini ${model} failed with status`, res.status, detail);
      return null;
    }
    const data = (await res.json()) as GeminiResponse;
    const reply = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim();
    if (!reply) {
      console.error(
        `Gemini ${model} returned no text. Finish reason:`,
        data.candidates?.[0]?.finishReason ?? "none",
      );
      return null;
    }
    return reply;
  } catch (err) {
    console.error(`Gemini ${model} request error`, err instanceof Error ? err.name : "unknown");
    return null;
  }
}

/**
 * Tries each configured Gemini model in turn until one returns text.
 * @param apiKey - Gemini API key (server side only).
 * @param body - Serialised generateContent request body.
 * @returns The first reply, or null if every model failed.
 */
export async function askGemini(apiKey: string, body: string): Promise<string | null> {
  for (const model of modelChain()) {
    const reply = await callModel(model, apiKey, body);
    if (reply) return reply;
  }
  return null;
}
