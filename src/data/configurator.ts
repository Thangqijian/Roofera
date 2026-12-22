export interface ConfigOptionItem {
  value: string;
  label: string;
  badge: string;
  description: string;
  specNote: string;
  imageUrl: string;
  swatch?: string;
}

export const PROJECT_SECTORS = [
  "Housing Project",
  "Warehouse Project",
  "Poultry Home Project",
  "Factory Project",
  "Hotel Resort Project",
] as const;

export type ProjectSectorName = (typeof PROJECT_SECTORS)[number];

export const STEP_META = [
  {
    num: 1,
    key: "step1" as const,
    short: "Roofing",
    title: "Select Roofing System",
    subtitle: "Choose the primary structural metal roofing profile for your span and pitch.",
  },
  {
    num: 2,
    key: "step2" as const,
    short: "Insulation",
    title: "Select Insulation Layer",
    subtitle: "Control tropical solar heat gain, condensation, and rainfall noise.",
  },
  {
    num: 3,
    key: "step3" as const,
    short: "Linear Deck",
    title: "Select Linear / Deck Layer",
    subtitle: "Define the interior soffit liner for acoustic performance and finish.",
  },
  {
    num: 4,
    key: "step4" as const,
    short: "Capping",
    title: "Capping & Flashing Package",
    subtitle: "Precision-folded ridges, parapets, and perimeter waterproofing trims.",
  },
  {
    num: 5,
    key: "step5" as const,
    short: "Foam Seal",
    title: "Select Foam & Weather Seal",
    subtitle: "Seal rib contours against wind-driven rain, dust, and acoustic vibration.",
  },
  {
    num: 6,
    key: "step6" as const,
    short: "Coating",
    title: "Select Surface Coating",
    subtitle: "Pick the metallic alloy or pre-painted architectural coating grade.",
  },
];

// Step 1: 3 exact Roofing System options
export const ROOFING_SYSTEM_OPTIONS: ConfigOptionItem[] = [
  {
    value: "Cliplock",
    label: "Cliplock",
    badge: "Concealed Long-Span",
    description: "Snap-lock concealed fixing with zero exposed screws for mega-spans.",
    specNote: "Min pitch 1° · Ideal for warehouses & factories",
    imageUrl:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Screwlock",
    label: "Screwlock",
    badge: "Ribbed Structural",
    description: "High-strength trapezoidal pierced-fix decking for reliable all-round builds.",
    specNote: "Min pitch 3° · Fast-track industrial & poultry roofs",
    imageUrl:
      "https://images.unsplash.com/photo-1513467535987-fd81bc7d62f8?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Standing Seam System",
    label: "Standing Seam System",
    badge: "Architectural Flagship",
    description: "Mechanically seamed high-rib profile for curved, modern & monsoon-proof designs.",
    specNote: "Min pitch 1.5° · Zero penetration & solar ready",
    imageUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
  },
];

// Step 2: 5 exact Insulation options
export const INSULATION_OPTIONS: ConfigOptionItem[] = [
  {
    value: "Rock Wool",
    label: "Rock Wool",
    badge: "Fire & Acoustic",
    description: "Non-combustible mineral wool for top-tier thermal and rain-noise damping.",
    specNote: "50–100mm · Class A fire-rated mineral core",
    imageUrl:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Fibreglass",
    label: "Fibreglass",
    badge: "Balanced Thermal",
    description: "Lightweight glasswool blanket delivering proven heat reduction at great value.",
    specNote: "50–75mm · High R-value industrial roll",
    imageUrl:
      "https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Woven Foil",
    label: "Woven Foil",
    badge: "Tear-Resistant",
    description: "Heavy-duty reinforced woven radiant barrier engineered for rapid wide-bay tensioning.",
    specNote: "High tensile scrim · Dual reflective surface",
    imageUrl:
      "https://images.unsplash.com/photo-1535813547-99c456a41d4a?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Aluminium Foil",
    label: "Aluminium Foil",
    badge: "Radiant Shield",
    description: "Double-sided pure aluminium laminate reflecting up to 95% of tropical radiant heat.",
    specNote: "Vapour barrier · Condensation control layer",
    imageUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Foam Insulation",
    label: "Foam Insulation",
    badge: "Closed-Cell Thermal",
    description: "Foil-faced PE/PU closed-cell thermal foam providing fibre-free cleanroom comfort.",
    specNote: "10–25mm · Zero-fibre moisture-proof barrier",
    imageUrl:
      "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80",
  },
];

