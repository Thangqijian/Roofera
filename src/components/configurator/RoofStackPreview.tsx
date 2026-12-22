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
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white text-[#0F2447] p-6 shadow-lg">
        {/* Bright Architectural Top Accent */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#2563EB] via-[#C99B3B] to-[#0EA5E9]"
        />

        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#A87D28]">
              Live Assembly Stack
            </p>
            <h2 className="mt-0.5 text-base font-extrabold text-[#0F2447]">
              Roof Cross-Section Preview
            </h2>
          </div>
          <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 font-mono text-xs font-bold text-[#1D4ED8]">
            {completedCount}/6
          </span>
        </div>

        {/* Bright Progress Bar */}
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#C99B3B]"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35 }}
          />
        </div>

        {/* Stacked Physical Roof Layers — Bright Vivid Surfaces */}
        <div className="mt-6 space-y-2.5">
          {/* Layer 1: Top Weather Skin (Roofing + Coating) */}
          <div
            className={`rounded-xl border p-3.5 transition-all ${
              specs.roofingSystem || specs.coating
                ? "border-blue-300 bg-blue-50/75 shadow-xs"
                : "border-dashed border-slate-300 bg-slate-50/80"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-700">
                Top Weather Skin
              </span>
              {selectedCoatingOption?.swatch && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold text-slate-700">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-slate-400/70"
                    style={{ backgroundColor: selectedCoatingOption.swatch }}
                  />
                  {specs.coating}
                </span>
              )}
            </div>
            <div
              className="my-2 h-3.5 w-full rounded-md shadow-inner"
              style={{
                backgroundColor: selectedCoatingOption?.swatch || "#3B82F6",
                backgroundImage:
                  "repeating-linear-gradient(90deg, transparent 0px, transparent 18px, rgba(255,255,255,0.42) 18px, rgba(255,255,255,0.42) 21px)",
              }}
            />
            <p className="text-xs font-bold text-[#0F2447] truncate">
              {specs.roofingSystem || "Step 1: Roofing System"}
            </p>
          </div>

          {/* Layer 2: Capping & Foam Seal */}
          <div
            className={`rounded-xl border p-3 transition-all ${
              cappingChoice || specs.foam
                ? "border-sky-300 bg-sky-50/85 shadow-xs"
                : "border-dashed border-slate-300 bg-slate-50/80"
            }`}
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-sky-700">
              Perimeter Flashing &amp; Seal
            </span>
            <p className="mt-1 text-xs font-bold text-[#0F2447] truncate">
              {cappingChoice
                ? specs.cappingFlashing || "Standard Supply (No Custom Capping)"
                : "Step 4: Capping & Flashing"}
            </p>
            <p className="text-[11px] font-medium text-slate-600 truncate">
              {specs.foam || "Step 5: Foam Weather Seal"}
            </p>
          </div>

          {/* Layer 3: Insulation */}
          <div
            className={`rounded-xl border p-3 transition-all ${
              specs.insulation
                ? "border-amber-300 bg-amber-50/85 shadow-xs"
                : "border-dashed border-slate-300 bg-slate-50/80"
            }`}
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-700">
              Thermal / Acoustic Core
            </span>
            <p className="mt-1 text-xs font-bold text-[#0F2447] truncate">
              {specs.insulation || "Step 2: Insulation Layer"}
            </p>
          </div>

          {/* Layer 4: Linear Deck */}
          <div
            className={`rounded-xl border p-3 transition-all ${
              specs.linearDeck
                ? "border-emerald-300 bg-emerald-50/80 shadow-xs"
                : "border-dashed border-slate-300 bg-slate-50/80"
            }`}
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Interior Ceiling Liner
            </span>
            <p className="mt-1 text-xs font-bold text-[#0F2447] truncate">
              {specs.linearDeck || "Step 3: Linear / Deck"}
            </p>
          </div>
        </div>

        {/* Bright Summary Footer */}
        <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 font-medium">Coating</span>
            <span className="font-bold text-[#A87D28] truncate">
              {specs.coating || "Step 6 Pending"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 font-medium">Project Sector</span>
            <span className="font-bold text-[#0F2447] truncate">
              {specs.category || "Selected at next step"}
            </span>
          </div>
          {attachment && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">BQ / Drawing</span>
              <span className="font-mono text-[11px] font-semibold text-blue-700 truncate max-w-[160px]">
                {attachment.name}
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
