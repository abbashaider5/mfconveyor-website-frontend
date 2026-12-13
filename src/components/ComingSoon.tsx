"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { site } from "@/config/site";

export default function ComingSoon({ nextPath }: { nextPath: string }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const trimmed = code.trim();
    if (!trimmed) {
      setError("Enter the access code to continue.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error || "That access code is not recognized. Check it and try again.");
        setPending(false);
        return;
      }
      window.location.assign(nextPath || "/");
    } catch {
      setError("Could not check the access code. Try again.");
      setPending(false);
    }
  }

  return (
    <main className="soon">
      <div className="soon-card">
        <img className="soon-mark" src={site.logo} width="2172" height="724" alt={site.name} />
        <h1>Coming soon</h1>
        <p>The website is being prepared.</p>
        <button
          type="button"
          className="soon-gate"
          aria-expanded={open}
          aria-controls="access-panel"
          onClick={() => {
            setOpen((value) => !value);
            setError("");
          }}
        >
          Access code
        </button>
        {open ? (
          <form id="access-panel" className="soon-access" onSubmit={submit} noValidate>
            <p id="access-warn" className="soon-warn" role="note">
              <strong>Warning.</strong> This is only for the authorized team. A correct code opens the full website on this browser for 30 days. Do not share the code. Customers should leave this closed.
            </p>
            <label htmlFor="access-code">Access code</label>
            <div className="soon-field">
              <input
                ref={inputRef}
                id="access-code"
                name="access-code"
                type={visible ? "text" : "password"}
                inputMode="numeric"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="Enter access code"
                value={code}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "access-error access-warn" : "access-warn"}
                onChange={(event) => {
                  setCode(event.target.value);
                  if (error) setError("");
                }}
              />
              <button
                type="button"
                className="soon-reveal"
                aria-pressed={visible}
                aria-label={visible ? "Hide access code" : "Show access code"}
                onClick={() => setVisible((shown) => !shown)}
              >
                {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                {visible ? "Hide" : "Show"}
              </button>
            </div>
            {error ? (
              <p id="access-error" className="soon-error" role="alert">
                {error}
              </p>
            ) : null}
            <button className="soon-submit" type="submit" disabled={pending}>
              {pending ? "Checking code…" : "Open website"}
            </button>
          </form>
        ) : null}
      </div>
    </main>
  );
}
