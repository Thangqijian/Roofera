"use client";

import { motion } from "framer-motion";
import { Check, Pencil } from "lucide-react";
import type { LeadSpecs, LeadAttachment } from "@/types/roofera";
import { COATING_OPTIONS } from "@/data/configurator";

interface RoofStackPreviewProps {
  specs: LeadSpecs;
  cappingChoice: string;
  attachment: LeadAttachment | null;
  currentStep: number;
  onJumpToStep: (stepNum: number) => void;
}

export function RoofStackPreview({
  specs,
  cappingChoice,
  attachment,
  currentStep,
  onJumpToStep,
}: RoofStackPreviewProps) {
  const selectedCoatingOption = COATING_OPTIONS.find(
    (c) => c.value === specs.coating
  );

  const summaryRows = [
    {
      stepNum: 1,
      label: "Roofing System",
      value: specs.roofingSystem || null,
      swatch: undefined,
    },
    {
      stepNum: 2,
      label: "Insulation",
      value: specs.insulation || null,
      swatch: undefined,
    },
    {
      stepNum: 3,
      label: "Linear / Deck",
      value: specs.linearDeck || null,
      swatch: undefined,
    },
    {
      stepNum: 4,
      label: "Capping / Flashing",
      value: cappingChoice
        ? specs.cappingFlashing || "Skip (Roof Sheets Only)"
        : null,
      swatch: undefined,
    },
    {
      stepNum: 5,
      label: "Foam",
      value: specs.foam || null,
      swatch: undefined,
    },
    {
      stepNum: 6,
      label: "Coating",
      value: specs.coating || null,
      swatch: selectedCoatingOption?.swatch,
    },
  ];

  const completedCount = summaryRows.filter((row) => Boolean(row.value)).length;
  const progressPct = Math.round((completedCount / 6) * 100);

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-24">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white text-[#0F2447] p-6 shadow-lg">
        {/* Subtle Brand Top Accent */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0F2447] via-[#2563EB] to-[#C99B3B]"
        />

        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#A87D28]">
              Selection Checklist
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold text-[#0F2447]">
              Your Quote Summary
            </h2>
          </div>
          <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-[#1D4ED8]">
            {completedCount} of 6
          </span>
        </div>

        {/* Clean Progress Bar */}
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#C99B3B]"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35 }}
          />
        </div>

        {/* Exact Sequential Step 1 → Step 6 Summary List */}
        <ol className="mt-5 space-y-2.5">
          {summaryRows.map((row) => {
            const isSelected = Boolean(row.value);
            const isCurrent = row.stepNum === currentStep;
            const canClick = isSelected || row.stepNum <= currentStep;

            return (
              <li key={row.stepNum}>
                <button
                  type="button"
                  disabled={!canClick}
                  onClick={() => canClick && onJumpToStep(row.stepNum)}
                  className={`group flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all ${
                    isCurrent
                      ? "border-[#2563EB] bg-blue-50/70 shadow-xs cursor-pointer"
                      : isSelected
                      ? "border-slate-200 bg-slate-50/80 hover:border-[#C99B3B] hover:bg-[#FBF5E6]/50 cursor-pointer"
                      : "border-dashed border-slate-200 bg-white text-slate-400 cursor-default"
                  }`}
                >
                  {/* Step Number / Check Badge */}
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                      isSelected
                        ? "bg-emerald-600 text-white"
                        : isCurrent
                        ? "bg-[#2563EB] text-white"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {isSelected ? (
                      <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                    ) : (
                      row.stepNum
                    )}
                  </span>

                  {/* Step Label & Selected Value */}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[11px] font-semibold ${
                        isCurrent
                          ? "text-blue-700"
                          : isSelected
                          ? "text-slate-500"
                          : "text-slate-400"
                      }`}
                    >
                      Step {row.stepNum} &middot; {row.label}
                    </p>
                    <p
                      className={`mt-0.5 flex items-center gap-1.5 text-sm truncate ${
                        isSelected
                          ? "font-bold text-[#0F2447]"
                          : isCurrent
                          ? "font-semibold text-blue-800"
                          : "font-medium text-slate-400"
                      }`}
                    >
                      {row.swatch && (
                        <span
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0 rounded-full border border-slate-300"
                          style={{ backgroundColor: row.swatch }}
                        />
                      )}
                      <span className="truncate">
                        {row.value ||
                          (isCurrent ? "Choosing now..." : "Pending selection")}
                      </span>
                    </p>
                  </div>

                  {/* Subtle Edit Hint on Completed Steps */}
                  {isSelected && !isCurrent && (
                    <Pencil
                      className="h-3.5 w-3.5 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        {/* Footer Project Info */}
        <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 font-medium">Project Sector</span>
            <span className="font-bold text-[#0F2447] truncate">
              {specs.category || "Chosen at final step"}
            </span>
          </div>
          {attachment && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">BQ / Drawing</span>
              <span className="font-semibold text-blue-700 truncate max-w-[170px]">
                {attachment.name}
              </span>
            </div>
          )}
          <p className="pt-1 text-[11px] text-slate-400">
            Click any completed step above to jump back and change your choice.
          </p>
        </div>
      </div>
    </aside>
  );
}
