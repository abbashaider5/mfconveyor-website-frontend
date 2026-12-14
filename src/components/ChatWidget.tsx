"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronUp, Minus, Send, X } from "lucide-react";
import { GREETING, type ChatMessage } from "@/lib/chat";
import "./chat-widget.css";

type Source = { name: string; url: string };
type Offer = Source & { price: string };
type Item = {
  role: "user" | "bot";
  text: string;
  time: Date;
  sources?: Source[];
  offer?: Offer;
};

const QUICK = ["Belt Conveyor Price", "Roller Conveyor Price", "Get Quote"];
const CHAT_SESSION = "mf-fareen-conversation";
const clock = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

function Avatar({ online = false }: { online?: boolean }) {
  return (
    <span className="mf-chat-avatar" aria-hidden="true">
      <img src="/fareen-avatar.svg" alt="" width="48" height="48" />
      {online && <i />}
    </span>
  );
}

// Keep the reply intact. Only use a price actually present in the reply.
function offerFor(
  question: string,
  reply: string,
  sources: Source[],
): Offer | undefined {
  const amount = reply.match(
    /(?:₹|\bINR|\bRs\.?)\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:lakh|crore)s?)?(?:\s*(?:to|[-–])\s*(?:₹|INR|Rs\.?)?\s*\d[\d,]*(?:\.\d+)?)?(?:\s*(?:\/|per\s+)\s*[a-z]+)?/i,
  )?.[0];
  if (
    !amount &&
    !/\b(price|pricing|cost|quote|quotation)\b/i.test(question) &&
    !/\b(on quote|price|pricing|quotation|request a quote|get quote)\b/i.test(
      reply,
    )
  )
    return;

  const candidates = sources
    .filter((s) => s.url && s.name)
    .sort((a, b) => b.name.length - a.name.length);
  const match = (text: string) =>
    candidates.find((s) => text.toLowerCase().includes(s.name.toLowerCase()));
  const product =
    match(reply) ?? match(question) ?? sources.find((s) => s.url && s.name);
  if (!product) return;
  return { ...product, price: amount ?? "Price on quote" };
}

function Message({
  item,
  onQuote,
}: {
  item: Item;
  onQuote: (name: string) => void;
}) {
  const { role, text, time, offer } = item;
  const links = item.sources?.filter((s) => s.url && s.url !== offer?.url);
  return (
    <div className={`mf-chat-row ${role}`}>
      {role === "bot" && <Avatar />}
      <div className="mf-chat-content">
        <div className={`mf-chat-bubble ${role}`}>
          {text}
          {!!links?.length && (
            <div className="mf-chat-sources">
              {links.map((source) => (
                <a key={source.name + source.url} href={source.url}>
                  {source.name}
                  <ArrowUpRight size={13} />
                </a>
              ))}
            </div>
          )}
        </div>
        {offer && (
          <div className="mf-chat-offer">
            <strong>{offer.name}</strong>
            <p className="mf-chat-price">
              <span>{offer.price}</span>
              <small>Best Price</small>
            </p>
            <div>
              <a href={offer.url}>
                View Product <ArrowUpRight size={13} />
              </a>
              <button type="button" onClick={() => onQuote(offer.name)}>
                Get Quote
              </button>
            </div>
          </div>
        )}
        <time dateTime={time.toISOString()}>{clock.format(time)}</time>
      </div>
    </div>
  );
}

