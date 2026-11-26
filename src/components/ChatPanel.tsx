import { useState, type FormEvent } from "react";
import { askBreezo } from "@/lib/askBreezo";
import type { AirReading, ChatMessage, FamilyProfile } from "@/types";

interface ChatPanelProps {
  air: AirReading | null;
  profile?: FamilyProfile;
}

export function ChatPanel({ air, profile }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "0",
      role: "breezo",
      text: "Hi! I'm Breezo. Ask me about masks, outdoor play or cleaner air at home.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = input.trim().slice(0, 500);
    if (!text || busy) return;
    const history = messages;
    setMessages((m) => [...m, { id: crypto.randomUUID(), role: "user", text }]);
    setInput("");
    setBusy(true);
    const reply = await askBreezo(text, {
      air,
      history,
      ...(profile !== undefined ? { profile } : {}),
    });
    setMessages((m) => [...m, { id: crypto.randomUUID(), role: "breezo", text: reply }]);
    setBusy(false);
  }

  return (
    <section aria-labelledby="chat-title" className="card-warm">
      <h2 id="chat-title" className="text-2xl font-extrabold">
        Ask Breezo
      </h2>
      <ul aria-live="polite" aria-busy={busy} className="mt-4 max-h-80 space-y-3 overflow-y-auto">
        {messages.map((m) => (
          <li
            key={m.id}
            className={
              m.role === "user"
                ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary p-3 text-primary-foreground"
                : "max-w-[85%] rounded-2xl rounded-bl-sm bg-accent p-3 text-accent-foreground"
            }
          >
            <span className="sr-only">{m.role === "user" ? "You: " : "Breezo: "}</span>
            {m.text}
          </li>
        ))}
        {busy && (
          <li
            role="status"
            className="max-w-[85%] rounded-2xl rounded-bl-sm bg-accent p-3 text-accent-foreground"
          >
            Breezo is thinking…
          </li>
        )}
      </ul>
      <form onSubmit={send} className="mt-4 flex gap-2">
        <label htmlFor="chat-input" className="sr-only">
          Your question
        </label>
        <input
          id="chat-input"
          className="field"
          value={input}
          maxLength={500}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Is it safe for kids to play outside?"
        />
        <button type="submit" className="btn-primary" disabled={busy}>
          Send
        </button>
      </form>
      <p className="mt-3 text-sm opacity-80">AI-generated general guidance, not medical advice.</p>
    </section>
  );
}
