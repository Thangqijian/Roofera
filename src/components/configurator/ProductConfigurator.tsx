"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Layers,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import type {
  LeadSpecs,
  LeadAttachment,
  LeadCustomer,
  LeadRequest,
  ApiErrorEnvelope,
} from "@/types/roofera";
import {
  PROJECT_SECTORS,
  STEP_META,
  ROOFING_SYSTEM_OPTIONS,
  INSULATION_OPTIONS,
  LINEAR_DECK_OPTIONS,
  CAPPING_OPTIONS,
  FOAM_OPTIONS,
  COATING_OPTIONS,
} from "@/data/configurator";
import { OptionCardGrid } from "@/components/configurator/OptionCardGrid";
import { RoofStackPreview } from "@/components/configurator/RoofStackPreview";
import { FinalDetailsModal } from "@/components/configurator/FinalDetailsModal";
import { ReviewSubmitModals } from "@/components/configurator/ReviewSubmitModals";

export function ProductConfigurator() {
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get("category");
  const matchedCategory =
    rawCategory &&
    (PROJECT_SECTORS as readonly string[]).includes(rawCategory)
      ? rawCategory
      : "";

  const [step, setStep] = useState<number>(1);
  const [specs, setSpecs] = useState<LeadSpecs>({
    // Pre-selected ONLY if ?category= param was passed, otherwise empty & mandatory in FinalDetailsModal
    category: matchedCategory,
    roofingSystem: "",
    insulation: "",
    linearDeck: "",
    cappingFlashing: null,
    foam: "",
    coating: "",
  });
  const [cappingChoice, setCappingChoice] = useState<string>("");
  const [attachment, setAttachment] = useState<LeadAttachment | null>(null);
  const [customer, setCustomer] = useState<LeadCustomer>({
    name: "",
    company: "",
    phone: "",
    email: "",
    location: "",
    quotationDeadline: "",
  });

  const [coachmarkReady, setCoachmarkReady] = useState<boolean>(false);
  const [stepError, setStepError] = useState<string | null>(null);

  const [showDetailsModal, setShowDetailsModal] = useState<boolean>(false);
  const [customCategory, setCustomCategory] = useState<string>("");
  const [pdpaConsent, setPdpaConsent] = useState<boolean>(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const [showReviewModal, setShowReviewModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedLead, setSubmittedLead] = useState<LeadRequest | null>(null);

  const trackedStepsRef = useRef<Set<string>>(new Set());

  // Sync category only if URL param explicitly provides a valid sector
  useEffect(() => {
    if (matchedCategory) {
      setSpecs((prev) => ({ ...prev, category: matchedCategory }));
    }
  }, [matchedCategory]);

  // Track funnel steps step1..step6 strictly (never step7, never double-post submitted)
  useEffect(() => {
    if (step < 1 || step > 6) return;
    const stepKey = `step${step}`;
    if (trackedStepsRef.current.has(stepKey)) return;
    trackedStepsRef.current.add(stepKey);

    void fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "funnel_step",
        target: stepKey,
      }),
    }).catch(() => {
      // Non-blocking telemetry
    });
  }, [step]);

  const isCurrentStepValid = (): boolean => {
    if (step === 1) return Boolean(specs.roofingSystem);
    if (step === 2) return Boolean(specs.insulation);
    if (step === 3) return Boolean(specs.linearDeck);
    if (step === 4) return Boolean(cappingChoice);
    if (step === 5) return Boolean(specs.foam);
    if (step === 6) return Boolean(specs.coating);
    return false;
  };

  const handleSelectOption = (
    field: keyof LeadSpecs | "cappingChoice",
    value: string
  ) => {
    setStepError(null);
    if (field === "cappingChoice") {
      setCappingChoice(value);
      setSpecs((prev) => ({
        ...prev,
        cappingFlashing: value === "__NONE__" ? null : value,
      }));
    } else {
      setSpecs((prev) => ({ ...prev, [field]: value }));
    }
    setCoachmarkReady(true);
  };

  const handleNext = () => {
    if (!isCurrentStepValid()) {
      setStepError(
        "Please select an option above before continuing to the next step."
      );
      return;
    }
    setStepError(null);
    setCoachmarkReady(false);

    if (step < 6) {
      setStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      // Step 6 Next pops up FinalDetailsModal
      setDetailsError(null);
      setShowDetailsModal(true);
    }
  };

  const handleBack = () => {
    setStepError(null);
    setCoachmarkReady(false);
    setStep((prev) => Math.max(1, prev - 1));
  };

  const resolvedCategory =
    specs.category === "__OTHER__"
      ? customCategory.trim()
      : specs.category || "";

  const handleProceedToReview = () => {
    if (!specs.category) {
      setDetailsError("Please select your Project Sector before continuing.");
      return;
    }
    if (specs.category === "__OTHER__" && !customCategory.trim()) {
      setDetailsError(
        "Please enter your building or project type under Other (Specify)."
      );
      return;
    }
    if (!customer.name.trim()) {
      setDetailsError("Please enter your full name.");
      return;
    }
    if (!customer.company.trim()) {
      setDetailsError("Please enter your company or organisation name.");
      return;
    }
    if (!customer.phone.trim()) {
      setDetailsError("Please enter your phone or WhatsApp contact number.");
      return;
    }
    if (!customer.email.trim() || !customer.email.includes("@")) {
      setDetailsError("Please enter a valid business email address.");
      return;
    }
    if (!customer.location.trim()) {
      setDetailsError("Please enter your project site location.");
      return;
    }
    if (!customer.quotationDeadline.trim()) {
      setDetailsError("Please choose your target quotation deadline.");
      return;
    }
    if (!pdpaConsent) {
      setDetailsError(
        "Please agree to the Malaysia PDPA 2010 consent checkbox to proceed."
      );
      return;
    }

    setDetailsError(null);
    setSubmitError(null);
    setShowDetailsModal(false);
    setShowReviewModal(true);
  };

  const handleConfirmSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          specs: {
            category: resolvedCategory || undefined,
            roofingSystem: specs.roofingSystem,
            insulation: specs.insulation || "Not specified",
            linearDeck: specs.linearDeck || "Not specified",
            cappingFlashing: specs.cappingFlashing,
            foam: specs.foam || "Not specified",
            coating: specs.coating,
          },
          attachment,
          customer: {
            name: customer.name.trim(),
            company: customer.company.trim(),
            phone: customer.phone.trim(),
            email: customer.email.trim(),
            location: customer.location.trim(),
            quotationDeadline: customer.quotationDeadline.trim(),
          },
        }),
      });

      const data = (await res.json()) as {
        lead?: LeadRequest;
      } & Partial<ApiErrorEnvelope>;

      if (!res.ok || !data.lead) {
        setSubmitError(
          data.error?.message ||
            "Unable to submit your quote specification. Please try again."
        );
        return;
      }

      // POST /api/leads already increments analytics.funnelSteps.submitted
      setShowReviewModal(false);
      setSubmittedLead(data.lead);
    } catch {
      setSubmitError(
        "Network error while reaching Roofera HQ server. Please retry."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedLead(null);
    setShowReviewModal(false);
    setShowDetailsModal(false);
    setStep(1);
    setSpecs({
      category: matchedCategory,
      roofingSystem: "",
      insulation: "",
      linearDeck: "",
      cappingFlashing: null,
      foam: "",
      coating: "",
    });
    setCappingChoice("");
    setAttachment(null);
    setCustomer({
      name: "",
      company: "",
      phone: "",
      email: "",
      location: "",
      quotationDeadline: "",
    });
    setCoachmarkReady(false);
    setCustomCategory("");
    setPdpaConsent(false);
    setStepError(null);
    setDetailsError(null);
    trackedStepsRef.current.clear();
  };

  const currentMeta = STEP_META[step - 1];
  const nextLabel =
    step < 6 ? `Next: ${STEP_META[step].short}` : "Next: Project & Contact Details";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Clean Page Header (No cramped top-right sector dropdown) */}
      <div className="mb-8">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C99B3B]">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Interactive Quote Builder</span>
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#0F2447] sm:text-4xl">
          Configure Your Roofing Assembly
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-2xl">
          Pick each roofing layer visually across 6 concise steps—then add your
          project sector, optional BQ/drawing, and contact details for a 1–2
          hour technical response.
        </p>
      </div>

      {/* 6-Step Progress Stepper */}
      <nav aria-label="Quote Builder progress" className="mb-8">
        <ol className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {STEP_META.map((item) => {
            const isCurrent = item.num === step;
            const isDone = item.num < step;
            return (
              <li key={item.key}>
                <button
                  type="button"
                  onClick={() => {
                    if (item.num <= step) {
                      setStep(item.num);
                      setCoachmarkReady(false);
                      setStepError(null);
                    }
                  }}
                  disabled={item.num > step}
                  className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-all ${
                    isCurrent
                      ? "border-[#0F2447] bg-[#0F2447] text-white shadow-sm"
                      : isDone
                      ? "border-[#C99B3B]/50 bg-[#FBF5E6] text-[#0F2447] hover:border-[#C99B3B] cursor-pointer"
                      : "border-slate-200 bg-white text-slate-400 cursor-not-allowed"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                      isCurrent
                        ? "bg-[#C99B3B] text-[#09172E]"
                        : isDone
                        ? "bg-[#0F2447] text-[#F3D28B]"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {isDone ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      item.num
                    )}
                  </span>
                  <span className="truncate text-xs font-bold">
                    {item.short}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main 2-Column Layout: Left Clean Step Card + Right Live Roof Stack */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            {/* Step Heading */}
            <div className="mb-6 border-b border-slate-100 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#A87D28]">
                Step {step} of 6
              </span>
              <h2 className="mt-1 text-xl font-extrabold text-[#0F2447] sm:text-2xl">
                {currentMeta.title}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                {currentMeta.subtitle}
              </p>
            </div>

            {/* Step Option Cards */}
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.22 }}
              >
                {step === 1 && (
                  <OptionCardGrid
                    options={ROOFING_SYSTEM_OPTIONS}
                    selectedValue={specs.roofingSystem}
                    onSelect={(val) => handleSelectOption("roofingSystem", val)}
                  />
                )}
                {step === 2 && (
                  <OptionCardGrid
                    options={INSULATION_OPTIONS}
                    selectedValue={specs.insulation}
                    onSelect={(val) => handleSelectOption("insulation", val)}
                  />
                )}
                {step === 3 && (
                  <OptionCardGrid
                    options={LINEAR_DECK_OPTIONS}
                    selectedValue={specs.linearDeck}
                    onSelect={(val) => handleSelectOption("linearDeck", val)}
                  />
                )}
                {step === 4 && (
                  <OptionCardGrid
                    options={CAPPING_OPTIONS}
                    selectedValue={cappingChoice}
                    onSelect={(val) => handleSelectOption("cappingChoice", val)}
                  />
                )}
                {step === 5 && (
                  <OptionCardGrid
                    options={FOAM_OPTIONS}
                    selectedValue={specs.foam}
                    onSelect={(val) => handleSelectOption("foam", val)}
                  />
                )}
                {step === 6 && (
                  <OptionCardGrid
                    options={COATING_OPTIONS}
                    selectedValue={specs.coating}
                    onSelect={(val) => handleSelectOption("coating", val)}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Step Validation Error */}
            {stepError && (
              <div
                role="alert"
                className="mt-6 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              >
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-red-600"
                  aria-hidden="true"
                />
                <span>{stepError}</span>
              </div>
            )}

            {/* Navigation Buttons + Gamified Pulsing Coachmark */}
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleBack}
                disabled={step === 1}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <div className="relative flex justify-end">
                <AnimatePresence>
                  {coachmarkReady && isCurrentStepValid() && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.95 }}
                      className="animate-coachmark absolute -top-14 right-0 z-20 flex items-center gap-2 whitespace-nowrap rounded-xl bg-[#0F2447] px-3.5 py-2 text-xs font-semibold text-white shadow-xl border border-[#C99B3B]"
                    >
                      <Sparkles
                        className="h-3.5 w-3.5 text-[#C99B3B]"
                        aria-hidden="true"
                      />
                      <span>
                        {step < 6 ? (
                          <>
                            Layer selected! Click Next for{" "}
                            <strong className="text-[#F3D28B]">
                              {STEP_META[step].short}
                            </strong>
                          </>
                        ) : (
                          <>
                            Assembly complete! Click{" "}
                            <strong className="text-[#F3D28B]">Next</strong> to
                            add project details
                          </>
                        )}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1.5 right-6 h-3 w-3 rotate-45 border-r border-b border-[#C99B3B] bg-[#0F2447]"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={handleNext}
                  className={`relative inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold transition-all cursor-pointer ${
                    isCurrentStepValid()
                      ? step === 6
                        ? "btn-shimmer bg-[#C99B3B] text-[#09172E] hover:bg-[#D8AD4F] shadow-lg shadow-[#C99B3B]/25"
                        : "bg-[#0F2447] text-white hover:bg-[#1B3663] shadow-md"
                      : "bg-slate-200 text-slate-500 hover:bg-slate-300"
                  }`}
                >
                  {coachmarkReady && isCurrentStepValid() && (
                    <span
                      aria-hidden="true"
                      className="absolute -inset-1 rounded-xl border-2 border-[#C99B3B] animate-pulse pointer-events-none"
                    />
                  )}
                  <span>{nextLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Sequential Quote Summary Sidebar */}
        <RoofStackPreview
          specs={{ ...specs, category: resolvedCategory }}
          cappingChoice={cappingChoice}
          attachment={attachment}
          currentStep={step}
          onJumpToStep={(targetStep) => {
            setStep(targetStep);
            setCoachmarkReady(false);
            setStepError(null);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </div>

      {/* Final Details Modal (Project Sector + Optional BQ + 6 Contact Fields + PDPA) */}
      <FinalDetailsModal
        open={showDetailsModal}
        category={specs.category || ""}
        onCategoryChange={(cat) => {
          setDetailsError(null);
          setSpecs((prev) => ({ ...prev, category: cat }));
        }}
        customCategory={customCategory}
        onCustomCategoryChange={(val) => {
          setDetailsError(null);
          setCustomCategory(val);
        }}
        attachment={attachment}
        onAttachmentChange={setAttachment}
        customer={customer}
        onCustomerChange={setCustomer}
        pdpaConsent={pdpaConsent}
        onPdpaChange={(checked) => {
          setDetailsError(null);
          setPdpaConsent(checked);
        }}
        error={detailsError}
        onClose={() => setShowDetailsModal(false)}
        onProceedToReview={handleProceedToReview}
      />

      {/* Review & Confirm Modal + 1-2 Hr Submission Popup */}
      <ReviewSubmitModals
        showReviewModal={showReviewModal}
        isSubmitting={isSubmitting}
        submitError={submitError}
        specs={{ ...specs, category: resolvedCategory }}
        attachment={attachment}
        customer={customer}
        submittedLead={submittedLead}
        onEditDetails={() => {
          setShowReviewModal(false);
          setShowDetailsModal(true);
        }}
        onCloseReview={() => setShowReviewModal(false)}
        onConfirmSubmit={handleConfirmSubmit}
        onReset={handleReset}
      />
    </div>
  );
}
