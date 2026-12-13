import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import {
  range,
  categories,
  findProduct,
  urlFor,
  photo,
  pages,
} from "@/config/range";
import { projects, blogs } from "@/config/stories";
import { site, contact } from "@/config/site";
import { Intro, Strip, meta, Cards } from "@/components/Pages";
import { Contacts } from "@/components/Shell";

type Key = keyof typeof pages;
type Props = { params: { page: Key } };
const copy: Record<Key, string> = {
  about:
    site.name +
    " designs, builds and commissions material handling systems in Manesar, India.",
  contact:
    "Talk to us about your load, route and available floor space. Use the quote form or contact us directly.",
  "get-quote":
    "Tell us what moves on your line, how far it travels and how many units you need to handle per hour.",
  catalogue:
    "Browse all " +
    range.length +
    " products by family. Open any model for specifications, concept views and an enquiry form.",
  projects:
    "Eight illustrative project briefs, from loading bays to assembly cells. Explore the layout decisions behind each configuration.",
  gallery:
    "Explore concept views from the product range. Select a model to see its full gallery and specifications.",
  clients:
    "From parcel hubs to assembly plants, each operation brings different demands for spacing, control and access.",
  blogs:
    "Practical guides for planning conveyor layouts, comparing equipment and preparing a quote request.",
  "privacy-policy":
    "How this website handles your enquiry and contact information.",
  "terms-conditions":
    "How to use the catalogue, request a proposal and confirm a project scope.",
  team: "Meet the disciplines that take a line from the first floor plan to the first production run.",
  career:
    "Explore the work involved in conveyor engineering, fabrication and commissioning in Manesar.",
  events:
    "Plan a technical discussion or equipment demonstration with our team.",
  videos:
    "Look around three conveyor concepts from multiple angles. These design studies show the layout and major assemblies.",
  "loading-unloading-solution":
    "Compare fixed, mobile and expandable routes for the space between the warehouse and the vehicle.",
};
const articles: Partial<Record<Key, string[][]>> = {
  about: [
    [
      "From Manesar to your production floor",
      "A new line starts with the product itself. We review its base, weight, orientation and arrival pattern before recommending a belt, roller, slat or overhead route.",
    ],
    [
      "Design and fabrication",
      "The layout sets the transfer heights, working clearances and support locations. Mechanical design and control planning proceed together so sensor positions and cable paths are included before the frame is built.",
    ],
    [
      "Installation and handover",
      "Commissioning brings the connected machines together. The team checks sample loads, transfer points and the agreed production sequence with the people who will use the line.",
    ],
  ],
  clients: [
    [
      "Warehousing and fulfilment",
      "A parcel hub needs short transfers and a way to buffer peaks at dispatch. Telescopic booms, flexible rollers and controlled zones help link the sorting floor to the vehicle.",
    ],
    [
      "Vehicle and electrical assembly",
      "Assembly teams need access to fixtures, components and tools. Station spacing follows the work sequence, including test and rework positions.",
    ],
    [
      "Food and pharmaceutical packaging",
      "Packaging teams balance line speed with inspection and cleaning access. Belt selection begins with the pack surface, cleaning routine and smallest transfer.",
    ],
    [
      "Project references",
      "Share your industry and the handling problem. We can discuss relevant layouts and what evidence to request during a trial. The sample testimonials on the homepage are illustrative.",
    ],
  ],
  contact: [
    [
      "Prepare for a layout review",
      "Share a sketch showing the start and end points, floor levels and fixed obstacles. Include the smallest and largest products, peak weight and output per hour.",
    ],
    [
      "Visit Manesar",
      "Contact us before travelling to arrange a meeting. The map link identifies the industrial area. Confirm the exact meeting point directly with the team.",
    ],
  ],
  "get-quote": [
    [
      "What to include",
      "A useful enquiry names the product, approximate run length, unit weight and target output. Add any height change or space restriction in Requirements.",
    ],
    [
      "How to send your enquiry",
      "The form prepares an email draft. Select Send in your email app to deliver it, or contact us directly at " +
        site.email +
        ".",
    ],
  ],
  team: [
    [
      "Applications engineering",
      "This team turns sample loads and floor plans into a route concept. It checks how the conveyor meets upstream and downstream machines.",
    ],
    [
      "Mechanical design and production",
      "Designers select the conveying surface and supporting structure. Fabricators and assemblers check critical dimensions against the layout.",
    ],
    [
      "Controls and commissioning",
      "Controls engineers agree on transfer signals and operating sequences with the plant team. Commissioning brings these functions together during representative trials.",
    ],
  ],
  career: [
    [
      "Mechanical design",
      "A useful portfolio shows a layout, the constraints behind it and the changes made after fabrication. Include any experience with machine interfaces and assembly drawings.",
    ],
    [
      "Production and field service",
      "Describe the equipment you have built or commissioned, your role during handover and your experience working with customer teams.",
    ],
    [
      "Send an introduction",
      "For a speculative application, email a CV with your preferred discipline and location. The team can confirm current opportunities directly.",
    ],
  ],
  events: [
    [
      "Layout review session",
      "Bring a floor plan and a sample package to discuss possible routes, transitions and staging space. Ask for a remote review if your team is outside Manesar.",
    ],
    [
      "Equipment walkthrough",
      "Choose a product family and list the operations you would like to see. A walkthrough can focus on fixture access, changes in elevation or movement between machines.",
    ],
    [
      "Arrange a visit",
      "Email the preferred date, number of visitors and subject. Sessions are by arrangement. Wait for confirmation before making travel plans.",
    ],
  ],
  "privacy-policy": [
    [
      "Information you provide",
      "The enquiry form uses your name, email, phone number and requirements. It validates the fields in your browser, writes the enquiry to the browser console and opens a draft in your email application. Avoid including confidential information.",
    ],
    [
      "Delivery and storage",
      "The form has no server-side submission database. The team receives your details when you send the email or start a conversation through a contact link. Hosting providers may process technical request logs when serving pages.",
    ],
    [
      "External services",
      "Phone, email, map and WhatsApp links open services with their own privacy practices. Contact details sent to us are used to discuss your enquiry and prepare a response.",
    ],
    [
      "Questions and corrections",
      "Contact " +
        site.email +
        " to request a correction or ask about information you have shared with us.",
    ],
  ],
  "terms-conditions": [
    [
      "Catalogue use",
      "Product images and project briefs illustrate configurations. Website descriptions are for planning. Confirm the layout, intended application and rated performance in an engineering proposal before ordering.",
    ],
    [
      "Enquiries and orders",
      "A quote request starts a discussion. Pricing, delivery, installation responsibilities and acceptance criteria are agreed separately in writing.",
    ],
    [
      "Scope changes",
      "Changes to load, speed, equipment interfaces or site conditions can affect the design. Share revisions before approving the final drawing.",
    ],
    [
      "Contact",
      "For questions about a proposal, email " +
        site.email +
        " with your project reference.",
    ],
  ],
};
export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.keys(pages).map((page) => ({ page }));
export function generateMetadata({ params: { page } }: Props) {
  if (!pages[page]) notFound();
  return meta(pages[page], "/" + page, copy[page]);
}
export default function Info({ params: { page } }: Props) {
  if (!pages[page]) notFound();
  const stories =
    page === "projects" ? projects : page === "blogs" ? blogs : [];
  return (
    <main className="inside">
      <Intro name={pages[page]} text={copy[page]} />
      <div className="wrap blockSpace">
        {page === "catalogue" &&
          categories.map((c) => (
            <section key={c.slug} className="family">
              <a className="link" href={urlFor(c.slug)}>
                <h2>{c.name}</h2>
                <ArrowRight />
              </a>
              <div className="indexList">
                {range
                  .filter((p) => p.group === c.slug)
                  .map((p) => (
                    <a key={p.slug} href={urlFor(p.slug)}>
                      {p.name}
                      <ArrowRight />
                    </a>
                  ))}
              </div>
            </section>
          ))}
        {page === "gallery" && (
          <Cards
            items={range.filter((p, i) =>
              [
                0, 1, 3, 14, 31, 36, 48, 59, 62, 68, 73, 75, 81, 88, 104, 109,
                120, 122, 144, 145, 147,
              ].includes(i),
            )}
          />
        )}
        {page === "videos" && (
          <div className="viewGrid">
            {[0, 75, 125].map((i) => {
              const p = range[i];
              return (
                <div key={i}>
                  <video
                    controls
                    playsInline
                    preload="none"
                    muted
                    poster={photo(p)}
                    aria-label={p.name + " rotating concept model"}
                    src={"/" + p.slug + ".webm"}
                  />
                  <a href={urlFor(p.slug)}>
                    <h3>{p.name}</h3>
                  </a>
                  <p>{p.use}.</p>
                </div>
              );
            })}
          </div>
        )}
        {page === "loading-unloading-solution" && (
          <Cards items={range.filter((p) => p.group === "truck-loading")} />
        )}
        {stories.length > 0 && (
          <div className="catalogGrid">
            {stories.map((story) => (
              <a
                key={story.slug}
                href={"/" + page + "/" + story.slug}
                className="modelTile"
              >
                <img
                  width="840"
                  height="560"
                  src={photo(findProduct(story.product))}
                  alt=""
                  loading="lazy"
                />
                <div>
                  <small>
                    {"sector" in story ? story.sector : "Planning guide"}
                  </small>
                  <h3>
                    {story.title} <ArrowRight />
                  </h3>
                  <p>{"intro" in story ? story.intro : story.problem}</p>
                </div>
              </a>
            ))}
          </div>
        )}
        {articles[page] && (
          <div className="editorial">
            <article>
              {articles[page]?.map(([t, d]) => (
                <section key={t}>
                  <h2>{t}</h2>
                  <p>{d}</p>
                </section>
              ))}
              {page === "career" && (
                <a
                  className="link"
                  href={contact.email + "?subject=Career%20enquiry"}
                >
                  Email your CV <ArrowRight />
                </a>
              )}
            </article>
            <aside>
              <h3>Contact us</h3>
              <Contacts />
            </aside>
          </div>
        )}
      </div>
      <Strip />
    </main>
  );
}
