import type { AirReading, ChatMessage, FamilyProfile } from "@/types";

export interface BreezoContext {
  air: AirReading | null;
  history?: ChatMessage[];
  profile?: FamilyProfile;
}

/**
 * Asks the Gemini-powered /api/chat endpoint; falls back to simple local rules if it fails.
 * @param message - The user's question.
 * @param context - Live air reading, chat history and optional family profile.
 * @returns The AI reply, or an offline fallback reply.
 */
export async function askBreezo(message: string, context: BreezoContext): Promise<string> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        history: (context.history ?? []).map((m) => ({ role: m.role, text: m.text })),
        aqi: context.air?.usAqi ?? null,
        profile: context.profile,
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`Chat API returned ${res.status}`);
    const data = (await res.json()) as { reply?: unknown };
    if (typeof data.reply === "string" && data.reply.trim()) return data.reply;
    throw new Error("Empty reply");
  } catch {
    return fallbackReply(message, context.air);
  }
}

/**
 * Offline keyword replies used when the AI endpoint is unreachable.
 * @param message - The user's question.
 * @param air - Current air reading, or null if not loaded.
 */
export function fallbackReply(message: string, air: AirReading | null): string {
  const m = message.toLowerCase();
  const aqi = air?.usAqi;
  if (m.includes("mask"))
    return "On days with AQI above 150, an N95 mask that fits snugly is best for outdoor trips.";
  if (m.includes("play") || m.includes("outside")) {
    if (aqi == null)
      return "Check the live air card first — if AQI is under 100, outdoor play is usually fine.";
    return aqi > 100
      ? `AQI is ${aqi} right now, so keep outdoor play short and indoors is safer.`
      : `AQI is ${aqi} — a good time to head outside!`;
  }
  return "I couldn't reach my AI brain just now. Please try again in a moment, or ask about masks or outdoor play.";
}
