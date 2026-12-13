import { notFound } from "next/navigation";
import { Check, Plus } from "lucide-react";
import { categories, range, findProduct, urlFor, photo } from "@/config/range";
import { engineering } from "@/config/technical";
import { site } from "@/config/site";
import { Cards, Crumbs, Intro, meta, Strip, JsonLd } from "@/components/Pages";
import { CTA } from "@/components/Shell";
import { Viewer } from "@/components/Viewer";
type Props = { params: { slug: string } };
export const dynamicParams = false;
export const generateStaticParams = () =>
  [...categories, ...range].map(({ slug }) => ({ slug }));
export function generateMetadata({ params: { slug } }: Props) {
  const item = categories.find((c) => c.slug === slug) ?? findProduct(slug);
  if (!item) notFound();
  return "intro" in item
    ? meta(item.name, urlFor(slug), item.intro)
    : meta(
        item.name,
        urlFor(slug),
        item.use +
          ". Compare configuration options, typical applications and layout requirements for the " +
          item.name +
          ".",
        photo(item),
      );
}
export default function ProductPage({ params: { slug } }: Props) {
  const c = categories.find((c) => c.slug === slug);
  const parents = [["Products", "/products"]];
  if (c)
    return (
      <main className="inside">
        <Intro name={c.name} parents={parents} text={c.intro} />
        <div className="wrap blockSpace">
          <Cards items={range.filter((p) => p.group === slug)} />
        </div>
        <Strip />
      </main>
    );
  const p = findProduct(slug);
  if (!p) notFound();
  const cat = categories.find((c) => c.slug === p.group)!;
  const e = engineering(p);
  const siblings = range.filter((o) => o.group === cat.slug);
  const idx = siblings.indexOf(p);
  return (
    <main className="inside">
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          description: p.use + ". " + e.explain,
          category: cat.name,
          brand: { "@type": "Brand", name: "MFCONVEYOR" },
          manufacturer: { "@type": "Organization", name: site.name },
          url: site.origin + urlFor(slug),
          image: [1, 2, 3].map((i) => site.origin + photo(p, i)),
        }}
      />
      <Crumbs
        name={p.name}
        parents={[...parents, [cat.name, urlFor(cat.slug)]]}
      />
      <div className="detailTop wrap">
        <div>
          <div className="eyebrow">{cat.name}</div>
          <h1>{p.name}</h1>
          <p>{p.use}.</p>
          <CTA product={p.name} />
        </div>
        <Viewer product={p} />
      </div>
      <div className="bg-mist">
        <div className="wrap blockSpace detailColumns">
          <article>
            <h2>Overview</h2>
            <p>{e.explain}</p>
            <p>
              For this configuration, the design starts with a specific
              requirement — {p.detail}. A layout review connects that choice to
              the surrounding equipment and the space available for operation
              and maintenance.
            </p>
            <h2>Key features</h2>
            <ul>
              {e.features.map((x) => (
                <li key={x}>
                  <Check />
                  {x}
                </li>
              ))}
            </ul>
          </article>
          <div className="specs">
            <h2>Specifications</h2>
            <p>
              Configured to order. Confirm dimensions and ratings on the
              approved drawing.
            </p>
            <table>
              <tbody>
                {e.specs.map(([k, v]) => (
                  <tr key={k}>
                    <th scope="row">{k}</th>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div className="wrap blockSpace">
        <div className="detailColumns">
          {[e.apps, e.industries].map((list, i) => (
            <div key={i}>
              <h2>{i ? "Industries" : "Applications"}</h2>
              <div className="chips">
                {list.map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <h2 className="subhead">How it works</h2>
        <ol className="workSteps">
          {e.steps.map((s, i) => (
            <li key={s}>
              <strong>0{i + 1}</strong>
              {s}
            </li>
          ))}
        </ol>
        <h2 className="subhead">Product gallery</h2>
        <div className="viewGrid">
          {[1, 2, 3].map((i) => (
            <a key={i} href={photo(p, i)}>
              <img
                loading="lazy"
                width="840"
                height="560"
                src={photo(p, i)}
                alt={p.name + " concept view " + i}
              />
            </a>
          ))}
        </div>
        <h2 className="subhead">Frequently asked questions</h2>
        {e.faq.map(([q, a]) => (
          <details className="faq" key={q}>
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
        <h2 className="subhead">Related products</h2>
        <Cards
          items={[1, 2, 3].map((i) => siblings[(idx + i) % siblings.length])}
        />
      </div>
      <Strip product={p.name} />
    </main>
  );
}
