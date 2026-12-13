import { categories, range, urlFor } from "@/config/range";
import { Cards, Intro, meta, Strip } from "@/components/Pages";
export const metadata = meta(
  "Products",
  "/products",
  "Explore six families of conveyors, handling equipment and components for industrial lines.",
);
export default function Products() {
  return (
    <main className="inside">
      <Intro
        name="Products"
        text="Start with the movement your line needs. Explore six product families and compare the route, load and handling method."
      />
      <div className="wrap blockSpace">
        {categories.map((c) => (
          <section key={c.slug} className="family">
            <a href={urlFor(c.slug)}>
              <h2>{c.name}</h2>
            </a>
            <p>{c.intro}</p>
            <Cards
              items={range.filter((p) => p.group === c.slug).slice(0, 3)}
            />
            <a className="link" href={urlFor(c.slug)}>
              View all {c.name.toLowerCase()} →
            </a>
          </section>
        ))}
      </div>
      <Strip />
    </main>
  );
}
