export interface ConfigOptionItem {
  value: string;
  label: string;
  badge: string;
  description: string;
  specNote: string;
  imageUrl: string;
  swatch?: string;
  isRecommendation?: boolean;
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
    short: "Roofing System",
    title: "Choose Your Roofing System",
    subtitle:
      "Pick the main metal roof panel style that suits your building roof slope and span.",
  },
  {
    num: 2,
    key: "step2" as const,
    short: "Insulation",
    title: "Choose Heat & Rain-Noise Insulation",
    subtitle:
      "Keep your building cooler in Malaysian heat and quieter during heavy rain.",
  },
  {
    num: 3,
    key: "step3" as const,
    short: "Linear / Deck",
    title: "Choose Interior Ceiling Liner",
    subtitle:
      "Pick how the underside of your roof looks and absorbs indoor echo.",
  },
  {
    num: 4,
    key: "step4" as const,
    short: "Capping / Flashing",
    title: "Choose Roof Edge & Ridge Protection",
    subtitle:
      "Custom metal trims that seal roof edges, wall joints, and valleys against rain leaks.",
  },
  {
    num: 5,
    key: "step5" as const,
    short: "Foam",
    title: "Choose Gap & Weather Sealing Foam",
    subtitle:
      "Closes tiny gaps along roof edges to block wind-driven rain, dust, and birds.",
  },
  {
    num: 6,
    key: "step6" as const,
    short: "Coating",
    title: "Choose Metal Surface Coating",
    subtitle:
      "Select the protective finish and colour grade applied to your roofing steel.",
  },
];

const RECOMMEND_IMAGE =
  "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80";

// Step 1: 3 exact Roofing System options
export const ROOFING_SYSTEM_OPTIONS: ConfigOptionItem[] = [
  {
    value: "Cliplock",
    label: "Cliplock",
    badge: "No Exposed Screws",
    description:
      "Hidden snap-lock panels with zero screw holes on top—built to prevent leaks on wide, low-slope roofs.",
    specNote: "Best for: Large warehouses, factories & low-pitch roofs",
    imageUrl:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Screwlock",
    label: "Screwlock",
    badge: "Practical & Strong",
    description:
      "Classic ribbed metal roof sheets fastened securely for strong all-round performance and faster installation.",
    specNote: "Best for: Budget-friendly factories, workshops & poultry farms",
    imageUrl:
      "https://images.unsplash.com/photo-1513467535987-fd81bc7d62f8?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Standing Seam System",
    label: "Standing Seam System",
    badge: "Premium Architectural",
    description:
      "Sleek, seamless locked ribs with superior monsoon waterproofing—can even curve for modern building designs.",
    specNote: "Best for: Luxury homes, hotels, malls & solar-ready roofs",
    imageUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
  },
];

// Step 2: 5 exact Insulation options + Guided Advice
export const INSULATION_OPTIONS: ConfigOptionItem[] = [
  {
    value: "Rock Wool",
    label: "Rock Wool",
    badge: "Top Fire & Sound Protection",
    description:
      "Dense mineral wool blanket that blocks heat, softens heavy rain noise, and will not catch fire.",
    specNote: "Best for: Factories, hotels & strict fire-safety buildings",
    imageUrl:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Fibreglass",
    label: "Fibreglass",
    badge: "Balanced Heat Control",
    description:
      "Lightweight thermal wool roll that reduces indoor heat effectively at an economical project cost.",
    specNote: "Best for: Warehouses, commercial halls & general industrial",
    imageUrl:
      "https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Woven Foil",
    label: "Woven Foil",
    badge: "Extra Tear-Resistant",
    description:
      "Tough reinforced reflective sheet designed to stay strong during fast installation across wide roof bays.",
    specNote: "Best for: Wide-span warehouses & windy open-frame roofs",
    imageUrl:
      "https://images.unsplash.com/photo-1535813547-99c456a41d4a?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Aluminium Foil",
    label: "Aluminium Foil",
    badge: "Heat Reflector",
    description:
      "Double-sided shiny foil barrier that reflects tropical sunlight away and helps prevent roof condensation.",
    specNote: "Best for: Housing, car porches & cost-effective heat reflection",
    imageUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Foam Insulation",
    label: "Foam Insulation",
    badge: "Clean & Moisture-Proof",
    description:
      "Fibre-free foil-faced foam sheet that resists moisture and keeps indoor air clean without loose fibres.",
    specNote: "Best for: Poultry homes, food plants & cleanrooms",
    imageUrl:
      "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Need Roofera Recommendation",
    label: "Not Sure — Let Roofera Recommend",
    badge: "Free Specialist Advice",
    description:
      "Unsure which insulation fits your budget or building type? Our team will suggest the best option for you.",
    specNote: "Best for: Owners & teams who want expert guidance",
    imageUrl: RECOMMEND_IMAGE,
    isRecommendation: true,
  },
];

