import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { site } from "@/config/site";
import { categories, photo, urlFor, type Product } from "@/config/range";
import { CTA } from "./Shell";
export function meta(
  title: string,
  path: string,
  description: string,
  image = "/hero.webp",
): Metadata {
  const full = title + " | MFCONVEYOR";
  return {
    title: full,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: full,
      url: path,
      siteName: site.name,
      description,
      type: "website",
      images: [image],
    },
  };
}
export function Crumbs({
  name,
  parents = [],
}: {
  name: string;
  parents?: string[][];
}) {
  return (
    <div className="crumbs wrap" aria-label="Breadcrumb" role="navigation">
      <a href="/">Home</a>
      {parents.map(([text, path]) => (
        <span key={path}>
          <ChevronRight />
          <a href={path}>{text}</a>
        </span>
      ))}
      <ChevronRight />
      <span aria-current="page">{name}</span>
    </div>
  );
}
export function Intro({
  name,
  text,
  children,
  parents,
}: {
  name: string;
  text: string;
  children?: ReactNode;
  parents?: string[][];
}) {
  return (
    <>
      <Crumbs name={name} parents={parents} />
      <div className="intro">
        <div className="wrap">
          <div className="eyebrow">MFCONVEYOR</div>
          <h1>{name}</h1>
          <p>{text}</p>
          {children ?? <CTA />}
        </div>
      </div>
    </>
  );
}
export function Cards({ items }: { items: Product[] }) {
  return (
    <div className="catalogGrid">
      {items.map((p) => (
        <a className="modelTile" key={p.slug} href={urlFor(p.slug)}>
          <img
            loading="lazy"
            width={840}
            height={560}
            alt={p.name}
            src={photo(p)}
          />
          <div>
            <small>{categories.find((c) => c.slug === p.group)?.name}</small>
            <h3>
              {p.name} <ArrowRight />
            </h3>
            <p>{p.use}.</p>
          </div>
        </a>
      ))}
    </div>
  );
}
export function Strip({ product }: { product?: string }) {
  return (
    <section className="strip wrap">
      <h2>
        {product ? "Request a quote for the " + product : "Need a conveyor?"}
      </h2>
      <CTA product={product} />
    </section>
  );
}
export function JsonLd({ value }: { value: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(value).replace(/</g, "\\u003c"),
      }}
    />
  );
}
