import catalogue from "./catalogue.json";
export const categories = [
  {
    slug: "belt-conveyors",
    name: "Belt Conveyors",
    intro:
      "Choose the surface, path and transfer geometry for bags, cartons, components and loose materials.",
  },
  {
    slug: "roller-conveyors",
    name: "Roller Conveyors",
    intro:
      "Compare gravity, powered and mobile lanes for flat-bottomed cartons, pallets and fixtures.",
  },
  {
    slug: "truck-loading",
    name: "Truck Loading",
    intro:
      "Match the conveyor reach, elevation and parked footprint to the vehicles at your loading bay.",
  },
  {
    slug: "spiral-vertical",
    name: "Spiral & Vertical",
    intro:
      "Move loads between floors using a continuous spiral, vertical carriers or a batch lift.",
  },
  {
    slug: "slat-assembly",
    name: "Slat & Assembly",
    intro:
      "Choose carriers, tooling access and station spacing around the work performed on each unit.",
  },
  {
    slug: "special",
    name: "Special Systems",
    intro:
      "Explore overhead lines, chip handling, weighing systems, workstations and conveyor components.",
  },
];
export type Product = (typeof catalogue)[number];
export const range = catalogue;
export const photo = (product: Product, view = 1) =>
  "/images/products/" + product.slug + "/" + view + ".webp";
export const urlFor = (slug: string) => "/products/" + slug;
export const findProduct = (slug: string) =>
  range.find((p) => p.slug === slug)!;
export const pages = {
  about: "About",
  catalogue: "Catalogue",
  projects: "Projects",
  clients: "Clients",
  gallery: "Gallery",
  contact: "Contact",
  "get-quote": "Get a Quote",
  blogs: "Blogs",
  "privacy-policy": "Privacy Policy",
  "terms-conditions": "Terms & Conditions",
  team: "Our Team",
  events: "Events",
  videos: "Video Library",
  career: "Careers",
  "loading-unloading-solution": "Loading & Unloading Solutions",
};
