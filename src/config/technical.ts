import type { Product } from "./range";
type Profile = [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];
const profiles: Record<string, Profile> = {
  belt: [
    "A continuous belt supports the full base of the load. This helps when a bag would sag or a short package would rock between rollers.",
    "Carrying belt with a matched return path",
    "Adjustable tracking and tension",
    "Feed packs onto the supported belt",
    "Carry them over the selected route",
    "Match the discharge to the next machine",
    "Packing lines|Machine outfeed|Carton transfer",
    "Manufacturing|FMCG|Distribution",
    "Belt grade and frame finish to suit the process",
  ],
  roller: [
    "A row of independently supported rollers carries the load. The shortest rigid base determines the spacing between shafts, while the heaviest item determines the load on each bearing.",
    "Pitch matched to base length",
    "Serviceable roller and bearing assemblies",
    "Present a stable base to the first rollers",
    "Advance along the roller lane",
    "Align the load with the receiving lane",
    "Dispatch staging|Packing benches|Work cell transfer",
    "Warehousing|Automotive|Logistics",
    "Steel or coated rollers on a rigid frame",
  ],
  truck: [
    "The transfer connects a fixed floor route to the changing position of a vehicle. The smallest opening and deepest loading point define the working envelope, while the retracted footprint determines how much bay space remains available.",
    "Vehicle interface matched to dock level",
    "Adjustable parcel guides",
    "Align the receiving end at the dock",
    "Convey packages across the loading interface",
    "Hand each package to the receiving crew or line",
    "Dock loading|Inbound unloading|Dispatch consolidation",
    "3PL|Retail distribution|Parcel logistics",
    "Fabricated frame with a package contact surface",
  ],
  slat: [
    "A supported carrier takes the weight of the part while the line moves it between positions. The production cycle determines the station spacing and how long each fixture remains available for work.",
    "Carrier support at work positions",
    "Repeatable station spacing",
    "Locate the part on the moving surface",
    "Advance through the planned work sequence",
    "Release the finished unit for inspection",
    "Component fitting|Fixture transport|Final inspection",
    "Automotive|Appliances|Electrical assembly",
    "Steel sections with part specific tooling",
  ],
  overhead: [
    "Trolleys follow an elevated rail while loads hang below them. The layout must account for the swept path of each hanger on bends as well as the lowest point of the suspended part.",
    "Hanger spacing matched to swing clearance",
    "Route supports located to suit the building",
    "Locate the part on a carrier",
    "Move along the rail through the process areas",
    "Release the carrier at the unloading point",
    "Process routing|Overhead buffering|Hanging part transfer",
    "Automotive|Fabrication|Manufacturing",
    "Steel rail with compatible trolleys",
  ],
  vertical: [
    "The load changes level within a defined floor opening. Landing direction, lift height and the gaps between arriving items determine the transfer pattern and space required at either end.",
    "Feed and exit elevations to suit the building",
    "Transfer points aligned with each landing",
    "Receive the load at the entry level",
    "Carry it through the change in elevation",
    "Transfer it to the receiving floor",
    "Floor transfer|Mezzanine supply|Vertical buffering",
    "Warehousing|Packaging|Distribution",
    "Supported steel structure and guided carriers",
  ],
  spiral: [
    "The route winds around a central support. The inside radius, clear height between turns and the longest item together determine whether the load clears the next turn.",
    "Helical path arranged within the available footprint",
    "Entry and exit orientation by layout",
    "Space the incoming products",
    "Follow the curved route between levels",
    "Merge into a straight exit section",
    "Mezzanine handling|Compact elevation changes|Process buffering",
    "Logistics|Food processing|FMCG",
    "Formed steel supports with curved guides",
  ],
  screw: [
    "A rotating screw displaces bulk material inside a housing. Bulk density and flow behaviour influence fill, torque and discharge rate, so selection starts with a representative material sample.",
    "Flight profile selected for the material",
    "Inlet and outlet sized for bulk flow",
    "Meter material into the inlet",
    "Advance material along the screw flights",
    "Discharge into a bin or process hopper",
    "Bulk transfer|Hopper feeding|Ingredient dosing",
    "Process plants|Food ingredients|Bulk materials",
    "Screw and housing materials selected for wear",
  ],
  scrap: [
    "The collecting section fits beneath the machine outlet. The size and shape of the offcuts, the amount of liquid present and the height of the collection bin guide the discharge design.",
    "Intake matched to the machine opening",
    "Accessible collection and discharge areas",
    "Collect waste at its source",
    "Move waste away from the process",
    "Drop it into the receiving container",
    "Machining waste|Offcut removal|Bin filling",
    "Machining|Automotive|Metalworking",
    "Wear resistant steel contact parts",
  ],
  sorting: [
    "A routing decision must arrive before the parcel reaches the transfer point. Package spacing and the time that a destination lane stays occupied govern the achievable sort rate.",
    "Parcel tracking through the decision point",
    "Divert timing matched to the package gap",
    "Identify and space the incoming packages",
    "Apply the destination or measurement rule",
    "Release the parcel to the receiving line",
    "Dispatch sortation|Order fulfilment|Parcel identification",
    "E-commerce|Parcel logistics|Warehousing",
    "Steel support structure with parcel guides",
  ],
  support: [
    "The equipment is sized around the item it supports and its interface with the surrounding work area. A dimensioned sketch helps establish working height, reach and access before fabrication.",
    "Interface dimensions checked against site layout",
    "Contact finish selected for the handled part",
    "Match the support to the load",
    "Position it at the working height",
    "Return the unit to the next handling stage",
    "Line supply|Work cell preparation|Material staging",
    "Engineering|Manufacturing|Assembly",
    "Fabricated steel with application specific finish",
  ],
  component: [
    "The replacement must match the existing mechanical interface. A sample or drawing establishes the working width, mounting arrangement and contact material needed to maintain the transfer.",
    "Fit checked against original dimensions",
    "Wear surfaces selected for duty cycle",
    "Match the replacement to the installed system",
    "Check the contact surface and alignment",
    "Verify the handoff with sample loads",
    "Line refurbishment|Spare part supply|Machine integration",
    "Manufacturing|Packaging|Warehousing",
    "Specified against an existing sample",
  ],
};
function family(p: Product) {
  const n = p.name;
  if (/^(Wire Mesh Belt|Rubber Conveyor Belt|Conveyor Roller)$/.test(n))
    return "component";
  if (/Scissor|Pallet Truck|Trolley|Workstation|Work Bench/.test(n))
    return "support";
  if (/Sorter|Sorting|Scanning/.test(n)) return "sorting";
  if (/Screw/.test(n)) return "screw";
  if (/Spiral/.test(n)) return "spiral";
  if (/Vertical/.test(n)) return "vertical";
  if (/Overhead|Powder Coating/.test(n)) return "overhead";
  if (/Scrap|Chip|Hinge Conveyor/.test(n)) return "scrap";
  if (p.group === "truck-loading") return "truck";
  if (p.group === "roller-conveyors" || /Ball Type/.test(n)) return "roller";
  if (
    p.group === "slat-assembly" ||
    /Inverted|Pallet|Chain|Tow Line|Assembly/.test(n)
  )
    return "slat";
  return "belt";
}
export function engineering(p: Product) {
  const f = family(p),
    [explain, one, two, a, b, c, apps, sectors, material] = profiles[f];
  const passive =
    /Gravity|Manual|Free Roller|Skate Wheel|Idler Roller|Hand Pallet|Trolley|Workstation|Work Bench|Roller Tables/.test(
      p.name,
    ) || f === "component";
  const elevated = ["spiral", "vertical", "overhead"].includes(f);
  const special = f === "support" || f === "component";
  const focus = p.detail.charAt(0).toUpperCase() + p.detail.slice(1);
  const industries = /Pharma/.test(p.name)
    ? "Pharma|Secondary packaging|Distribution"
    : /Food|Bottle|Freezer/.test(p.name)
      ? "Food production|Beverages|Packaging"
      : /Bike|Wheel|Scooter|Battery|EV |Rickshaw/.test(p.name)
        ? "Automotive|Electric mobility|Component manufacturing"
        : sectors;
  const checks =
    f === "truck"
      ? "dock height, the shallowest door opening and the furthest loading point"
      : elevated
        ? "floor elevations, overhead clearance and the largest load envelope"
        : f === "screw"
          ? "bulk density, moisture and required mass flow"
          : f === "scrap"
            ? "scrap shape, machine outlet height and collection bin position"
            : f === "roller"
              ? "shortest rigid base, longest item and bearing load"
              : f === "slat"
                ? "fixture footprint, work content and station cycle time"
                : special
                  ? "mounting dimensions, working height and load distribution"
                  : "smallest and largest items, base material and transfer height";
  return {
    explain,
    features: [
      focus,
      one,
      two,
      "Working width selected for the load envelope",
      passive
        ? "Operation without a dedicated electric drive"
        : "Drive selection based on peak duty",
      special
        ? "Dimensional checks against a reference sample"
        : "Entry and exit geometry matched to adjacent equipment",
    ],
    specs: [
      [
        "Width",
        f === "overhead"
          ? "Hanger span plus lateral clearance"
          : f === "screw"
            ? "Flight diameter sized for throughput"
            : "Usable width based on load and side clearance",
      ],
      [
        "Length",
        elevated
          ? "Route length and elevation change to layout"
          : f === "truck"
            ? "Working reach and parked length by bay survey"
            : special
              ? "Matched to mounting or work area dimensions"
              : "Measured between feed and discharge points",
      ],
      [
        "Capacity",
        f === "screw"
          ? "Mass flow in kg/h at stated density"
          : special
            ? "Rated load based on the support arrangement"
            : "Peak unit weight and simultaneous live load",
      ],
      [
        "Speed",
        passive
          ? "Set by handling or the host line"
          : f === "slat"
            ? "Index interval to station cycle time"
            : "Calculated from target output and load spacing",
      ],
      [
        "Material",
        /Stainless/.test(p.name)
          ? "Stainless steel, grade by environment"
          : /Aluminium/.test(p.name)
            ? "Extruded aluminium profiles"
            : material,
      ],
      [
        "Motor",
        passive
          ? "No independent drive"
          : "Drive type and torque selected after load review",
      ],
      [
        "Power",
        passive
          ? "No separate electrical supply for movement"
          : "Motor rating and supply confirmed in the quotation",
      ],
    ],
    apps: apps.split("|"),
    industries: industries.split("|"),
    steps: [a, b, c],
    faq: [
      [
        "What should I send for a quotation?",
        "For the " +
          p.name +
          ", share the " +
          checks +
          ". Include a dimensioned layout and a sample photo if available.",
      ],
      [
        "Can this fit an existing line?",
        "We check the available space and handoff dimensions first. A key item for this design is the " +
          p.detail +
          ".",
      ],
      [
        "How is capacity determined?",
        f === "screw"
          ? "We use a material sample and the required mass per hour to check filling and flow."
          : "We compare the maximum item weight with the total load present at the busiest point. A single unit weight alone is insufficient.",
      ],
      [
        "How do we confirm the design?",
        "Review the proposed drawing, material selection and performance criteria with the project team. Agree on a trial using representative loads before accepting the configuration.",
      ],
    ],
  };
}
