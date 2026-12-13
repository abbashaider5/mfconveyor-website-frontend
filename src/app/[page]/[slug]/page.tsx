import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { projects, blogs } from "@/config/stories";
import { findProduct, photo, urlFor } from "@/config/range";
import { Crumbs, meta, Strip } from "@/components/Pages";
type Route = { page: string; slug: string };
export const dynamicParams = false;
export function generateStaticParams() {
  return [
    ...projects.map(({ slug }) => ({ page: "projects", slug })),
    ...blogs.map(({ slug }) => ({ page: "blogs", slug })),
  ];
}
function lookup({ page, slug }: Route) {
  const item =
    page === "projects"
      ? projects.find((i) => i.slug === slug)
      : page === "blogs"
        ? blogs.find((i) => i.slug === slug)
        : undefined;
  if (!item) notFound();
  return item;
}
export function generateMetadata({ params }: { params: Route }) {
  const item = lookup(params);
  return meta(
    item.title,
    "/" + params.page + "/" + params.slug,
    "intro" in item ? item.intro : item.problem,
    photo(findProduct(item.product)),
  );
}
export default function Story({ params }: { params: Route }) {
  const s = lookup(params),
    p = findProduct(s.product),
    project = "problem" in s;
  const sections = project
    ? [
        ["The challenge", s.problem],
        ["Proposed layout", s.solution],
        ["What to check", s.review],
      ]
    : s.sections;
  return (
    <main className="inside">
      <Crumbs
        name={s.title}
        parents={[[project ? "Projects" : "Blogs", "/" + params.page]]}
      />
      <div className="wrap blockSpace editorial">
        <article>
          <div className="eyebrow">
            {project ? "Illustrative project / " + s.sector : "Planning guide"}
          </div>
          <h1>{s.title}</h1>
          {!project && <p>{s.intro}</p>}
          {sections.map(([title, body]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{body}</p>
            </section>
          ))}
        </article>
        <aside>
          <img width={840} height={560} alt={p.name} src={photo(p)} />
          <h3>{p.name}</h3>
          <p>{p.use}.</p>
          <a href={urlFor(p.slug)} className="link">
            View product <ArrowRight />
          </a>
        </aside>
      </div>
      <Strip product={p.name} />
    </main>
  );
}
