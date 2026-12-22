"use client";

import { useRef, type ChangeEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  FileUp,
  FileText,
  User,
  Building2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  AlertCircle,
  ArrowRight,
  Home,
  Warehouse,
  Bird,
  Factory,
  Palmtree,
  Check,
  PenLine,
} from "lucide-react";
import type { LeadAttachment, LeadCustomer } from "@/types/roofera";
import { PROJECT_SECTORS, type ProjectSectorName } from "@/data/configurator";

const SECTOR_ICONS: Record<ProjectSectorName, typeof Home> = {
  "Housing Project": Home,
  "Warehouse Project": Warehouse,
  "Poultry Home Project": Bird,
  "Factory Project": Factory,
  "Hotel Resort Project": Palmtree,
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface FinalDetailsModalProps {
  open: boolean;
  category: string;
  onCategoryChange: (cat: string) => void;
  customCategory: string;
  onCustomCategoryChange: (val: string) => void;
  attachment: LeadAttachment | null;
  onAttachmentChange: (att: LeadAttachment | null) => void;
  customer: LeadCustomer;
  onCustomerChange: (updater: (prev: LeadCustomer) => LeadCustomer) => void;
  pdpaConsent: boolean;
  onPdpaChange: (checked: boolean) => void;
  error: string | null;
  onClose: () => void;
  onProceedToReview: () => void;
}

export function FinalDetailsModal({
  open,
  category,
  onCategoryChange,
  customCategory,
  onCustomCategoryChange,
  attachment,
  onAttachmentChange,
  customer,
  onCustomerChange,
  pdpaConsent,
  onPdpaChange,
  error,
  onClose,
  onProceedToReview,
}: FinalDetailsModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onAttachmentChange({
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
    });
  };

  const handleRemoveFile = () => {
    onAttachmentChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09172E]/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="final-details-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-[#0F2447] px-6 py-4 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#F3D28B]">
                  Final Step &middot; Project Brief
                </p>
                <h2
                  id="final-details-modal-title"
                  className="text-lg font-extrabold"
                >
                  Sector, Optional BQ &amp; Contact Details
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details modal"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* 1. Mandatory Project Sector Picker */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#0F2447]">
                    1. Select Project Sector <span className="text-red-600">*</span>
                  </label>
                  <span className="text-[11px] text-slate-500">
                    Required to route to the right specialist
                  </span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Project Sector"
                  className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {PROJECT_SECTORS.map((sector) => {
                    const Icon = SECTOR_ICONS[sector];
                    const selected = category === sector;
                    return (
                      <button
                        key={sector}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => onCategoryChange(sector)}
                        className={`flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-left text-xs font-bold transition-all cursor-pointer ${
                          selected
                            ? "border-[#C99B3B] bg-[#FBF5E6] text-[#0F2447] shadow-xs"
                            : "border-slate-200 bg-white text-slate-700 hover:border-[#0F2447]/40"
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                            selected
                              ? "bg-[#0F2447] text-[#F3D28B]"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="truncate flex-1">
                          {sector.replace(" Project", "")}
                        </span>
                        {selected && (
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-[#C99B3B]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}

                  {/* 6th Option: Other (User-Specified Sector) */}
                  <button
                    type="button"
                    role="radio"
                    aria-checked={category === "__OTHER__"}
                    onClick={() => onCategoryChange("__OTHER__")}
                    className={`flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-left text-xs font-bold transition-all cursor-pointer ${
                      category === "__OTHER__"
                        ? "border-[#C99B3B] bg-[#FBF5E6] text-[#0F2447] shadow-xs"
                        : "border-dashed border-slate-300 bg-slate-50/70 text-slate-700 hover:border-[#0F2447]/40 hover:bg-white"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        category === "__OTHER__"
                          ? "bg-[#0F2447] text-[#F3D28B]"
                          : "bg-slate-200/70 text-slate-600"
                      }`}
                    >
                      <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="truncate flex-1">Other (Specify)</span>
                    {category === "__OTHER__" && (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-[#C99B3B]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </div>

                {/* Custom Sector Text Input when "Other" is chosen */}
                {category === "__OTHER__" && (
                  <div className="mt-3">
                    <label
                      htmlFor="custom-sector-input"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Please specify your building / project type{" "}
                      <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="custom-sector-input"
                      type="text"
                      required
                      placeholder="e.g. Shopping Mall, School, Hospital, Mosque, Shoplot..."
                      value={customCategory}
                      onChange={(e) => onCustomCategoryChange(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2447]"
                    />
                  </div>
                )}
              </div>

              {/* 2. Optional BQ / Drawing Upload */}
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F2447] flex items-center gap-1.5">
                      <FileUp
                        className="h-4 w-4 text-[#C99B3B]"
                        aria-hidden="true"
                      />
                      <span>2. Attach BQ or Drawing (Optional)</span>
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-600">
                      PDF, DWG, DXF, Excel BQ, or site image (metadata saved with
                      quote request).
                    </p>
                  </div>

                  <label
                    htmlFor="modal-bq-upload"
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#0F2447] bg-white px-3.5 py-2 text-xs font-bold text-[#0F2447] hover:bg-[#0F2447] hover:text-white transition-colors"
                  >
                    <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{attachment ? "Replace File" : "Choose File"}</span>
                    <input
                      ref={fileInputRef}
                      id="modal-bq-upload"
                      type="file"
                      accept=".pdf,.dwg,.dxf,.xlsx,.xls,.png,.jpg,.jpeg"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>

                {attachment && (
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[#C99B3B]/40 bg-[#FBF5E6] px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText
                        className="h-4 w-4 shrink-0 text-[#0F2447]"
                        aria-hidden="true"
                      />
                      <span className="truncate text-xs font-bold text-[#0F2447]">
                        {attachment.name}
                      </span>
                      <span className="font-mono text-[10px] text-slate-600 shrink-0">
                        ({formatBytes(attachment.size)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      aria-label="Remove attached file"
                      className="rounded p-1 text-slate-500 hover:bg-white hover:text-red-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {/* 3. Customer Details (6 Required Fields) */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F2447] mb-3">
                  3. Client &amp; Delivery Contact Details{" "}
                  <span className="text-red-600">*</span>
                </h3>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cust-name"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <User
                        className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="cust-name"
                        type="text"
                        required
                        placeholder="e.g. Ir. Ahmad Firdaus"
                        value={customer.name}
                        onChange={(e) =>
                          onCustomerChange((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2447]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cust-company"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Company Name <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <Building2
                        className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="cust-company"
                        type="text"
                        required
                        placeholder="e.g. Bina Jaya Construction Sdn Bhd"
                        value={customer.company}
                        onChange={(e) =>
                          onCustomerChange((prev) => ({
                            ...prev,
                            company: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2447]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cust-phone"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Phone / WhatsApp <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <Phone
                        className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="cust-phone"
                        type="tel"
                        required
                        placeholder="e.g. 012-345 6789"
                        value={customer.phone}
                        onChange={(e) =>
                          onCustomerChange((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2447]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cust-email"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Business Email <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="cust-email"
                        type="email"
                        required
                        placeholder="e.g. qs@company.com.my"
                        value={customer.email}
                        onChange={(e) =>
                          onCustomerChange((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2447]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cust-location"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Project Site Location{" "}
                      <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <MapPin
                        className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="cust-location"
                        type="text"
                        required
                        placeholder="e.g. Shah Alam, Selangor"
                        value={customer.location}
                        onChange={(e) =>
                          onCustomerChange((prev) => ({
                            ...prev,
                            location: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2447]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cust-deadline"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Quotation Deadline <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <Calendar
                        className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="cust-deadline"
                        type="date"
                        required
                        value={customer.quotationDeadline}
                        onChange={(e) =>
                          onCustomerChange((prev) => ({
                            ...prev,
                            quotationDeadline: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-[#0F2447]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Malaysia PDPA Consent */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                <label
                  htmlFor="pdpa-consent-checkbox"
                  className="flex items-start gap-3 cursor-pointer"
                >
                  <input
                    id="pdpa-consent-checkbox"
                    type="checkbox"
                    checked={pdpaConsent}
                    onChange={(e) => onPdpaChange(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#0F2447] accent-[#0F2447] cursor-pointer"
                  />
                  <span className="text-xs text-slate-600 leading-relaxed">
                    I agree to Roofera Sdn Bhd collecting and using my details
                    to prepare this roofing quotation in accordance with
                    Malaysia&apos;s{" "}
                    <strong className="text-[#0F2447]">
                      Personal Data Protection Act (PDPA 2010)
                    </strong>
                    . <span className="text-red-600">*</span>
                  </span>
                </label>
              </div>

              {/* Validation Error */}
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-medium text-red-800"
                >
                  <AlertCircle
                    className="h-4 w-4 shrink-0 text-red-600"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-between">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Back to Coating
                </button>
                <button
                  type="button"
                  onClick={onProceedToReview}
                  className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-[#C99B3B] px-6 py-3 text-sm font-bold text-[#09172E] shadow-md hover:bg-[#D8AD4F] cursor-pointer"
                >
                  <span>Review Summary</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
