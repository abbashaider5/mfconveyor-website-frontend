"use client";
import { usePathname } from "next/navigation";
import {
  useState,
  useEffect,
  useRef,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Phone,
  Mail,
  MapPin,
  Menu,
  X,
  MessageCircle,
} from "lucide-react";
import { site, contact } from "@/config/site";
import { categories, pages, range, urlFor } from "@/config/range";
import QuotePopup from "./QuotePopup";

const QuoteContext = createContext<(product?: string) => void>(() => {});
export const useQuote = () => useContext(QuoteContext);
export function QuoteButton({
  product,
  children,
}: {
  product?: string;
  children?: ReactNode;
}) {
  const open = useQuote();
  return (
    <button
      className="btn primary"
      aria-haspopup="dialog"
      onClick={() => open(product)}
    >
      {children ?? "Get a Quote"} <ArrowRight />
    </button>
  );
}
export function CTA({ product }: { product?: string }) {
  return (
    <div className="actionRow">
      <QuoteButton product={product} />
      <a className="btn outlineBtn" href={contact.whatsapp}>
        <MessageCircle />
        WhatsApp
      </a>
    </div>
  );
}
function Logo() {
  return (
    <a href="/" className="logo" aria-label={site.name + " home"}>
      <img src={site.logo} width="2172" height="724" alt={site.name} />
    </a>
  );
}
export function Contacts() {
  return (
    <>
      <a href={contact.phone}>
        <Phone />
        {site.phone}
      </a>
      <a href={contact.email}>
        <Mail />
        {site.email}
      </a>
      <a href={contact.map} target="_blank" rel="noreferrer">
        <MapPin />
        {site.address}
      </a>
    </>
  );
}
function Directory() {
  return (
    <div className="directory">
      {categories.map((c) => (
        <details key={c.slug}>
          <summary>
            {c.name}
            <ChevronDown size={16} />
          </summary>
          <a href={urlFor(c.slug)}>
            Explore {c.name}
            <ArrowUpRight size={14} />
          </a>
          {range
            .filter((p) => p.group === c.slug)
            .map((p) => (
              <a key={p.slug} href={urlFor(p.slug)}>
                {p.name}
              </a>
            ))}
        </details>
      ))}
    </div>
  );
}
function Header() {
  const open = useQuote(),
    path = usePathname();
  const [mega, setMega] = useState(false),
    [mobile, setMobile] = useState(false);
  const ref = useRef<HTMLElement>(null);
  function close() {
    setMega(false);
    setMobile(false);
  }
  useEffect(() => {
    const dismiss = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", esc);
    };
  }, []);
  return (
    <>
      <div className="contactbar">
        <div className="wrap flex items-center h-full">
          <Contacts />
          <button
            className="topquote"
            aria-haspopup="dialog"
            onClick={() => open()}
          >
            Get Quote <ArrowUpRight />
          </button>
        </div>
      </div>
      <header ref={ref}>
        <div className="wrap flex items-center justify-between h-full">
          <Logo />
          <button
            className="hamburger"
            aria-label="Toggle navigation"
            aria-expanded={mobile}
            onClick={() => {
              setMobile(!mobile);
              setMega(false);
            }}
          >
            {mobile ? <X /> : <Menu />}
          </button>
          <nav aria-label="Main" className={mobile ? "opened" : ""}>
            {[
              "Home",
              "About",
              "Products",
              "Catalogue",
              "Projects",
              "Clients",
              "Gallery",
              "Contact",
            ].map((label) => {
              const href = label === "Home" ? "/" : "/" + label.toLowerCase();
              if (label !== "Products")
                return (
                  <a
                    key={label}
                    className={path === href ? "active" : ""}
                    href={href}
                  >
                    {label}
                  </a>
                );
              return (
                <div
                  key={label}
                  className="productNav"
                  onMouseEnter={() => {
                    if (
                      matchMedia("(hover:hover) and (min-width:1001px)").matches
                    )
                      setMega(true);
                  }}
                  onMouseLeave={() => {
                    if (!mobile) setMega(false);
                  }}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget))
                      setMega(false);
                  }}
                >
                  <button
                    className={path.startsWith("/products") ? "active" : ""}
                    aria-expanded={mega}
                    onClick={(e) =>
                      setMega(
                        e.detail &&
                          matchMedia("(hover:hover) and (min-width:1001px)")
                            .matches
                          ? true
                          : !mega,
                      )
                    }
                  >
                    Products <ChevronDown size={16} />
                  </button>
                  <div className="megaPanel" hidden={!mega}>
                    <a href="/products" className="link">
                      All products <ArrowRight />
                    </a>
                    <Directory />
                  </div>
                </div>
              );
            })}
          </nav>
        </div>
      </header>
    </>
  );
}
function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footerGrid">
          <div>
            <Logo />
            <p>{site.tagline}</p>
            <QuoteButton />
          </div>
          <div>
            <h3>Company</h3>
            {(
              [
                "about",
                "projects",
                "clients",
                "team",
                "career",
                "events",
                "contact",
              ] as const
            ).map((k) => (
              <a key={k} href={"/" + k}>
                {pages[k]}
              </a>
            ))}
          </div>
          <div>
            <h3>Resources</h3>
            <a href="/products">All products</a>
            {(
              [
                "catalogue",
                "gallery",
                "videos",
                "blogs",
                "loading-unloading-solution",
                "get-quote",
              ] as const
            ).map((k) => (
              <a key={k} href={"/" + k}>
                {pages[k]}
              </a>
            ))}
          </div>
          <div>
            <h3>Contact</h3>
            <Contacts />
          </div>
        </div>
        <Directory />
        <div className="copyright">
          <span>
            Copyright © {site.name} - {site.domain}
          </span>
          <a href="/privacy-policy">Privacy Policy</a>
          <a href="/terms-conditions">Terms &amp; Conditions</a>
        </div>
      </div>
    </footer>
  );
}
export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [selected, setSelected] = useState<string | null>(
    path === "/get-quote" ? "" : null,
  );
  function openQuotePopup(productName?: string) {
    setSelected(
      productName ?? range.find((p) => urlFor(p.slug) === path)?.name ?? "",
    );
  }
  return (
    <QuoteContext.Provider value={openQuotePopup}>
      <Header />
      {children}
      <Footer />
      <div className="quickContact">
        <a aria-label="WhatsApp" href={contact.whatsapp}>
          <MessageCircle />
        </a>
        <a aria-label="Call now" href={contact.phone}>
          <Phone />
        </a>
      </div>
      {selected !== null && (
        <QuotePopup productName={selected} onClose={() => setSelected(null)} />
      )}
    </QuoteContext.Provider>
  );
}
