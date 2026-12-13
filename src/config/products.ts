import {
  Package,
  MoveHorizontal,
  CircleDot,
  Cog,
  Link2,
  Grid2X2,
  Truck,
  Factory,
} from "lucide-react";
export const products = [
  {
    name: "Belt Conveyor",
    category: "Belt",
    icon: Package,
    use: "Move cartons and loose parts between stations.",
    detail:
      "A continuous belt supports items with uneven bases. Choose the belt surface, working height and speed to suit your packing or inspection line.",
  },
  {
    name: "Telescopic Belt Conveyor",
    category: "Telescopic",
    icon: MoveHorizontal,
    use: "Reach deep inside trailers from the dock.",
    detail:
      "Nested sections extend as loading progresses, bringing the transfer point closer to the operator. Share the dock height, vehicle length and parcel weights to size the system.",
  },
  {
    name: "Gravity Roller Conveyor",
    category: "Roller",
    icon: CircleDot,
    use: "Stage flat-bottomed loads without a motor.",
    detail:
      "Free-spinning rollers let cartons move by hand or on a gentle slope. Roller spacing and diameter are selected for the smallest carton and the heaviest load.",
  },
  {
    name: "Power Roller Conveyor",
    category: "Roller",
    icon: Cog,
    use: "Control carton spacing and accumulation.",
    detail:
      "Driven rollers move flat-bottomed totes or pallets in controlled zones. Sensors can release one load at a time into scanning, sorting or packing stations.",
  },
  {
    name: "Slat Chain Conveyor",
    category: "Other",
    icon: Link2,
    use: "Carry rigid components on steel slats.",
    detail:
      "Chain-driven slats give parts a firm base during transfer. Fixtures can locate components for repeatable work at assembly stations.",
  },
  {
    name: "Modular Belt Conveyor",
    category: "Belt",
    icon: Grid2X2,
    use: "Route packaged goods through bends.",
    detail:
      "Interlocking plastic modules support straight and curved runs. Individual sections can be replaced during maintenance without replacing the entire belt.",
  },
  {
    name: "Truck Loading Conveyor",
    category: "Truck Loading",
    icon: Truck,
    use: "Bridge changing vehicle floor heights.",
    detail:
      "An adjustable incline carries parcels between floor level and the vehicle. A mobile base can serve different bays and a reversible drive supports unloading.",
  },
  {
    name: "Assembly Line Conveyor",
    category: "Assembly Line",
    icon: Factory,
    use: "Set the pace for workstation transfers.",
    detail:
      "Coordinate product movement with work at each station. Specify the cycle time, number of operators, lighting and tool storage for a line built around your process.",
  },
];
export const productImage = (index: number) =>
  "/product-" + (index + 1) + ".webp";
export const productPath = (name: string) =>
  "/products/" + name.toLowerCase().replaceAll(" ", "-");
