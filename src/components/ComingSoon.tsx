"use client";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Mail, MapPin, Phone } from "lucide-react";
import { contact, site } from "@/config/site";

export default function ComingSoon({ nextPath }: { nextPath: string }) {
  const [code, setCode] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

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
      <section className="soon-brand" aria-label={site.name}>
        <div>
          <a className="soon-logo" href="/coming-soon" aria-label={site.name}>
            <img src={site.logo} width="520" height="100" alt={site.name} />
          </a>
          <p className="soon-kicker">Website preview</p>
          <p className="soon-tagline">{site.tagline}</p>
        </div>
        <div className="soon-brand-foot">
          <p>Designed, manufactured and commissioned in Manesar.</p>
          <ul>
            <li>
              <a href={contact.phone}>
                <Phone aria-hidden="true" />
                {site.phone}
              </a>
            </li>
            <li>
              <a href={contact.email}>
                <Mail aria-hidden="true" />
                {site.email}
              </a>
            </li>
            <li>
              <a href={contact.map} target="_blank" rel="noreferrer">
                <MapPin aria-hidden="true" />
                {site.address}
              </a>
            </li>
          </ul>
        </div>
      </section>

      <section className="soon-main">
        <div className="soon-copy">
          <p className="soon-eyebrow">Coming soon</p>
          <h1>The new MFCONVEYOR website is being prepared.</h1>
          <p>
            This address will open the public catalogue of conveyors, assembly lines and
            automation systems. Until then, visitors see this page. The full website stays
            available to authorized team members.
          </p>
          <ul className="soon-points">
            <li>Belt, roller, overhead and assembly-line systems</li>
            <li>Built at IMT Manesar, Gurugram</li>
            <li>Public launch follows a final review</li>
          </ul>
        </div>

        <form className="soon-access" onSubmit={submit} noValidate>
          <h2>Authorized team access</h2>
          <p>
            Enter the access code issued to the project team. A correct code opens the full
            website on this browser for 30 days.
          </p>
          <label htmlFor="access-code">Access code</label>
          <div className="soon-field">
            <input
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
              aria-describedby={error ? "access-error" : "access-help"}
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
              onClick={() => setVisible((open) => !open)}
            >
              {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              {visible ? "Hide" : "Show"}
            </button>
          </div>
          {error ? (
            <p id="access-error" className="soon-error" role="alert">
              {error}
            </p>
          ) : (
            <p id="access-help" className="soon-help">
              Customers do not need a code. This option is only for the authorized team.
            </p>
          )}
          <button className="soon-submit" type="submit" disabled={pending}>
            {pending ? "Checking code…" : "Open website"}
          </button>
        </form>
      </section>
    </main>
  );
}
