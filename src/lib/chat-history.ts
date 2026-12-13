import { randomUUID } from "node:crypto";
import { GREETING, type ChatMessage } from "./chat";

// Active chats stay separate. The widget supplies the full transcript as well,
// so a restart or a request served by a different worker doesn't lose context.
const sessions = new Map<
  string,
  { messages: ChatMessage[]; expires: number }
>();
const HOUR = 60 * 60 * 1000;
const MAX_SESSIONS = 500;

export function readConversation(
  body: {
    conversationId?: unknown;
    messages?: unknown;
    message?: unknown;
  } | null,
) {
  const now = Date.now();
  for (const [id, session] of sessions) {
    if (session.expires <= now) sessions.delete(id);
  }
  const requested =
    typeof body?.conversationId === "string" ? body.conversationId : "";
  const saved = sessions.get(requested);
  const incoming = body?.messages ?? [{ role: "user", content: body?.message }];
  if (!Array.isArray(incoming) || !incoming.length) return null;
  const messages: ChatMessage[] = [];
  for (const turn of incoming) {
    if (turn?.role !== "user" && turn?.role !== "assistant") return null;
    if (typeof turn.content !== "string" || !turn.content.trim()) return null;
    messages.push({
      role: turn.role,
      content: turn.content.trim().slice(0, turn.role === "user" ? 1000 : 4000),
    });
  }
  if (messages[messages.length - 1].role !== "user") return null;

  // Older clients may only send the new turn. Never append the full history twice.
  if (messages.length === 1 && saved) messages.unshift(...saved.messages);
  if (messages[0].content !== GREETING || messages[0].role !== "assistant") {
    messages.unshift({ role: "assistant", content: GREETING });
  }
  return { conversationId: saved ? requested : randomUUID(), messages };
}

export function saveConversation(
  id: string,
  messages: ChatMessage[],
  reply: string,
) {
  sessions.delete(id);
  if (sessions.size >= MAX_SESSIONS) {
    const oldest = sessions.keys().next().value;
    if (oldest) sessions.delete(oldest);
  }
  sessions.set(id, {
    messages: [...messages, { role: "assistant", content: reply }],
    expires: Date.now() + HOUR,
  });
}
