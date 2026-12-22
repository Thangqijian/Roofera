"use client";

import { motion } from "framer-motion";
import type { LeadSpecs, LeadAttachment } from "@/types/roofera";
import { COATING_OPTIONS } from "@/data/configurator";

interface RoofStackPreviewProps {
  specs: LeadSpecs;
  cappingChoice: string;
  attachment: LeadAttachment | null;
}

export function RoofStackPreview({
  specs,
  cappingChoice,
  attachment,
}: RoofStackPreviewProps) {
  const completedCount = [
    Boolean(specs.roofingSystem),
    Boolean(specs.insulation),
    Boolean(specs.linearDeck),
    Boolean(cappingChoice),
    Boolean(specs.foam),
    Boolean(specs.coating),
  ].filter(Boolean).length;

  const progressPct = Math.round((completedCount / 6) * 100);
  const selectedCoatingOption = COATING_OPTIONS.find(
    (c) => c.value === specs.coating
  );

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-24">
      <div className="rounded-2xl border border-slate-200 bg-[#09172E] text-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#C99B3B]">
              Live Assembly Stack
            </p>
            <h2 className="mt-0.5 text-base font-bold text-white">
              Roof Cross-Section Preview
            </h2>
          </div>
          <span className="rounded-full bg-white/10 px-2.5 py-1 font-mono text-xs font-bold text-[#F3D28B]">
            {completedCount}/6
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-[#C99B3B]"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35 }}
          />
        </div>

        {/* Stacked Physical Roof Layers */}
        <div className="mt-6 space-y-2.5">
          {/* Layer 1: Top Weather Skin (Roofing + Coating) */}
          <div
            className={`rounded-xl border p-3.5 transition-all ${
              specs.roofingSystem || specs.coating
                ? "border-[#C99B3B]/70 bg-[#0F2447]"
                : "border-dashed border-white/15 bg-white/5"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#F3D28B]">
                Top Weather Skin
              </span>
              {selectedCoatingOption?.swatch && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/60"
                    style={{ backgroundColor: selectedCoatingOption.swatch }}
                  />
                  {specs.coating}
                </span>
              )}
            </div>
            <div
              className="my-2 h-3 w-full rounded-sm opacity-90"
              style={{
                backgroundColor: selectedCoatingOption?.swatch || "#1B3663",
                backgroundImage:
                  "repeating-linear-gradient(90deg, transparent 0px, transparent 18px, rgba(255,255,255,0.28) 18px, rgba(255,255,255,0.28) 21px)",
              }}
            />
            <p className="text-xs font-bold text-white truncate">
              {specs.roofingSystem || "Step 1: Roofing System"}
            </p>
          </div>

          {/* Layer 2: Capping & Foam Seal */}
          <div
            className={`rounded-xl border p-3 transition-all ${
              cappingChoice || specs.foam
                ? "border-sky-400/40 bg-sky-950/40"
                : "border-dashed border-white/15 bg-white/5"
            }`}
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-sky-300">
              Perimeter Flashing &amp; Seal
            </span>
            <p className="mt-1 text-xs font-semibold text-white truncate">
              {cappingChoice
                ? specs.cappingFlashing || "Standard Supply (No Custom Capping)"
                : "Step 4: Capping & Flashing"}
            </p>
            <p className="text-[11px] text-slate-300 truncate">
              {specs.foam || "Step 5: Foam Weather Seal"}
            </p>
          </div>

          {/* Layer 3: Insulation */}
          <div
            className={`rounded-xl border p-3 transition-all ${
              specs.insulation
                ? "border-amber-400/50 bg-amber-950/35"
                : "border-dashed border-white/15 bg-white/5"
            }`}
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
              Thermal / Acoustic Core
            </span>
            <p className="mt-1 text-xs font-semibold text-white truncate">
              {specs.insulation || "Step 2: Insulation Layer"}
            </p>
          </div>

          {/* Layer 4: Linear Deck */}
          <div
            className={`rounded-xl border p-3 transition-all ${
              specs.linearDeck
                ? "border-slate-400/50 bg-slate-800/70"
                : "border-dashed border-white/15 bg-white/5"
            }`}
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
              Interior Ceiling Liner
            </span>
            <p className="mt-1 text-xs font-semibold text-white truncate">
              {specs.linearDeck || "Step 3: Linear / Deck"}
            </p>
          </div>
        </div>

        {/* Summary Footer */}
        <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Coating</span>
            <span className="font-semibold text-[#F3D28B] truncate">
              {specs.coating || "Step 6 Pending"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Project Sector</span>
            <span className="font-semibold text-white truncate">
              {specs.category || "Selected at next step"}
            </span>
          </div>
          {attachment && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">BQ / Drawing</span>
              <span className="font-mono text-[11px] text-slate-200 truncate max-w-[160px]">
                {attachment.name}
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