export default function ChatWidget({
  title = "Chat with Fari",
}: {
  title?: string;
}) {
  const [view, setView] = useState<"closed" | "open" | "minimized">("closed");
  const open = view === "open";
  const [hello, setHello] = useState(false);
  const [quote, setQuote] = useState(false);
  const [typing, setTyping] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [lead, setLead] = useState({
    name: "",
    phone: "",
    email: "",
    requirement: "",
  });
  const [messages, setMessages] = useState<Item[]>([]);
  const hasGreeted = useRef(false);
  const conversationId = useRef<string | undefined>(undefined);
  const logRef = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!messages.length) return;
    try {
      sessionStorage.setItem(
        CHAT_SESSION,
        JSON.stringify({ conversationId: conversationId.current, messages }),
      );
    } catch {
      // Keep chatting in memory if tab storage is unavailable.
    }
  }, [messages]);

  useEffect(() => {
    try {
      if (!sessionStorage.getItem("mf-fareen-hello")) setHello(true);
    } catch {
      setHello(true);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const node = panel.current!;
    const viewport = window.visualViewport;
    const resize = () => {
      node.style.setProperty(
        "--fari-height",
        (viewport?.height ?? window.innerHeight) + "px",
      );
      node.style.setProperty("--fari-top", (viewport?.offsetTop ?? 0) + "px");
    };
    resize();
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    if (window.matchMedia("(pointer:fine)").matches)
      input.current?.focus({ preventScroll: true });
    else node.focus({ preventScroll: true });
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") collapse("closed");
    }
    document.addEventListener("keydown", escape);
    return () => {
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  useEffect(() => {
    const node = logRef.current;
    if (!node) return;
    const last = node.lastElementChild as HTMLElement | null;
    const target =
      last && last.offsetHeight > node.clientHeight - 30
        ? last.offsetTop - 14
        : node.scrollHeight;
    node.scrollTo({
      top: target,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, [messages, typing, quote, open, error]);

  function hideHello() {
    setHello(false);
    try {
      sessionStorage.setItem("mf-fareen-hello", "1");
    } catch {
      /* Storage may be disabled. */
    }
  }
  function expand() {
    hideHello();
    if (!hasGreeted.current) {
      hasGreeted.current = true;
      let history: Item[] = [];
      try {
        const saved = JSON.parse(
          sessionStorage.getItem(CHAT_SESSION) || "null",
        );
        if (
          saved?.messages?.[0]?.text?.replace("Fareen", "Fari") === GREETING
        ) {
          history = saved.messages.map((item: Item) => ({
            ...item,
            text:
              item.role === "bot"
                ? item.text.replace(/\bFareen\b/g, "Fari")
                : item.text,
            time: new Date(item.time),
          }));
          conversationId.current = saved.conversationId;
        }
      } catch {
        // First visit or unavailable tab storage.
      }
      setMessages(
        history.length
          ? history
          : [{ role: "bot", text: GREETING, time: new Date() }],
      );
    }
    setView("open");
  }
  function collapse(mode: "minimized" | "closed") {
    setView(mode);
    requestAnimationFrame(() =>
      launcher.current?.focus({ preventScroll: true }),
    );
  }
  function requestQuote(name: string) {
    setError("");
    setLead((old) => ({ ...old, requirement: "I need: " + name }));
    setQuote(true);
  }

  async function ask(text: string) {
    const message = text.trim();
    if (!message || typing) return;
    setError("");
    setQuote(false);
    setDraft("");
    const next: Item[] = [
      ...messages,
      { role: "user", text: message, time: new Date() },
    ];
    setMessages(next);
    const history: ChatMessage[] = next.map((item) => ({
      role: item.role === "bot" ? "assistant" : "user",
      content: item.text,
    }));
    setTyping(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: conversationId.current,
          messages: history,
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Chat failed.");
      conversationId.current = body.conversationId;
      const reply = String(body.reply || "");
      const sources: Source[] = body.sources || [];
      setMessages((items) => [
        ...items,
        {
          role: "bot",
          text: reply,
          sources,
          time: new Date(),
          offer: offerFor(message, reply, sources),
        },
      ]);
      if (/please share your name and phone|create a get quote/i.test(reply))
        setQuote(true);
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Chat failed.";
      setError(
        detail.length > 180
          ? "Fari could not answer just now. Please try again."
          : detail,
      );
    } finally {
      if (message === "Get Quote") setQuote(true);
      setTyping(false);
    }
  }

  function onSend(event: FormEvent) {
    event.preventDefault();
    ask(draft);
    input.current?.focus({ preventScroll: true });
  }
  async function onLead(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error || "Could not save the quote request.");
        return;
      }
      setLead({ name: "", phone: "", email: "", requirement: "" });
      setQuote(false);
      setMessages((items) => [
        ...items,
        {
          role: "bot",
          text: "Thank you. Your quote request is saved. Our team will contact you.",
          time: new Date(),
        },
      ]);
    } catch {
      setError("Could not save the quote request. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!open)
    return (
      <div className="mf-chat-dock">
        {hello && (
          <div className="mf-chat-hello">
            <button type="button" onClick={expand}>
              <strong>Hi, I am Fari 👋</strong> How can I help you?
            </button>
            <button
              type="button"
              aria-label="Dismiss greeting"
              onClick={hideHello}
            >
              <X size={15} />
            </button>
          </div>
        )}
        <button
          ref={launcher}
          className={
            view === "minimized"
              ? "mf-chat-launcher minimized"
              : "mf-chat-launcher"
          }
          type="button"
          aria-label={view === "minimized" ? "Resume chat with Fari" : title}
          aria-expanded={false}
          onClick={expand}
        >
          <Avatar online />
          {view === "minimized" && (
            <>
              Fari <ChevronUp size={18} />
            </>
          )}
        </button>
      </div>
    );

  return (
    <section
      ref={panel}
      className="mf-chat-panel"
      role="dialog"
      aria-label={title}
      tabIndex={-1}
    >
      <div className="mf-chat-head">
        <Avatar online />
        <div className="mf-chat-id">
          <strong>Fari</strong>
          <span>
            <i />
            Online • Replies Instantly
          </span>
        </div>
        <div className="mf-chat-actions">
          <button
            type="button"
            aria-label="Minimize chat"
            onClick={() => collapse("minimized")}
          >
            <Minus size={20} />
          </button>
          <button
            type="button"
            aria-label="Close chat"
            onClick={() => collapse("closed")}
          >
            <X size={20} />
          </button>
        </div>
      </div>
      <div
        className="mf-chat-log"
        ref={logRef}
        role="log"
        aria-label="Messages"
        aria-live="polite"
      >
        {messages.map((item, index) => (
          <Message key={index} item={item} onQuote={requestQuote} />
        ))}
        {typing && (
          <div className="mf-chat-row bot">
            <Avatar />
            <div
              className="mf-chat-typing"
              role="status"
              aria-label="Fari is responding"
            >
              <i />
              <i />
              <i />
            </div>
          </div>
        )}
        {quote && (
          <form className="mf-chat-form" onSubmit={onLead}>
            <div>
              <strong>Get a quote</strong>
              <button
                type="button"
                disabled={saving}
                aria-label="Dismiss quote form"
                onClick={() => {
                  setQuote(false);
                  setError("");
                }}
              >
                <X size={17} />
              </button>
            </div>
            <input
              required
              aria-label="Name"
              autoComplete="name"
              placeholder="Name"
              value={lead.name}
              onChange={(event) =>
                setLead({ ...lead, name: event.target.value })
              }
            />
            <input
              required
              type="tel"
              aria-label="Phone"
              autoComplete="tel"
              placeholder="Phone"
              value={lead.phone}
              onChange={(event) =>
                setLead({ ...lead, phone: event.target.value })
              }
            />
            <input
              type="email"
              aria-label="Email"
              autoComplete="email"
              placeholder="Email (optional)"
              value={lead.email}
              onChange={(event) =>
                setLead({ ...lead, email: event.target.value })
              }
            />
            <textarea
              aria-label="Requirement"
              placeholder="Requirement"
              value={lead.requirement}
              onChange={(event) =>
                setLead({ ...lead, requirement: event.target.value })
              }
            />
            <button type="submit" disabled={saving}>
              {saving ? "Submitting…" : "Submit quote"}
            </button>
          </form>
        )}
        {error && (
          <div className="mf-chat-error" role="alert">
            {error}
          </div>
        )}
      </div>
      {!quote && (
        <div className="mf-chat-quick">
          {QUICK.map((label) => (
            <button
              key={label}
              type="button"
              disabled={typing}
              data-active={
                typing && messages[messages.length - 1].text === label
              }
              onClick={() => ask(label)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <form className="mf-chat-compose" onSubmit={onSend}>
        <input
          ref={input}
          value={draft}
          aria-label="Message Fari"
          placeholder="Ask Fari anything..."
          disabled={saving}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={typing || saving || !draft.trim()}
        >
          <Send size={19} />
        </button>
      </form>
    </section>
  );
}
