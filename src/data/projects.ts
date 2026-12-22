export type ProjectIconKey =
  | "housing"
  | "warehouse"
  | "poultry"
  | "factory"
  | "resort";

export interface ProjectReferenceItem {
  id: string;
  indexLabel: string;
  name: string;
  shortLabel: string;
  frontSummary: string;
  fullDescription: string;
  referenceProject: string;
  location: string;
  recommendedSystem: string;
  recommendedCoating: string;
  keyHighlights: string[];
  imageUrl: string;
  iconKey: ProjectIconKey;
}

export const PROJECT_REFERENCES: ProjectReferenceItem[] = [
  {
    id: "housing",
    indexLabel: "01",
    name: "Housing Project",
    shortLabel: "Housing",
    frontSummary:
      "Sleek concealed-seam residential roofs engineered for tropical monsoon quietness and modern curb appeal.",
    fullDescription:
      "Tailored for landed townships, architectural bungalows, and multi-unit developments across Selangor and Kuala Lumpur—combining clean Colorbond profiles with thermal foil and acoustic blankets for cooler, whisper-quiet living spaces.",
    referenceProject: "Eco Grandeur & Kota Kemuning Contemporary Residences",
    location: "Shah Alam & Klang Valley",
    recommendedSystem: "Standing Seam System",
    recommendedCoating: "Colorbond",
    keyHighlights: [
      "Zero exposed fasteners for leak-proof monsoon defence",
      "Rain-noise damping rock wool & fibreglass assemblies",
      "Custom colour-matched fascia, ridge & rain gutter detailing",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=85",
    iconKey: "housing",
  },
  {
    id: "warehouse",
    indexLabel: "02",
    name: "Warehouse Project",
    shortLabel: "Warehouse",
    frontSummary:
      "Ultra-long-span leak-free Cliplock roofs built for rapid logistics handover and high-value cargo protection.",
    fullDescription:
      "Engineered for regional distribution hubs and cold-chain logistics warehouses requiring continuous single-length roll-formed sheets, high storm-water drainage capacity, and zero-penetration structural integrity.",
    referenceProject: "Bukit Raja & Port Klang Regional Distribution Hub",
    location: "Bukit Raja, Klang",
    recommendedSystem: "Cliplock",
    recommendedCoating: "Colorbond",
    keyHighlights: [
      "Continuous long-span profiles up to 70m without end-laps",
      "High wind-uplift concealed clip-lock fixing",
      "Rapid deployment by ~80 specialist installers",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1920&q=85",
    iconKey: "warehouse",
  },
  {
    id: "poultry",
    indexLabel: "03",
    name: "Poultry Home Project",
    shortLabel: "Poultry Home",
    frontSummary:
      "High-reflectance, corrosion-resistant roofing assemblies designed to stabilise closed-house livestock microclimates.",
    fullDescription:
      "Specialised agricultural metal roofing built for modern closed-house broiler and breeder complexes—pairing ammonia-resistant Zincalume or Prima Maju sheets with double-layer thermal insulation to cut interior heat stress and energy bills.",
    referenceProject: "Closed-House Modern Poultry Complex",
    location: "Perak, Melaka & Johor",
    recommendedSystem: "Screwlock",
    recommendedCoating: "Zincalume",
    keyHighlights: [
      "Superior thermal barrier reducing ventilation cooling load",
      "Enhanced resistance against humid agricultural atmospheres",
      "Fast-track modular spans for multi-house farm rollouts",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=85",
    iconKey: "poultry",
  },
  {
    id: "factory",
    indexLabel: "04",
    name: "Factory Project",
    shortLabel: "Factory",
    frontSummary:
      "Heavy-duty thermal and acoustic industrial roof decks built for 24/7 manufacturing floors and solar readiness.",
    fullDescription:
      "Multi-layer composite roofing systems engineered for semiconductor, precision machining, and heavy manufacturing plants—combining structural standing seam or Cliplock sheets with rock wool cores and perforated acoustic liners.",
    referenceProject: "Precision Industrial Plant & Production Hall",
    location: "Shah Alam & Bandar Enstek",
    recommendedSystem: "Cliplock",
    recommendedCoating: "Prima Maju",
    keyHighlights: [
      "Solar-PV clamp ready without penetrating roof sheets",
      "Up to 8°C radiant heat reduction across factory bays",
      "Industrial-grade corrosion & chemical mist protection",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=1920&q=85",
    iconKey: "factory",
  },
  {
    id: "resort",
    indexLabel: "05",
    name: "Hotel Resort Project",
    shortLabel: "Hotel Resort",
    frontSummary:
      "Marine-grade architectural standing seam silhouettes crafted for serene coastal villas and highland resorts.",
    fullDescription:
      "Bespoke curved and tapered architectural metal roofs tailored for luxury hospitality destinations—delivering severe marine-zone anti-corrosion coatings, tranquil acoustic rain suppression, and distinctive tropical rooflines.",
    referenceProject: "Coastal Sanctuary Pavilions & Highland Eco-Resort",
    location: "Langkawi, Desaru & Genting",
    recommendedSystem: "Standing Seam System",
    recommendedCoating: "Colorbond",
    keyHighlights: [
      "Coastal salt-mist resistance & long-term colour stability",
      "Whisper-quiet multi-layer acoustic rain damping",
      "Bespoke curved, tapered & cantilevered soffit detailing",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1920&q=85",
    iconKey: "resort",
  },
];
