import { mkdirSync, writeFileSync } from "node:fs";
import { categories, range, urlFor, photo } from "../src/config/range";
import { engineering } from "../src/config/technical";
import { site } from "../src/config/site";

type Chunk = { text: string; metadata: Record<string, string> };

const catName = new Map(categories.map((c) => [c.slug, c.name]));
const seen = new Set<string>();
const products = range.filter((p) => (seen.has(p.slug) ? false : seen.add(p.slug)));

const homepage: Record<string, { use: string; detail: string }> = {
  "belt-conveyor": {
    use: "Move cartons and loose parts between stations.",
    detail:
      "A continuous belt supports items with uneven bases. Choose the belt surface, working height and speed to suit your packing or inspection line.",
  },
  "telescopic-belt-conveyor": {
    use: "Reach deep inside trailers from the dock.",
    detail:
      "Nested sections extend as loading progresses, bringing the transfer point closer to the operator. Share the dock height, vehicle length and parcel weights to size the system.",
  },
  "gravity-roller-conveyor": {
    use: "Stage flat-bottomed loads without a motor.",
    detail:
      "Free-spinning rollers let cartons move by hand or on a gentle slope. Roller spacing and diameter are selected for the smallest carton and the heaviest load.",
  },
  "power-roller-conveyor": {
    use: "Control carton spacing and accumulation.",
    detail:
      "Driven rollers move flat-bottomed totes or pallets in controlled zones. Sensors can release one load at a time into scanning, sorting or packing stations.",
  },
  "slat-chain-conveyor": {
    use: "Carry rigid components on steel slats.",
    detail:
      "Chain-driven slats give parts a firm base during transfer. Fixtures can locate components for repeatable work at assembly stations.",
  },
  "modular-belt-conveyor": {
    use: "Route packaged goods through bends.",
    detail:
      "Interlocking plastic modules support straight and curved runs. Individual sections can be replaced during maintenance without replacing the entire belt.",
  },
  "truck-loading-conveyor": {
    use: "Bridge changing vehicle floor heights.",
    detail:
      "An adjustable incline carries parcels between floor level and the vehicle. A mobile base can serve different bays and a reversible drive supports unloading.",
  },
  "assembly-line-conveyor": {
    use: "Set the pace for workstation transfers.",
    detail:
      "Coordinate product movement with work at each station. Specify the cycle time, number of operators, lighting and tool storage for a line built around your process.",
  },
};

function packAtoms(header: string, atoms: string[], min = 300, max = 500) {
  const clean = atoms.map((atom) => atom.replace(/\s+/g, " ").trim()).filter(Boolean);
  const textOf = (items: string[]) =>
    [header, ...items].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  if (!clean.length) return [];
  if (textOf(clean).length <= max) return [textOf(clean)];

  const groups: string[][] = [[]];
  for (const atom of clean) {
    const current = groups[groups.length - 1];
    if (current.length && textOf([...current, atom]).length > max) groups.push([atom]);
    else current.push(atom);
  }

  let moved = true;
  while (moved) {
    moved = false;
    for (let i = 1; i < groups.length; i++) {
      if (textOf(groups[i]).length >= min || groups[i - 1].length < 2) continue;
      const atom = groups[i - 1][groups[i - 1].length - 1];
      if (textOf([atom, ...groups[i]]).length > max) continue;
      groups[i - 1].pop();
      groups[i].unshift(atom);
      if (textOf(groups[i - 1]).length < min) {
        groups[i].shift();
        groups[i - 1].push(atom);
        continue;
      }
      moved = true;
    }
  }
  return groups.filter((group) => group.length).map((items) => textOf(items));
}

const records = products.map((p) => {
  const e = engineering(p);
  const category = catName.get(p.group) ?? p.group;
  const description = [
    p.use + ".",
    e.explain,
    "For this configuration, the design starts with a specific requirement — " +
      p.detail +
      ". A layout review connects that choice to the surrounding equipment and the space available for operation and maintenance.",
  ].join(" ");
  const card = homepage[p.slug];
  const homepageNote = card ? card.use + " " + card.detail : "";
  return {
    id: p.slug,
    name: p.name,
    category,
    price: "On Quote",
    specs:
      "Configured to order. Confirm dimensions and ratings on the approved drawing. " +
      e.specs.map(([k, v]) => k + ": " + v).join(". ") +
      ".",
    description,
    features: e.features,
    applications: e.apps,
    url: urlFor(p.slug),
    image: photo(p, 1),
    industries: e.industries,
    steps: e.steps,
    faq: e.faq,
    group: p.group,
    homepageNote,
  };
});

const chunks: Chunk[] = [];