// Step 3: Linear / Deck options + Guided Advice
export const LINEAR_DECK_OPTIONS: ConfigOptionItem[] = [
  {
    value: "Acoustic Perforated Liner",
    label: "Acoustic Perforated Liner",
    badge: "Reduces Indoor Echo",
    description:
      "Metal ceiling panel with tiny acoustic holes that absorb echo and machinery noise inside big halls.",
    specNote: "Best for: Factories, sports halls & commercial lobbies",
    imageUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Standard Metal Liner Panel",
    label: "Standard Metal Liner Panel",
    badge: "Neat & Bright Ceiling",
    description:
      "Smooth painted metal ceiling sheets that neatly hide insulation and keep interiors bright and clean.",
    specNote: "Best for: Clean warehouses, retail spaces & production floors",
    imageUrl:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Spandrel Architectural Soffit",
    label: "Spandrel Architectural Soffit",
    badge: "Modern Flush Finish",
    description:
      "Seamless flush ceiling strips with hidden fasteners for a sleek, hotel-grade exterior soffit look.",
    specNote: "Best for: Luxury homes, hotel porches & grand entrances",
    imageUrl:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "None / Exposed Purlin",
    label: "No Ceiling Liner (Open Frame)",
    badge: "Cost-Saving",
    description:
      "Install the roof directly over steel beams with wire mesh holding up the insulation—no extra metal ceiling.",
    specNote: "Best for: Standard warehouses & budget-focused projects",
    imageUrl:
      "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Need Roofera Recommendation",
    label: "Not Sure — Let Roofera Recommend",
    badge: "Free Specialist Advice",
    description:
      "Not sure whether you need an interior liner or open roof frame? Our technical desk will advise you.",
    specNote: "Best for: Owners who want a balanced cost & finish recommendation",
    imageUrl: RECOMMEND_IMAGE,
    isRecommendation: true,
  },
];

// Step 4: Capping / Flashing options + Guided Advice
export const CAPPING_OPTIONS: ConfigOptionItem[] = [
  {
    value: "Custom Ridge Cap & Valley Gutter",
    label: "Ridge Cap & Valley Gutter",
    badge: "Most Popular",
    description:
      "Custom-folded top ridge covers and wide rain gutters colour-matched to your roof to handle heavy storms.",
    specNote: "Best for: Standard pitched roofs & housing developments",
    imageUrl:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Parapet Capping & Apron Flashing",
    label: "Parapet Wall & Edge Flashing",
    badge: "Wall Joint Seal",
    description:
      "Protective metal covers along roof walls and edges to stop sideways monsoon rain from seeping in.",
    specNote: "Best for: Factories, shoplots & flat-parapet warehouses",
    imageUrl:
      "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Complete Perimeter Flashing Package",
    label: "Full Roof Trim & Gutter Package",
    badge: "Complete All-In",
    description:
      "Everything folded in-house—ridge caps, side trims, wall flashings, skylight edges, and heavy-duty gutters.",
    specNote: "Best for: Turnkey projects wanting 100% colour-matched trims",
    imageUrl:
      "https://images.unsplash.com/photo-1590274853856-f22d5ee3d228?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "__NONE__",
    label: "Skip Capping / Roof Sheets Only",
    badge: "Optional",
    description:
      "Skip custom trims for now if your contractor is supplying them separately or you only need roof sheets.",
    specNote: "Best for: Material-only or replacement roof orders",
    imageUrl:
      "https://images.unsplash.com/photo-1517581177682-a085bb7ffb15?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Need Roofera Recommendation",
    label: "Not Sure — Let Roofera Recommend",
    badge: "Free Specialist Advice",
    description:
      "We will review your roof layout or drawing and include the exact flashings needed to keep it leak-free.",
    specNote: "Best for: Projects awaiting site measurement or drawing review",
    imageUrl: RECOMMEND_IMAGE,
    isRecommendation: true,
  },
];

