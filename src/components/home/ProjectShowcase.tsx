"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Warehouse,
  Bird,
  Factory,
  Palmtree,
  CheckCircle2,
  MapPin,
  RotateCw,
  RotateCcw,
} from "lucide-react";
import {
  PROJECT_REFERENCES,
  type ProjectIconKey,
} from "@/data/projects";
import { SmartImage } from "@/components/ui/SmartImage";

const ICON_MAP: Record<ProjectIconKey, typeof Home> = {
  housing: Home,
  warehouse: Warehouse,
  poultry: Bird,
  factory: Factory,
  resort: Palmtree,
};

const NODE_COUNT = PROJECT_REFERENCES.length;
const STEP_DEG = 360 / NODE_COUNT; // 72 deg

export function ProjectShowcase() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [wheelRotation, setWheelRotation] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  const active = PROJECT_REFERENCES[activeIndex];
  const ActiveIcon = ICON_MAP[active.iconKey];

  // Preload all 5 high-res sector backgrounds on mount so spinning the wheel swaps instantly
  useEffect(() => {
    PROJECT_REFERENCES.forEach((project) => {
      const preload = new window.Image();
      preload.src = project.imageUrl;
    });
  }, []);

  const spinToIndex = (targetIndex: number) => {
    const normalized = ((targetIndex % NODE_COUNT) + NODE_COUNT) % NODE_COUNT;
    const desiredMod = (((-normalized * STEP_DEG) % 360) + 360) % 360;
    const currentMod = ((wheelRotation % 360) + 360) % 360;
    let delta = desiredMod - currentMod;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;

    setWheelRotation((prev) => prev + delta);
    setActiveIndex(normalized);
    setIsFlipped(false);
  };

  return (
    <section
      id="projects"
      aria-label="Project Reference Showcase"
      className="relative overflow-hidden bg-[#0F2447] text-white"
    >
      {/* Dynamic Full-Bleed Vivid Background Crossfade */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <SmartImage
              src={active.imageUrl}
              alt={`${active.name} architectural roofing reference`}
              tone="dark"
              containerClassName="relative h-full w-full"
              className="h-full w-full object-cover object-center brightness-105 contrast-[1.03]"
            />
          </motion.div>
        </AnimatePresence>

        {/* Minimal Transparent Scrim so Background Photo Stays Highly Visible */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#09172E]/35 via-[#09172E]/10 to-[#09172E]/45"
        />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        {/* Clean Section Header (No Spin Wheel 01/05 badge) */}
        <div className="mb-10">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#09172E]/60 backdrop-blur-sm border border-[#C99B3B]/50 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#F3D28B]">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#C99B3B]"
              aria-hidden="true"
            />
            Project Reference Portfolio
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)]">
            Engineered Across 5 Core Sectors
          </h2>
        </div>

        {/* Main Split Layout: Clean Spinning Circle Wheel + Right 3D Flip Card */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* LEFT: Clean Spinning Circle Wheel UI (No arrows, no 01/05, no bottom buttons) */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="relative flex items-center justify-center w-[300px] h-[300px] sm:w-[370px] sm:h-[370px] select-none">
              {/* Outer Architectural Dial Ring */}
              <div
                aria-hidden="true"
                className="absolute inset-[16px] sm:inset-[20px] rounded-full border-2 border-white/40 bg-[#09172E]/25 backdrop-blur-[3px] shadow-[0_0_40px_rgba(9,23,46,0.35)]"
              />
              {/* Inner Dashed Orbit Ring */}
              <div
                aria-hidden="true"
                className="absolute inset-[50px] sm:inset-[62px] rounded-full border border-dashed border-[#C99B3B]/60"
              />

              {/* 3-o'clock Golden Pointer Beacon */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-[-6px] sm:right-[-10px] top-1/2 -translate-y-1/2 z-20 flex items-center"
              >
                <span className="h-0 w-0 border-y-[9px] border-y-transparent border-r-[14px] border-r-[#C99B3B] drop-shadow-[0_0_8px_rgba(201,155,59,0.9)]" />
              </div>

              {/* Rotating Ring Carrying the 5 Nodes at 72° Intervals */}
              <motion.div
                role="tablist"
                aria-label="Project reference sectors wheel"
                animate={{ rotate: wheelRotation }}
                transition={{ type: "spring", stiffness: 115, damping: 18 }}
                className="absolute inset-0 z-10"
              >
                {PROJECT_REFERENCES.map((category, idx) => {
                  const isSelected = idx === activeIndex;
                  const Icon = ICON_MAP[category.iconKey];
                  const rad = (idx * STEP_DEG * Math.PI) / 180;
                  const leftPct = 50 + 42 * Math.cos(rad);
                  const topPct = 50 + 42 * Math.sin(rad);

                  return (
                    <div
                      key={category.id}
                      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                        isSelected ? "z-30" : "z-10"
                      }`}
                    >
                      <motion.button
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        aria-label={`Select ${category.name}`}
                        animate={{
                          rotate: -wheelRotation,
                          scale: isSelected ? 1.16 : 1,
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 120,
                          damping: 18,
                        }}
                        onClick={() => spinToIndex(idx)}
                        className={`group relative flex flex-col items-center justify-center rounded-full border-2 transition-colors duration-200 cursor-pointer ${
                          isSelected
                            ? "h-[78px] w-[78px] sm:h-[94px] sm:w-[94px] border-white bg-[#C99B3B] text-[#09172E] shadow-[0_0_32px_rgba(201,155,59,0.8)]"
                            : "h-[56px] w-[56px] sm:h-[68px] sm:w-[68px] border-white/45 bg-[#0F2447]/80 text-white hover:border-[#C99B3B] hover:bg-[#1B3663]"
                        }`}
                      >
                        <Icon
                          className={`shrink-0 ${
                            isSelected
                              ? "h-6 w-6 sm:h-7 sm:w-7"
                              : "h-4 w-4 sm:h-5 sm:w-5 text-[#F3D28B]"
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`mt-1 max-w-[66px] sm:max-w-[82px] truncate font-extrabold leading-tight ${
                            isSelected
                              ? "text-[10px] sm:text-[11px] text-[#09172E]"
                              : "text-[9px] sm:text-[10px] text-slate-100"
                          }`}
                        >
                          {category.shortLabel}
                        </span>
                      </motion.button>
                    </div>
                  );
                })}
              </motion.div>

              {/* Clean Minimal Stationary Center Hub */}
              <div className="relative z-20 flex h-[112px] w-[112px] sm:h-[136px] sm:w-[136px] flex-col items-center justify-center rounded-full border border-white/35 bg-[#09172E]/70 backdrop-blur-md text-center px-3 shadow-xl pointer-events-none">
                <ActiveIcon
                  className="h-5 w-5 sm:h-6 sm:w-6 text-[#C99B3B]"
                  aria-hidden="true"
                />
                <span className="mt-1.5 text-xs sm:text-sm font-extrabold text-white leading-tight line-clamp-2">
                  {active.shortLabel}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Minimal Front Card + 3D Flip on "Discover More" */}
          <div className="lg:col-span-7 perspective-1200">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28 }}
              >
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{
                    duration: 0.65,
                    type: "spring",
                    stiffness: 125,
                    damping: 20,
                  }}
                  className="preserve-3d relative grid grid-cols-1 grid-rows-1"
                >
                  {/* FRONT FACE — Clean & Minimal */}
                  <div
                    aria-hidden={isFlipped}
                    className={`col-start-1 row-start-1 backface-hidden flex flex-col justify-between rounded-2xl border border-white/25 bg-[#09172E]/68 backdrop-blur-md p-7 sm:p-9 lg:p-10 shadow-2xl ${
                      isFlipped ? "pointer-events-none" : ""
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 rounded-full bg-[#C99B3B]/25 border border-[#C99B3B]/60 px-3 py-1 text-xs font-bold text-[#F3D28B]">
                          <span>{active.shortLabel.toUpperCase()}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-100">
                          <MapPin
                            className="h-3.5 w-3.5 text-[#C99B3B]"
                            aria-hidden="true"
                          />
                          {active.location}
                        </span>
                      </div>

                      <h3 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                        {active.name}
                      </h3>

                      <p className="mt-4 text-base sm:text-lg text-slate-100 leading-relaxed max-w-xl">
                        {active.frontSummary}
                      </p>
                    </div>

                    <div className="mt-10 flex flex-col gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                          Recommended System
                        </p>
                        <p className="text-sm font-bold text-[#F3D28B] truncate">
                          {active.recommendedSystem} &middot;{" "}
                          {active.recommendedCoating}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsFlipped(true)}
                        className="btn-shimmer group inline-flex shrink-0 items-center justify-center gap-2.5 rounded-xl bg-[#C99B3B] px-6 py-3.5 text-sm font-bold text-[#09172E] shadow-lg shadow-[#C99B3B]/30 transition-all hover:bg-[#D8AD4F] active:scale-[0.98] cursor-pointer"
                      >
                        <RotateCw
                          className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90"
                          aria-hidden="true"
                        />
                        <span>Discover More</span>
                      </button>
                    </div>
                  </div>

                  {/* BACK FACE — Full Reference Details + Single Bottom "Flip Back" Button */}
                  <div
                    aria-hidden={!isFlipped}
                    className={`col-start-1 row-start-1 backface-hidden rotate-y-180 flex flex-col justify-between rounded-2xl border border-[#C99B3B]/55 bg-[#09172E]/82 backdrop-blur-lg p-6 sm:p-8 shadow-2xl ${
                      !isFlipped ? "pointer-events-none" : ""
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#F3D28B]">
                          {active.name} &middot; Full Reference
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
                          <MapPin
                            className="h-3.5 w-3.5 text-[#C99B3B]"
                            aria-hidden="true"
                          />
                          {active.location}
                        </span>
                      </div>

                      <p className="mt-4 text-sm text-slate-100 leading-relaxed">
                        {active.fullDescription}
                      </p>

                      {/* Specs Grid */}
                      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                            Recommended System
                          </p>
                          <p className="mt-0.5 text-sm font-bold text-white">
                            {active.recommendedSystem}
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                            Preferred Coating
                          </p>
                          <p className="mt-0.5 text-sm font-bold text-[#F3D28B]">
                            {active.recommendedCoating}
                          </p>
                        </div>
                      </div>

                      {/* 3 Highlights */}
                      <ul className="mt-4 space-y-2">
                        {active.keyHighlights.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2 text-xs sm:text-sm text-slate-100"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#C99B3B]"
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Footer with Featured Reference + Single Flip Back Button */}
                    <div className="mt-6 flex flex-col gap-3 border-t border-white/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                          Featured Reference
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-white truncate">
                          {active.referenceProject}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsFlipped(false)}
                        className="btn-shimmer group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C99B3B] px-6 py-3 text-sm font-bold text-[#09172E] shadow-lg shadow-[#C99B3B]/30 transition-all hover:bg-[#D8AD4F] active:scale-[0.98] cursor-pointer"
                      >
                        <RotateCcw
                          className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-90"
                          aria-hidden="true"
                        />
                        <span>Flip Back</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
