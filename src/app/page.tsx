import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  HardHat,
  ShieldCheck,
  Layers,
  PhoneCall,
  CheckCircle2,
  Compass,
  Droplets,
  VolumeX,
  FileCheck2,
} from "lucide-react";
import { ProjectShowcase } from "@/components/home/ProjectShowcase";

const ACHIEVEMENTS = [
  {
    value: "25+",
    label: "Years of Excellence",
    detail: "Proven industrial & architectural metal roofing track record across Malaysia",
    icon: Award,
  },
  {
    value: "200+",
    label: "Completed Projects",
    detail: "Housing, warehouses, poultry homes, factories & coastal hotel resorts",
    icon: Building2,
  },
  {
    value: "~80",
    label: "Specialist Installers",
    detail: "Dedicated in-house fabrication & certified site installation teams",
    icon: HardHat,
  },
  {
    value: "1–2 Hr",
    label: "Technical Response",
    detail: "Rapid QS review & multi-channel specification dispatch via Email & WhatsApp",
    icon: ShieldCheck,
  },
];

const CORE_PILLARS = [
  {
    title: "Zero-Leak Concealed Fixing",
    description:
      "Standing seam and Cliplock assemblies engineered without exposed screw penetrations to withstand Malaysian monsoon rainfall.",
    icon: Droplets,
  },
  {
    title: "Multi-Layer Acoustic & Thermal Control",
    description:
      "Integrated rock wool, fibreglass, woven/aluminium foil, perforated liners, and foam closure seals for quieter, cooler interiors.",
    icon: VolumeX,
  },
  {
    title: "End-to-End QS & Shop Drawing Support",
    description:
      "Attach your BQ or architectural drawings in Quote Builder so our technical desk prepares an accurate, specification-ready quote.",
    icon: FileCheck2,
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#0F2447] text-white">
        <div className="absolute inset-0 z-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1920&q=80"
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-center opacity-20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#09172E]/95 via-[#0F2447]/90 to-[#1B3663]/80"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-architectural-grid" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C99B3B]/40 bg-[#C99B3B]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F3D28B]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Roofera Sdn Bhd &middot; Architectural &amp; Industrial Roofing</span>
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
                The New Era of{" "}
                <span className="text-[#C99B3B]">Roofing</span>
              </h1>

              <p className="mt-6 max-w-2xl text-base text-slate-200 sm:text-lg leading-relaxed">
                For over 25 years, Roofera Sdn Bhd has partnered with architects,
                main contractors, and industrial developers to deliver high-span,
                weather-tight metal roofing assemblies built for decades of
                tropical performance.
              </p>

              <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  href="/select"
                  className="btn-shimmer inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#C99B3B] px-7 py-4 text-sm font-bold text-[#09172E] shadow-lg shadow-[#C99B3B]/20 transition-all hover:bg-[#D8AD4F]"
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>Start Quote Builder</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <a
                  href="#projects"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-4 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
                >
                  <span>Explore Project References</span>
                </a>
              </div>
            </div>

            {/* Right Architectural Spec Card — Bright High-Contrast Theme */}
            <div className="lg:col-span-4">
              <div className="relative overflow-hidden rounded-2xl border border-white/80 bg-white/95 backdrop-blur-md p-6 shadow-2xl text-[#0F2447]">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#2563EB] via-[#C99B3B] to-[#0EA5E9]"
                />
                <p className="text-xs font-bold uppercase tracking-wider text-[#A87D28]">
                  Full-System Engineering
                </p>
                <h2 className="mt-1.5 text-lg font-extrabold text-[#0F2447]">
                  6-Layer Assembly Precision
                </h2>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Configure every roofing layer visually in our Quote Builder and
                  submit directly to our Kota Kemuning HQ desk.
                </p>

                <ol className="mt-5 space-y-2 text-xs font-semibold text-[#0F2447]">
                  {[
                    "01. Roofing System (Cliplock / Screwlock / Standing Seam)",
                    "02. Insulation (Rock Wool / Fibreglass / Foils / Foam)",
                    "03. Linear Deck & Acoustic Perforated Liner",
                    "04. Custom Capping, Ridge & Perimeter Flashing",
                    "05. Closure Foam & Weather Sealing",
                    "06. Prima Maju / Zincalume / Colorbond / PPGI",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 rounded-xl bg-sky-50/75 px-3 py-2.5 border border-sky-200/70"
                    >
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[#2563EB]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Heritage & Key Achievements Section (with Architectural Photo Collage) */}
      <section className="relative bg-white py-16 sm:py-24 border-b border-slate-200 bg-architectural-grid-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* 2-Column Editorial Narrative + Architectural Photo Collage */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C99B3B]">
                Heritage &amp; Track Record
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F2447] sm:text-4xl leading-tight">
                Decades of Structural Trust Across Malaysia
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Rooted in the Amalan Tekun engineering legacy since 2001, Roofera
                Sdn Bhd has grown into a trusted specialist partner for housing
                townships, mega-warehouses, closed-house poultry complexes,
                industrial factories, and luxury coastal resorts.
              </p>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Our in-house technical drafting, on-site mobile roll-forming, and
                ~80 certified installers guarantee leak-free execution from shop
                drawing approval right through to final roof handover.
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                {[
                  "CIDB Registered Specialist",
                  "On-Site Mobile Roll-Forming",
                  "Full-System Leak Warranty",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-[#0F2447]"
                  >
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-[#C99B3B]"
                      aria-hidden="true"
                    />
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Architectural Photo Collage */}
            <div className="lg:col-span-6">
              <div className="relative pb-8 sm:pb-10">
                {/* Main Wide Metal Roofing Installation Photo */}
                <div className="relative overflow-hidden rounded-2xl border border-slate-200 shadow-xl aspect-[16/10] bg-[#0F2447]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1400&q=85"
                    alt="Roofera specialist team installing wide-span architectural metal roofing"
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#09172E]/50 via-transparent to-transparent"
                  />
                </div>

                {/* Floating Heritage Badge (Top-Left) */}
                <div className="absolute -top-3.5 left-4 sm:left-6 z-10 inline-flex items-center gap-2 rounded-xl border border-[#C99B3B]/60 bg-[#0F2447] px-4 py-2 text-xs font-bold text-white shadow-lg">
                  <Award className="h-4 w-4 text-[#C99B3B]" aria-hidden="true" />
                  <span>Since 2001 &middot; Amalan Tekun Heritage</span>
                </div>

                {/* Floating Inset Craftsmanship Photo (Bottom-Right — Clean, No Overlay Text) */}
                <div className="absolute bottom-0 right-4 sm:right-6 z-10 w-44 sm:w-56 overflow-hidden rounded-xl border-4 border-white bg-[#09172E] shadow-2xl">
                  <div className="aspect-[16/10] relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=700&q=80"
                      alt="Architectural metal roofing installation detail"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Achievement Cards — Auto Left-to-Right Looping Flash (No Hover Light) */}
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ACHIEVEMENTS.map((stat, idx) => {
              const Icon = stat.icon;
              const delaySec = `${idx * 0.95}s`;
              return (
                <div
                  key={stat.label}
                  style={{ animationDelay: delaySec }}
                  className="achievement-auto-flash rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F2447] text-[#C99B3B]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span
                      style={{ animationDelay: delaySec }}
                      className="achievement-pill-pulse h-1.5 w-8 rounded-full bg-slate-200"
                    />
                  </div>
                  <p className="mt-5 text-3xl font-extrabold tracking-tight text-[#0F2447]">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    {stat.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive 5-Category Spinning Wheel Project Reference Showcase */}
      <ProjectShowcase />

      {/* Engineering Pillars & Conversion Strip */}
      <section className="bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {CORE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#0F2447] border border-blue-100">
                    <Icon className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-[#0F2447]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Bottom B2B Action Banner */}
          <div className="mt-12 rounded-2xl bg-[#0F2447] p-8 sm:p-10 text-white shadow-xl flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F3D28B]">
                Ready to Specify Your Next Roof?
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Build Your Roofing Assembly in 6 Guided Steps
              </h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Select your profile, insulation, liner deck, flashing, foam seal,
                and surface coating in Quote Builder—attach your BQ or CAD
                drawing and receive a technical response within 1–2 hours.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row shrink-0">
              <Link
                href="/select"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C99B3B] px-6 py-3.5 text-sm font-bold text-[#09172E] transition-colors hover:bg-[#D8AD4F]"
              >
                <span>Open Quote Builder</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                <span>Talk to Technical Desk</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
