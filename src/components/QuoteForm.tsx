"use client";
import { useState, useRef, type FormEvent } from "react";
import { ArrowRight, X } from "lucide-react";
import { english, validContact, type QuoteCopy } from "@/lib/quote";

const SUBMITTED = "mf-quote-submitted";
export const QUOTE_SAVED = "mf-quote-saved";
export const QUOTE_LANGUAGE = "mf-quote-language";
let submitted = false;
export function hasSubmitted() {
  try {
    return submitted || localStorage.getItem(SUBMITTED) === "yes";
  } catch {
    return submitted;
  }
}
export function currentCopy(): QuoteCopy {
  try {
    return (
      JSON.parse(sessionStorage.getItem(QUOTE_LANGUAGE) || "null") || english
    );
  } catch {
    return english;
  }
}
type Props = {
  copy: QuoteCopy;
  productName?: string;
  requirement?: string;
  onSuccess: () => void;
  onDismiss?: () => void;
  onSaving?: (value: boolean) => void;
};
export default function QuoteForm({
  copy,
  productName = "",
  requirement = "",
  onSuccess,
  onDismiss,
  onSaving,
}: Props) {
  const [sending, setSending] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState("");
  const chat = !!onDismiss;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    if (chat && hasSubmitted()) {
      onDismiss();
      return;
    }
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) || "").trim();
    const name = value("name"),
      phone = value("phone"),
      email = value("email");
    if (!form.checkValidity() || !validContact(name, phone, email)) {
      setError(copy.invalid);
      form.querySelector<HTMLInputElement>("input:invalid")?.focus();
      return;
    }
    setError("");
    lock.current = true;
    setSending(true);
    onSaving?.(true);
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          product_name: productName,
          requirement: requirement || productName,
          source: chat ? "Fari" : "Website",
        }),
      });
      if (!response.ok || !(await response.json()).ok) throw new Error();
      submitted = true;
      try {
        localStorage.setItem(SUBMITTED, "yes");
      } catch {}
      window.dispatchEvent(new Event(QUOTE_SAVED));
      onSuccess();
    } catch {
      setError(copy.failed);
    } finally {
      lock.current = false;
      setSending(false);
      onSaving?.(false);
    }
  }
  return (
    <form
      noValidate
      dir="auto"
      className={chat ? "mf-chat-form" : undefined}
      onSubmit={submit}
    >
      {chat && (
        <div>
          <strong>{copy.title}</strong>
          <button
            type="button"
            aria-label={copy.close}
            disabled={sending}
            onClick={onDismiss}
          >
            <X size={17} />
          </button>
        </div>
      )}
      {(["name", "phone", "email"] as const).map((key) => (
        <label key={key}>
          {copy[key]}
          <span aria-hidden="true">*</span>
          <input
            name={key}
            type={key === "phone" ? "tel" : key === "name" ? "text" : "email"}
            autoComplete={key === "phone" ? "tel" : key}
            aria-label={copy[key]}
            required
            maxLength={key === "name" ? 120 : key === "phone" ? 25 : 160}
            minLength={key === "name" ? 2 : undefined}
            placeholder={key === "phone" ? "+91 98765 43210" : copy[key]}
            disabled={sending}
            onChange={() => setError("")}
          />
        </label>
      ))}
      {error && <small role="alert">{error}</small>}
      <button
        type="submit"
        className={chat ? undefined : "btn primary"}
        disabled={sending}
      >
        {sending ? copy.sending : copy.submit}
        {!sending && <ArrowRight size={16} />}
      </button>
    </form>
  );
}
