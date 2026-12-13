import { type MetadataRoute } from "next";
import { site } from "@/config/site";
import { range, categories, urlFor, pages } from "@/config/range";
import { projects, blogs } from "@/config/stories";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/products",
    ...Object.keys(pages).map((s) => "/" + s),
    ...[...categories, ...range].map((p) => urlFor(p.slug)),
    ...projects.map((p) => "/projects/" + p.slug),
    ...blogs.map((p) => "/blogs/" + p.slug),
  ].map((path) => ({ url: site.origin + path }));
}