for (const p of records) {
  const head = `Product: ${p.name}. Category: ${p.category}. Price: ${p.price}.`;
  const specAtoms = p.specs
    .split(/(?<=\.)\s+/)
    .filter(Boolean)
    .map((row, i) => (i === 0 ? "Specifications: " + row : row));
  const trailing = [
    "Applications: " + p.applications.join(", ") + ".",
    "Industries: " + p.industries.join(", ") + ".",
    "How it works: " +
      p.steps.map((s, i) => "0" + (i + 1) + " " + s).join("; ") +
      ".",
  ].join(" ");
  const configAt = p.description.indexOf("For this configuration");
  const atoms = [
    ...specAtoms,
    "Description: " + p.description.slice(0, configAt).trim(),
    p.description.slice(configAt).trim(),
    ...(p.homepageNote ? ["Shown on the homepage: " + p.homepageNote] : []),
    "Features: " + p.features.join("; ") + ".",
    trailing,
  ];
  for (const text of packAtoms(head, atoms)) {
    const full =
      text.length >= 300
        ? text
        : text + " Maker: MFConveyor.com.";
    chunks.push({
      text: full,
      metadata: {
        type: "product",
        product_id: p.id,
        category: p.category,
        source: p.url,
      },
    });
  }

  for (const text of packAtoms(
    `Product: ${p.name}.`,
    p.faq.map(([q, a]) => `Question: ${q} Answer: ${a}`),
  )) {
    chunks.push({
      text,
      metadata: { type: "faq", product_id: p.id, source: p.url },
    });
  }
}

const company: [string, string][] = [
  [
    "/",
    `Material Flow Conveyor and Automation (MFConveyor.com) designs, builds and commissions material handling systems in Manesar, India. Tagline: ${site.tagline}. Homepage: Conveyors That Move Your Factory Forward. Design | Manufacturing | Commissioning – Belt, Roller, Telescopic & Assembly Line Conveyors.`,
  ],
  [
    "/",
    `Address: ${site.address}. Phone: ${site.phone}. WhatsApp: ${site.whatsapp}. Email: ${site.email}. Homepage figures: 500+ Installations, 15+ Years, 40+ Product Types, 100+ Clients.`,
  ],
  [
    "/",
    "Design & Engineering: We map your floor plan, load sizes and throughput to specify a conveyor that fits your line. In-House Manufacturing: We fabricate frames, assemble drives and check belt tracking at our Manesar facility.",
  ],
  [
    "/",
    "Commissioning & Installation: Our team installs the equipment, tests it under load and trains operators on site. PLC + Pneumatic + Hydraulic Integration: We connect sensors, drives and actuators to your existing production controls. Installation: Commission the line on your floor. After Sales: Plan servicing, spares and support.",
  ],
  [
    "/",
    "Homepage process steps: 01 Requirement — Review loads, space and target output. 02 Design — Approve the layout and drive selection. 03 Manufacturing — Build and test at our facility. 04 Installation — Commission the line on your floor. 05 After Sales — Plan servicing, spares and support.",
  ],
  [
    "/about",
    `${site.name} designs, builds and commissions material handling systems in Manesar, India. From Manesar to your production floor: A new line starts with the product itself. We review its base, weight, orientation and arrival pattern before recommending a belt, roller, slat or overhead route.`,
  ],
  [
    "/about",
    "Design and fabrication: The layout sets the transfer heights, working clearances and support locations. Mechanical design and control planning proceed together so sensor positions and cable paths are included before the frame is built. A new line starts with the product itself. We review its base, weight, orientation and arrival pattern before recommending a belt, roller, slat or overhead route.",
  ],
  [
    "/contact",
    `Talk to us about your load, route and available floor space. Use the quote form or contact us directly. Phone: ${site.phone}. Email: ${site.email}. Address: ${site.address}. Prepare for a layout review: Share a sketch showing the start and end points, floor levels and fixed obstacles. Include the smallest and largest products, peak weight and output per hour.`,
  ],
];

const companyBySource = new Map<string, string[]>();
for (const [source, body] of company) {
  const list = companyBySource.get(source) ?? [];
  list.push(body);
  companyBySource.set(source, list);
}
for (const [source, atoms] of companyBySource) {
  for (const text of packAtoms("MFCONVEYOR.", atoms)) {
    chunks.push({ text, metadata: { type: "company_info", source } });
  }
}