// Step 5: Foam options + Guided Advice
export const FOAM_OPTIONS: ConfigOptionItem[] = [
  {
    value: "PE Closure Foam Strip",
    label: "Weatherproof Closure Foam Strip",
    badge: "Blocks Rain & Pests",
    description:
      "Shaped waterproof foam strips placed along roof edges to block wind-blown rain, dust, insects, and birds.",
    specNote: "Best for: Warehouses, factories & poultry farms",
    imageUrl:
      "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "PU Acoustic Foam",
    label: "Rain-Noise Cushion Foam",
    badge: "Quieter Indoors",
    description:
      "Soft high-density foam strips that cushion metal sheets and cut down loud drumming during tropical storms.",
    specNote: "Best for: Houses, resorts & quiet office spaces",
    imageUrl:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "EPDM High-Density Weather Seal",
    label: "Heavy-Duty Coastal Seal",
    badge: "Seaside & Extreme Weather",
    description:
      "Tough rubberized weather gasket built to resist salty sea air, strong gusts, and harsh tropical sun.",
    specNote: "Best for: Coastal hotels, resorts & high-exposure roofs",
    imageUrl:
      "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Standard Profile Filler",
    label: "Standard Edge Filler Foam",
    badge: "Essential Fit",
    description:
      "Pre-cut foam fillers shaped to match Cliplock, Screwlock, or Standing Seam ribs for tidy edge sealing.",
    specNote: "Best for: Everyday residential & commercial metal roofs",
    imageUrl:
      "https://images.unsplash.com/photo-1565793298595-6a879b1d9492?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Need Roofera Recommendation",
    label: "Not Sure — Let Roofera Recommend",
    badge: "Free Specialist Advice",
    description:
      "Leave the foam seal matching to our engineers—we will pair the right strip with your chosen roof profile.",
    specNote: "Best for: Quick quoting without worrying about technical details",
    imageUrl: RECOMMEND_IMAGE,
    isRecommendation: true,
  },
];

// Step 6: 4 exact Coating options + Guided Advice
export const COATING_OPTIONS: ConfigOptionItem[] = [
  {
    value: "Prima Maju",
    label: "Prima Maju",
    badge: "Trusted Local Choice",
    description:
      "Reliable pre-painted Malaysian steel finish with solid colour durability for commercial and industrial builds.",
    specNote: "Best for: Local factories, workshops & value commercial roofs",
    swatch: "#264B73",
    imageUrl:
      "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Zincalume",
    label: "Zincalume",
    badge: "Long-Life Metallic",
    description:
      "Unpainted silver aluminium-zinc steel that lasts up to 4x longer against rust and reflects harsh sunlight.",
    specNote: "Best for: Warehouses, poultry homes & industrial plants",
    swatch: "#94A3B8",
    imageUrl:
      "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Colorbond",
    label: "Colorbond",
    badge: "Premium Flagship",
    description:
      "Top-tier heat-reflective coloured steel with long-term rust and fade warranty for Malaysia's tropical climate.",
    specNote: "Best for: Luxury homes, hotel resorts & flagship developments",
    swatch: "#0F2447",
    imageUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "PPGI",
    label: "PPGI",
    badge: "Budget Coloured Steel",
    description:
      "Pre-painted galvanised iron available in wide colour choices for economical, sheltered roof projects.",
    specNote: "Best for: Cost-conscious builds & standard shaded structures",
    swatch: "#475569",
    imageUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
  },
  {
    value: "Need Roofera Recommendation",
    label: "Not Sure — Let Roofera Recommend",
    badge: "Free Specialist Advice",
    description:
      "Tell us your site location and budget—we will recommend the best coating grade for rust and heat protection.",
    specNote: "Best for: Comparing warranty vs. budget with our sales desk",
    imageUrl: RECOMMEND_IMAGE,
    isRecommendation: true,
  },
];
