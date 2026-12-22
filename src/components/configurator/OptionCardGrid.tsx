"use client";

import { useState } from "react";
import { Check, HelpCircle } from "lucide-react";
import type { ConfigOptionItem } from "@/data/configurator";

function OptionThumbnail({
  src,
  alt,
  swatch,
  isRecommendation,
}: {
  src: string;
  alt: string;
  swatch?: string;
  isRecommendation?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (isRecommendation) {
    return (
      <div
        className="h-28 w-full flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-blue-50 via-slate-50 to-amber-50 border-b border-slate-100"
        aria-hidden="true"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0F2447]/10 text-[#0F2447]">
          <HelpCircle className="h-5 w-5" />
        </span>
        <span className="text-[11px] font-bold text-[#0F2447]">
          Guided Consultation Option
        </span>
      </div>
    );
  }

  if (failed || !src) {
    return (
      <div
        className="h-28 w-full flex items-center justify-center bg-gradient-to-br from-[#0F2447] to-[#1B3663]"
        style={swatch ? { backgroundColor: swatch } : undefined}
        aria-hidden="true"
      >
        <span className="text-xs font-semibold text-white/75">{alt}</span>
      </div>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="h-28 w-full object-cover transition-transform duration-300 group-hover:scale-105"
    />
  );
}

export function OptionCardGrid({
  options,
  selectedValue,
  onSelect,
}: {
  options: ConfigOptionItem[];
  selectedValue: string;
  onSelect: (value: string) => void;
}) {
  const gridCols =
    options.length === 3
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      : "grid-cols-1 sm:grid-cols-2";

  return (
    <div className={`grid gap-5 ${gridCols}`}>
      {options.map((opt) => {
        const isSelected = selectedValue === opt.value;
        const isRec = Boolean(opt.isRecommendation);

        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onSelect(opt.value)}
            aria-pressed={isSelected}
            className={`group relative flex flex-col overflow-hidden rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer ${
              isSelected
                ? "border-[#C99B3B] bg-[#FBF5E6]/60 shadow-md ring-1 ring-[#C99B3B]/40"
                : isRec
                ? "border-dashed border-slate-300 bg-slate-50/50 hover:border-[#0F2447]/60 hover:bg-white"
                : "border-slate-200 bg-white hover:border-[#0F2447]/45 hover:shadow-sm"
            }`}
          >
            {/* Top Thumbnail Photo */}
            <div className="relative h-28 w-full overflow-hidden bg-slate-100">
              <OptionThumbnail
                src={opt.imageUrl}
                alt={opt.label}
                swatch={opt.swatch}
                isRecommendation={isRec}
              />
              {!isRec && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#09172E]/50 via-transparent to-transparent"
                />
              )}

              {/* Top-left badge chip */}
              <span
                className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs backdrop-blur-sm ${
                  isSelected
                    ? "bg-[#0F2447] text-[#F3D28B]"
                    : isRec
                    ? "bg-white/95 text-[#0F2447] border border-slate-200"
                    : "bg-[#09172E]/75 text-white"
                }`}
              >
                {opt.swatch && (
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full border border-white/80"
                    style={{ backgroundColor: opt.swatch }}
                  />
                )}
                {opt.badge}
              </span>

              {/* Top-right selection check circle */}
              <span
                className={`absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all ${
                  isSelected
                    ? "border-[#C99B3B] bg-[#C99B3B] text-[#09172E] scale-105 shadow"
                    : isRec
                    ? "border-slate-300 bg-white text-transparent group-hover:border-[#0F2447]"
                    : "border-white/75 bg-[#09172E]/40 text-transparent group-hover:border-white"
                }`}
              >
                <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
              </span>
            </div>

            {/* Clean Plain-English Body Content */}
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <div className="flex items-center gap-2">
                  {opt.swatch && (
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300 shadow-xs"
                      style={{ backgroundColor: opt.swatch }}
                    />
                  )}
                  <h3 className="text-base font-extrabold text-[#0F2447]">
                    {opt.label}
                  </h3>
                </div>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  {opt.description}
                </p>
              </div>

              <p className="mt-3 pt-2.5 border-t border-slate-200/70 text-[11px] font-semibold text-slate-600">
                {opt.specNote}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
