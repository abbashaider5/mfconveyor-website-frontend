"use client";
import { useQuote } from "@/components/Shell";
import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Phone,
  Play,
  Factory,
  CalendarDays,
  Boxes,
  UsersRound,
  LayoutGrid,
  DraftingCompass,
  Wrench,
  Settings2,
  CarFront,
  BatteryCharging,
  Pill,
  Apple,
  Truck,
  ShoppingBasket,
  Cpu,
  Quote,
  MessageCircle,
  Cable,
  Hexagon,
  Triangle,
  Layers,
  Command,
  type LucideIcon,
} from "lucide-react";
import { site, contact } from "@/config/site";
import { products, productImage, productPath } from "@/config/products";
import Demo from "@/components/Demo";
type QuoteTrigger = { openQuotePopup: (productName?: string) => void };
const stats: [LucideIcon, string, string][] = [
  [Factory, "500", "Installations"],
  [CalendarDays, "15", "Years"],
  [Boxes, "40", "Product Types"],
  [UsersRound, "100", "Clients"],
];
const services: [LucideIcon, string, string][] = [
  [
    DraftingCompass,
    "Design & Engineering",
    "We map your floor plan, load sizes and throughput to specify a conveyor that fits your line.",
  ],
  [
    Factory,
    "In-House Manufacturing",
    "We fabricate frames, assemble drives and check belt tracking at our Manesar facility.",
  ],
  [
    Wrench,
    "Commissioning & Installation",
    "Our team installs the equipment, tests it under load and trains operators on site.",
  ],
  [
    Settings2,
    "PLC + Pneumatic + Hydraulic Integration",
    "We connect sensors, drives and actuators to your existing production controls.",
  ],
];
const sectors: [LucideIcon, string, string, number][] = [
  [
    CarFront,
    "Automotive",
    "Keep components in sequence as they move between machining, assembly and final inspection.",
    4,
  ],
  [
    BatteryCharging,
    "EV",
    "Move battery modules on fixtures between assembly and electrical test stations.",
    7,
  ],
  [
    Pill,
    "Pharma",
    "Feed sealed cartons to coding, inspection and secondary packaging stations.",
    0,
  ],
  [
    Apple,
    "Food",
    "Carry packaged food through tight curves from sealing to case packing.",
    5,
  ],
  [
    Truck,
    "Logistics",
    "Transfer mixed parcels directly between the sorting floor and a trailer.",
    1,
  ],
  [
    ShoppingBasket,
    "FMCG",
    "Accumulate cartons in controlled zones ahead of labelling and dispatch.",
    3,
  ],
  [
    Cpu,
    "Electronics",
    "Match the pace of manual assembly, testing and packing workstations.",
    7,
  ],
];
const steps = [
  ["Requirement", "Review loads, space and target output."],
  ["Design", "Approve the layout and drive selection."],
  ["Manufacturing", "Build and test at our facility."],
  ["Installation", "Commission the line on your floor."],
  ["After Sales", "Plan servicing, spares and support."],
];
const testimonials = [
  [
    "The telescopic belt reaches right into our trailers. Our crew spends less time walking cartons back and forth during the evening rush.",
    "Warehouse Manager",
    "Logistics",
  ],
  [
    "We needed room for two extra stations without moving the packing area. The new layout made that possible.",
    "Production Lead",
    "Electronics",
  ],
  [
    "The engineers ran the line with our heaviest totes and showed both shifts how to adjust the guides before handover.",
    "Plant Head",
    "Automotive",
  ],
];
const clients: [LucideIcon, string][] = [
  [Hexagon, "HEXON"],
  [Triangle, "Altura"],
  [Cable, "VOLTEDGE"],
  [Layers, "Stackline"],
  [Command, "NEXORA"],
];
function Hero({ openQuotePopup }: QuoteTrigger) {
  return (
    <section className="hero text-white" aria-label="Industrial conveyors">
      <div className="stage">
        <picture>
          <source media="(max-width: 740px)" srcSet="/hero-mobile.webp" />
          <img
            fetchPriority="high"
            className="heroImg"
            alt="Cartons on an orange steel roller conveyor in a warehouse"
            src="/hero.webp"
          />
        </picture>
        <div className="gridwash" />
        <div className="dust" aria-hidden>
          {Array.from({ length: 32 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 39) % 97) + "%",
                top: ((i * 23) % 100) + "%",
                animationDelay: -i * 0.64 + "s",
              }}
            />
          ))}
        </div>
        <div className="wrap relative">
          <div className="copy">
            <div className="eyebrow">{site.tagline}</div>
            <h1>
              Conveyors That
              <br />
              Move Your Factory
              <br />
              <span>Forward</span>
            </h1>
            <p>
              Design <b>|</b> Manufacturing <b>|</b> Commissioning&nbsp;– Belt,
              Roller, Telescopic &amp; Assembly Line Conveyors.
            </p>
            <div className="flex heroBtns">
              <button
                className="btn primary"
                aria-haspopup="dialog"
                onClick={() => openQuotePopup()}
              >
                Get a Quote <ArrowRight />
              </button>
              <a className="btn secondary" href="#products">
                <LayoutGrid /> Explore Products
              </a>
            </div>
          </div>
          <a className="viewDemo" href="#projects">
            <span>
              <Play fill="currentColor" size={16} />
            </span>
            View 3D Demo
            <ArrowDown size={16} />
          </a>
        </div>
      </div>
      <div className="stats">
        <div className="wrap">
          {stats.map(([Icon, n, t]) => (
            <div key={t}>
              <Icon />
              <div>
                <strong>
                  {n}
                  <span>+</span>
                </strong>
                {t}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function About() {
  const [industry, setIndustry] = useState(0);
  const [, , usage, idx] = sectors[industry];
  return (
    <>
      <section id="about" className="section wrap">
        <div className="eyebrow">Our capabilities</div>
        <h2>Why Material Flow</h2>
        <div className="cards services">
          {services.map(([Icon, title, desc]) => (
            <article key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section industries">
        <div className="wrap">
          <div className="eyebrow">Applications</div>
          <h2>Industries served</h2>
          <div className="sectors">
            {sectors.map(([Icon, name], i) => (
              <button
                key={name}
                aria-pressed={industry === i}
                onClick={() => setIndustry(i)}
              >
                <Icon />
                {name}
              </button>
            ))}
          </div>
          <div className="application" aria-live="polite">
            <p>{usage}</p>
            <a className="link" href={productPath(products[idx].name)}>
              {products[idx].name}
              <ArrowRight />
            </a>
          </div>
        </div>
      </section>
      <section className="section wrap">
        <div className="eyebrow">Our process</div>
        <h2>From layout to start-up</h2>
        <ol className="steps">
          {steps.map(([name, desc], i) => (
            <li key={i}>
              <span>0{i + 1}</span>
              <h3>{name}</h3>
              <p>{desc}</p>
            </li>
          ))}
        </ol>
      </section>
      <section id="clients" className="bg-mist section">
        <div className="wrap">
          <div className="eyebrow">Client stories</div>
          <h2>On the factory floor</h2>
          <div className="reviews">
            {testimonials.map(([text, role, field]) => (
              <figure key={role}>
                <Quote />
                <blockquote>“{text}”</blockquote>
                <figcaption>
                  {role}
                  <small>{field}</small>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="clients">
            {clients.map(([Icon, name]) => (
              <span key={name}>
                <Icon />
                {name}
              </span>
            ))}
          </div>
          <small className="block text-center text-slate-500">
            Illustrative testimonials and client logos
          </small>
        </div>
      </section>
    </>
  );
}
function Contact({ openQuotePopup }: QuoteTrigger) {
  return (
    <section id="contact" className="section">
      <div className="wrap leadBar">
        <h2>Need a conveyor?</h2>
        <div>
          <button
            className="quoteAction"
            aria-haspopup="dialog"
            onClick={() => openQuotePopup()}
          >
            Get a Quote <ArrowRight />
          </button>
          <a href={contact.phone}>
            <Phone /> Call Now
          </a>
          <a href={contact.whatsapp}>
            <MessageCircle /> WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
export default function Home() {
  const openQuotePopup = useQuote();
  return (
    <main>
      <Hero openQuotePopup={openQuotePopup} />
      <Demo />
      <section className="section bg-mist" id="products">
        <div className="wrap">
          <div className="eyebrow">Product range</div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2>Explore our conveyors</h2>
            <a className="link" href="/catalogue">
              View catalogue <ArrowUpRight />
            </a>
          </div>
          <div className="leadBar">
            <strong>Need same conveyor for your factory?</strong>
            <div>
              <button
                className="quoteAction"
                aria-haspopup="dialog"
                onClick={() => openQuotePopup()}
              >
                Get Free Quote <ArrowRight />
              </button>
              <a href={contact.phone}>
                <Phone /> Call Now
              </a>
              <a href={contact.whatsapp}>
                <MessageCircle /> WhatsApp
              </a>
            </div>
          </div>
          <div className="cards products">
            {products.map(({ name, icon: Icon, use }, i) => (
              <article key={name}>
                <div className="productImg">
                  <img
                    src={productImage(i)}
                    loading="lazy"
                    width={537}
                    height={356}
                    alt={name}
                  />
                </div>
                <div>
                  <Icon />
                  <h3>{name}</h3>
                  <p>{use}</p>
                  <div className="productActions">
                    <a href={productPath(name)}>
                      View Details <ArrowRight />
                    </a>
                    <button
                      className="quoteAction"
                      aria-haspopup="dialog"
                      onClick={() => openQuotePopup(name)}
                    >
                      Get Quote <ArrowRight />
                    </button>
                  </div>
                  <div className="leadContacts">
                    <a href={contact.phone}>
                      <Phone /> Call: {site.phone}
                    </a>
                    <span aria-hidden="true">|</span>
                    <a href={contact.whatsapp}>
                      <MessageCircle /> WhatsApp Us
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Demo truck />
      <About />
      <Contact openQuotePopup={openQuotePopup} />
    </main>
  );
}