// Step 3: 4 Linear / Deck options
export const LINEAR_DECK_OPTIONS: ConfigOptionItem[] = [
  {
    value: "Acoustic Perforated Liner",
    label: "Acoustic Perforated Liner",
    badge: "Echo Control",
    description: "Perforated metal soffit paired with acoustic tissue for quiet industrial & commercial halls.",
    specNote: "NRC up to 0.85 · Architectural interior finish",
    imageUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Standard Metal Liner Panel",
    label: "Standard Metal Liner Panel",
    badge: "Clean Industrial",
    description: "Pre-painted ribbed interior liner panel encapsulating insulation cleanly overhead.",
    specNote: "Bright interior reflectance · Low maintenance",
    imageUrl:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Spandrel Architectural Soffit",
    label: "Spandrel Architectural Soffit",
    badge: "Premium Ceiling",
    description: "Flush interlocking ceiling strips for resorts, porches, and architectural overhangs.",
    specNote: "Concealed fastener · Custom colour match",
    imageUrl:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "None / Exposed Purlin",
    label: "None / Exposed Purlin",
    badge: "Open Frame",
    description: "Direct roofing install over steel purlins with safety wire mesh supporting insulation.",
    specNote: "Cost-optimised · Standard open warehouse deck",
    imageUrl:
      "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=800&q=80",
  },
];

// Step 4: 4 Capping / Flashing options (incl. Optional / None)
export const CAPPING_OPTIONS: ConfigOptionItem[] = [
  {
    value: "Custom Ridge Cap & Valley Gutter",
    label: "Custom Ridge Cap & Valley Gutter",
    badge: "Recommended",
    description: "Heavy-gauge custom-folded ridge caps and high-capacity valley gutters colour-matched.",
    specNote: "0.48–0.60mm BMT · Monsoon storm-flow capacity",
    imageUrl:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Parapet Capping & Apron Flashing",
    label: "Parapet Capping & Apron Flashing",
    badge: "Perimeter Seal",
    description: "Precision parapet copings, barge boards, and masonry wall flashings against wind rain.",
    specNote: "Custom site-measured fold geometry",
    imageUrl:
      "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Complete Perimeter Flashing Package",
    label: "Complete Perimeter Flashing Package",
    badge: "Full Turnkey",
    description: "All-in-one ridge, fascia, barge, skylight apron, and box gutter fabrication package.",
    specNote: "100% colour-matched · In-house bending",
    imageUrl:
      "https://images.unsplash.com/photo-1590274853856-f22d5ee3d228?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "__NONE__",
    label: "None / Standard Supply Only",
    badge: "Optional",
    description: "Skip custom capping & flashing fabrication (can still be quoted later by our QS desk).",
    specNote: "Optional · Leaves cappingFlashing unset",
    imageUrl:
      "https://images.unsplash.com/photo-1517581177682-a085bb7ffb15?auto=format&fit=crop&w=800&q=80",
  },
];

// Step 5: 4 Foam options
export const FOAM_OPTIONS: ConfigOptionItem[] = [
  {
    value: "PE Closure Foam Strip",
    label: "PE Closure Foam Strip",
    badge: "Weather Seal",
    description: "Closed-cell profile-cut polyethylene filler sealing eaves & ridges against rain and pests.",
    specNote: "UV-stabilised · Water-impermeable closed cell",
    imageUrl:
      "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "PU Acoustic Foam",
    label: "PU Acoustic Foam",
    badge: "Noise Damping",
    description: "Resilient polyurethane acoustic strip reducing thermal bridging and heavy rain drum noise.",
    specNote: "High recovery · Acoustic rib decoupling",
    imageUrl:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "EPDM High-Density Weather Seal",
    label: "EPDM High-Density Weather Seal",
    badge: "Coastal Grade",
    description: "Industrial elastomer sealing gasket built for coastal winds and thermal movement.",
    specNote: "Ozone & salt-mist resistant · Heavy duty",
    imageUrl:
      "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Standard Profile Filler",
    label: "Standard Profile Filler",
    badge: "Essential Fit",
    description: "Precision die-cut foam fillers matched to Cliplock, Screwlock, or Standing Seam ribs.",
    specNote: "Fast site fit · Clean perimeter closure",
    imageUrl:
      "https://images.unsplash.com/photo-1565793298595-6a879b1d9492?auto=format&fit=crop&w=800&q=80",
  },
];

// Step 6: 4 exact Coating options
export const COATING_OPTIONS: ConfigOptionItem[] = [
  {
    value: "Prima Maju",
    label: "Prima Maju",
    badge: "Malaysian Industrial",
    description: "Dependable pre-painted steel coil formulated for local industrial roofs and factories.",
    specNote: "Balanced durability · Consistent colour finish",
    swatch: "#264B73",
    imageUrl:
      "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Zincalume",
    label: "Zincalume",
    badge: "Alloy Anti-Corrosion",
    description: "Aluminium-zinc-magnesium alloy coated steel delivering 4x lifespan over standard GI.",
    specNote: "Bare metallic sheen · High thermal reflectance",
    swatch: "#94A3B8",
    imageUrl:
      "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Colorbond",
    label: "Colorbond",
    badge: "Architectural Flagship",
    description: "Thermatech® solar-reflective premium steel backed by long-term colour & perforation warranty.",
    specNote: "Premium UV & tropical coastal defence",
    swatch: "#0F2447",
    imageUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "PPGI",
    label: "PPGI",
    badge: "Cost-Effective Coil",
    description: "Pre-painted galvanised iron coil offering versatile colour choices for budget-conscious builds.",
    specNote: "Standard zinc substrate · Economical B2B spec",
    swatch: "#475569",
    imageUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
  },
];
