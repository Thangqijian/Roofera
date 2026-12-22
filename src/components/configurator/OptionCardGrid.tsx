"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { ConfigOptionItem } from "@/data/configurator";

function OptionThumbnail({
  src,
  alt,
  swatch,
}: {
  src: string;
  alt: string;
  swatch?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="h-28 w-full flex items-center justify-center bg-gradient-to-br from-[#0F2447] to-[#1B3663]"
        style={swatch ? { backgroundColor: swatch } : undefined}
        aria-hidden="true"
      >
        <span className="font-mono text-[10px] uppercase tracking-widest text-white/60">
          {alt}
        </span>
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
  // Use 3 columns nicely when there are 3 options, otherwise crisp 2-column rhythm
  const gridCols =
    options.length === 3
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      : "grid-cols-1 sm:grid-cols-2";

  return (
    <div className={`grid gap-5 ${gridCols}`}>
      {options.map((opt) => {
        const isSelected = selectedValue === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onSelect(opt.value)}
            aria-pressed={isSelected}
            className={`group relative flex flex-col overflow-hidden rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer ${
              isSelected
                ? "border-[#C99B3B] bg-[#FBF5E6]/55 shadow-md ring-1 ring-[#C99B3B]/40"
                : "border-slate-200 bg-white hover:border-[#0F2447]/45 hover:shadow-sm"
            }`}
          >
            {/* Top Thumbnail Photo */}
            <div className="relative h-28 w-full overflow-hidden bg-slate-100">
              <OptionThumbnail
                src={opt.imageUrl}
                alt={opt.label}
                swatch={opt.swatch}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#09172E]/60 via-transparent to-transparent"
              />

              {/* Top-left badge chip */}
              <span
                className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-sm backdrop-blur-sm ${
                  isSelected
                    ? "bg-[#0F2447] text-[#F3D28B]"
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
                    : "border-white/75 bg-[#09172E]/40 text-transparent group-hover:border-white"
                }`}
              >
                <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
              </span>
            </div>

            {/* Clean Body Content */}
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
                  <h3 className="text-base font-extrabold text-[#0F2447] truncate">
                    {opt.label}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {opt.description}
                </p>
              </div>

              <p className="mt-3 pt-2.5 border-t border-slate-200/70 font-mono text-[10px] font-medium text-slate-500 truncate">
                {opt.specNote}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
