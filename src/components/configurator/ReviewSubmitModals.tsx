"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  FileText,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  RotateCcw,
  ArrowRight,
} from "lucide-react";
import type {
  LeadSpecs,
  LeadAttachment,
  LeadCustomer,
  LeadRequest,
} from "@/types/roofera";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface ReviewSubmitModalsProps {
  showReviewModal: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  specs: LeadSpecs;
  attachment: LeadAttachment | null;
  customer: LeadCustomer;
  submittedLead: LeadRequest | null;
  onEditDetails: () => void;
  onCloseReview: () => void;
  onConfirmSubmit: () => void;
  onReset: () => void;
}

export function ReviewSubmitModals({
  showReviewModal,
  isSubmitting,
  submitError,
  specs,
  attachment,
  customer,
  submittedLead,
  onEditDetails,
  onCloseReview,
  onConfirmSubmit,
  onReset,
}: ReviewSubmitModalsProps) {
  return (
    <>
      {/* Review & Confirm Modal */}
      <AnimatePresence>
        {showReviewModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#09172E]/75 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-[#0F2447] px-6 py-4 text-white">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-[#C99B3B]">
                    Final Verification
                  </p>
                  <h2 id="review-modal-title" className="text-lg font-extrabold">
                    Review &amp; Confirm Your Quote Specification
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => !isSubmitting && onCloseReview()}
                  aria-label="Close review modal"
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Roofing Assembly Summary */}
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Roofing Assembly &middot; {specs.category}
                  </h3>
                  <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-sm">
                    {[
                      ["Roofing System", specs.roofingSystem],
                      ["Surface Coating", specs.coating],
                      ["Insulation", specs.insulation],
                      ["Linear / Deck", specs.linearDeck],
                      [
                        "Capping & Flashing",
                        specs.cappingFlashing || "Standard Supply Only",
                      ],
                      ["Foam & Sealing", specs.foam],
                    ].map(([label, val]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                      >
                        <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          {label}
                        </dt>
                        <dd className="mt-0.5 font-bold text-[#0F2447] truncate">
                          {val}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {attachment && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#C99B3B]/40 bg-[#FBF5E6] px-3.5 py-2.5 text-xs">
                      <FileText
                        className="h-4 w-4 text-[#0F2447]"
                        aria-hidden="true"
                      />
                      <span className="font-bold text-[#0F2447] truncate">
                        Attached: {attachment.name}
                      </span>
                      <span className="font-mono text-slate-600 ml-auto shrink-0">
                        {formatBytes(attachment.size)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Customer Summary */}
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Client &amp; Project Details
                  </h3>
                  <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2 rounded-xl border border-slate-200 p-4 text-sm">
                    <div>
                      <dt className="text-xs text-slate-500">Name</dt>
                      <dd className="font-semibold text-slate-900">
                        {customer.name}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Company</dt>
                      <dd className="font-semibold text-slate-900">
                        {customer.company}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">
                        Phone / WhatsApp
                      </dt>
                      <dd className="font-semibold text-slate-900">
                        {customer.phone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Email</dt>
                      <dd className="font-semibold text-slate-900 truncate">
                        {customer.email}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Location</dt>
                      <dd className="font-semibold text-slate-900">
                        {customer.location}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">
                        Quotation Deadline
                      </dt>
                      <dd className="font-mono font-semibold text-[#0F2447]">
                        {customer.quotationDeadline}
                      </dd>
                    </div>
                  </dl>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={onEditDetails}
                    className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                  >
                    Edit Project Details
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={onConfirmSubmit}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2447] px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-[#1B3663] disabled:opacity-60 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Dispatching to Roofera HQ...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2
                          className="h-4 w-4 text-[#C99B3B]"
                          aria-hidden="true"
                        />
                        <span>Confirm &amp; Submit Quote Request</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Post-Submit Confirmation Popup */}
      <AnimatePresence>
        {submittedLead && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#09172E]/80 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-success-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center shadow-2xl"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 border-2 border-emerald-500 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
              </div>

              <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-[#C99B3B]">
                Specification Dispatched &middot; Ref #
                {submittedLead.id.slice(0, 12)}
              </p>
              <h2
                id="submit-success-title"
                className="mt-2 text-2xl font-extrabold text-[#0F2447]"
              >
                Request Received by Roofera HQ
              </h2>

              <div className="mt-5 rounded-xl border border-[#C99B3B]/40 bg-[#FBF5E6] p-4 text-left">
                <div className="flex items-start gap-3">
                  <Clock
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#0F2447]"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-medium text-[#0F2447] leading-relaxed">
                    Our sales &amp; technical desk will review your roofing
                    assembly and respond within{" "}
                    <strong className="font-extrabold">1–2 hours</strong>.
                    Please check your{" "}
                    <strong className="font-extrabold">
                      email and WhatsApp
                    </strong>{" "}
                    for your quotation follow-up.
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 pl-8 text-xs font-mono text-slate-700">
                  <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 border border-slate-200">
                    <Mail
                      className="h-3 w-3 text-[#C99B3B]"
                      aria-hidden="true"
                    />
                    {submittedLead.customer.email}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 border border-slate-200">
                    <MessageCircle
                      className="h-3 w-3 text-emerald-600"
                      aria-hidden="true"
                    />
                    {submittedLead.customer.phone}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>New Quote</span>
                </button>
                <Link
                  href="/admin"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F2447] px-4 py-3 text-sm font-bold text-white hover:bg-[#1B3663]"
                >
                  <span>See Sync in Admin Demo</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