const policies: [string, string][] = [
  [
    "/about",
    "Question: How does installation and handover work? Answer: Our team installs the equipment, tests it under load and trains operators on site. Commissioning brings the connected machines together. The team checks sample loads, transfer points and the agreed production sequence with the people who will use the line.",
  ],
  [
    "/terms-conditions",
    "Question: How should the catalogue be used? Answer: Product images and project briefs illustrate configurations. Website descriptions are for planning. Confirm the layout, intended application and rated performance in an engineering proposal before ordering.",
  ],
  [
    "/terms-conditions",
    "Question: How are pricing, delivery and installation decided? Answer: A quote request starts a discussion. Pricing, delivery, installation responsibilities and acceptance criteria are agreed separately in writing.",
  ],
  [
    "/terms-conditions",
    "Question: What if the project scope changes? Answer: How to use the catalogue, request a proposal and confirm a project scope. Changes to load, speed, equipment interfaces or site conditions can affect the design. Share revisions before approving the final drawing. For questions about a proposal, email " +
      site.email +
      " with your project reference.",
  ],
  [
    "/privacy-policy",
    "Question: How does the enquiry form handle contact details? Answer: The enquiry form uses your name, email, phone number and requirements. It validates the fields in your browser, writes the enquiry to the browser console and opens a draft in your email application. Avoid including confidential information.",
  ],
  [
    "/privacy-policy",
    "Question: Where is an enquiry stored? Answer: The form has no server-side submission database. The team receives your details when you send the email or start a conversation through a contact link. Hosting providers may process technical request logs when serving pages. Contact " +
      site.email +
      " to request a correction or ask about information you have shared with us.",
  ],
  [
    "/get-quote",
    "Question: What should a quote request include? Answer: Tell us what moves on your line, how far it travels and how many units you need to handle per hour. A useful enquiry names the product, approximate run length, unit weight and target output. Add any height change or space restriction in Requirements. The form prepares an email draft to " +
      site.email +
      ".",
  ],
];

const policyBySource = new Map<string, string[]>();
for (const [source, body] of policies) {
  const list = policyBySource.get(source) ?? [];
  list.push(body);
  policyBySource.set(source, list);
}
for (const [source, atoms] of policyBySource) {
  for (const text of packAtoms("", atoms)) {
    chunks.push({ text, metadata: { type: "faq", source } });
  }
}

for (const category of categories) {
  const names = records
    .filter((p) => p.group === category.slug)
    .map((p) => `${p.name} (price On Quote)`);
  const atoms = [category.intro, ...names.map((name) => name + ".")];
  const header = `${category.name} category.`;
  const textOf = (items: string[]) =>
    `${header} ${items.join(" ")}`.replace(/\s+/g, " ").trim();
  const groups: string[][] = [[]];
  for (const atom of atoms) {
    const current = groups[groups.length - 1];
    if (current.length && textOf([...current, atom]).length > 500) groups.push([atom]);
    else current.push(atom);
  }
  const giveOne = (from: number, to: number): boolean => {
    if (from < 0 || groups[from].length < 2) return false;
    let pulls = 0;
    while (textOf(groups[from].slice(0, -1)).length < 300) {
      if (pulls++ > 30 || !giveOne(from - 1, from)) return false;
    }
    const moved = groups[from][groups[from].length - 1];
    if (textOf(groups[from].slice(0, -1)).length < 300) return false;
    if (textOf([moved, ...groups[to]]).length > 500) return false;
    groups[from].pop();
    groups[to].unshift(moved);
    return true;
  };
  for (let i = groups.length - 1; i > 0 && textOf(groups[i]).length < 300; ) {
    if (!giveOne(i - 1, i)) break;
  }
  for (const items of groups) {
    let text = textOf(items);
    if (text.length < 300) {
      text +=
        " Company: Material Flow Conveyor and Automation, MFConveyor.com, IMT Manesar, Gurugram, Haryana, India.";
    }
    chunks.push({
      text,
      metadata: {
        type: "category",
        category: category.name,
        source: urlFor(category.slug),
      },
    });
  }
}

mkdirSync("data", { recursive: true });
writeFileSync(
  "data/products.json",
  JSON.stringify(
    records.map(
      ({ industries, steps, faq, group, homepageNote, ...product }) => product,
    ),
    null,
    2,
  ) + "\n",
);
writeFileSync(
  "data/rag_chunks.jsonl",
  chunks.map((chunk) => JSON.stringify(chunk)).join("\n") + "\n",
);

const byType: Record<string, number> = {};
const perProduct: Record<string, number> = {};
const outside: string[] = [];
for (const chunk of chunks) {
  byType[chunk.metadata.type] = (byType[chunk.metadata.type] ?? 0) + 1;
  if (chunk.metadata.product_id && chunk.metadata.type === "product") {
    perProduct[chunk.metadata.product_id] =
      (perProduct[chunk.metadata.product_id] ?? 0) + 1;
  }
  const n = chunk.text.length;
  if (n < 300 || n > 500) outside.push(`${n}\t${chunk.metadata.type}\t${chunk.text.slice(0, 120)}`);
}
const productChunkCounts = Object.values(perProduct);
console.log(
  JSON.stringify(
    {
      products: records.length,
      chunks: chunks.length,
      byType,
      categories: categories.map(
        (c) =>
          `${c.name} (${records.filter((p) => p.group === c.slug).length})`,
      ),
      productChunksMin: Math.min(...productChunkCounts),
      productChunksMax: Math.max(...productChunkCounts),
      outside: outside.length,
      samples: outside.slice(0, 20),
    },
    null,
    2,
  ),
);
