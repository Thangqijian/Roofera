"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  UserCheck,
  Paperclip,
  Loader2,
  Users,
  Send,
  ShieldAlert,
  AlertCircle,
  ExternalLink,
  Radio,
} from "lucide-react";
import type {
  LeadRequest,
  ContactMember,
  ApiErrorEnvelope,
} from "@/types/roofera";

const FALLBACK_AGENTS = [
  "Marius (Lim Xin Hong)",
  "Jason Chong",
  "Sarah Lim",
  "Roofera HQ Desk",
];

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-MY", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function buildWhatsAppClientUrl(lead: LeadRequest): string {
  const digits = lead.customer.phone.replace(/\D/g, "");
  const formattedPhone = digits.startsWith("0")
    ? `60${digits.slice(1)}`
    : digits;
  const greeting = `Hi ${lead.customer.name}, this is ${
    lead.claimedBy || "Roofera Sdn Bhd"
  }. We received your roofing inquiry for ${lead.customer.company} (${
    lead.specs.roofingSystem
  } / ${lead.specs.coating}). How may we assist with your quotation?`;
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(greeting)}`;
}

export default function AgentInboxFullScreenPage() {
  const [leads, setLeads] = useState<LeadRequest[]>([]);
  const [agents, setAgents] = useState<string[]>(FALLBACK_AGENTS);
  const [activeAgent, setActiveAgent] = useState<string>(FALLBACK_AGENTS[0]);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [autoSync, setAutoSync] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncingBg, setSyncingBg] = useState<boolean>(false);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [reassigningId, setReassigningId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "warning" | "error";
    text: string;
  } | null>(null);

  const loadData = useCallback(async (isBackground = false) => {
    if (isBackground) {
      setSyncingBg(true);
    } else {
      setLoading(true);
    }

    try {
      const [leadsRes, contactsRes] = await Promise.all([
        fetch("/api/leads", { cache: "no-store" }),
        fetch("/api/contacts", { cache: "no-store" }),
      ]);

      if (leadsRes.ok) {
        const leadsData = (await leadsRes.json()) as { leads?: LeadRequest[] };
        if (leadsData.leads) {
          setLeads((prev) => {
            // Auto-select brand-new incoming lead when presenting live from phone!
            if (
              isBackground &&
              leadsData.leads &&
              leadsData.leads.length > prev.length &&
              leadsData.leads[0]
            ) {
              setSelectedLeadId(leadsData.leads[0].id);
            }
            return leadsData.leads || [];
          });
          setSelectedLeadId((prev) => {
            if (prev && leadsData.leads?.some((l) => l.id === prev)) {
              return prev;
            }
            return leadsData.leads?.[0]?.id || null;
          });
        }
      }

      if (!isBackground && contactsRes.ok) {
        const contactsData = (await contactsRes.json()) as {
          contacts?: ContactMember[];
        };
        const names = (contactsData.contacts || [])
          .filter((c) => !c.isHQ)
          .map((c) => c.name);
        if (names.length > 0) {
          setAgents(names);
          setActiveAgent((prev) => (names.includes(prev) ? prev : names[0]));
        }
      }
    } catch {
      if (!isBackground) {
        setFeedback({
          type: "error",
          text: "Could not reach Roofera server. Click Refresh to retry.",
        });
      }
    } finally {
      setLoading(false);
      setSyncingBg(false);
    }
  }, []);

  useEffect(() => {
    void loadData(false);
  }, [loadData]);

  // Real-time 3-second polling so phone submissions appear automatically on laptop!
  useEffect(() => {
    if (!autoSync) return;
    const timer = setInterval(() => {
      void loadData(true);
    }, 3000);
    return () => clearInterval(timer);
  }, [autoSync, loadData]);

  const handleClaim = async (leadId: string, channel: string) => {
    if (claimingId) return;
    setClaimingId(leadId);
    setFeedback(null);

    try {
      const res = await fetch(
        `/api/leads/${encodeURIComponent(leadId)}/claim`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ agentName: activeAgent }),
        }
      );
      const data = (await res.json()) as {
        lead?: LeadRequest;
      } & Partial<ApiErrorEnvelope>;

      if (res.status === 409) {
        setFeedback({
          type: "warning",
          text:
            data.error?.message ||
            "Already claimed by another agent. Syncing latest status.",
        });
        await loadData(true);
        return;
      }

      if (!res.ok || !data.lead) {
        setFeedback({
          type: "error",
          text: data.error?.message || "Unable to accept lead.",
        });
        return;
      }

      const updated = data.lead;
      setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      setFeedback({
        type: "success",
        text: `Accepted via ${channel} by ${updated.claimedBy} — synced and locked across both Email & WhatsApp.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while claiming lead.",
      });
    } finally {
      setClaimingId(null);
    }
  };

  const handleAdminReassign = async (leadId: string, targetAgent: string) => {
    if (!targetAgent || reassigningId) return;
    setReassigningId(leadId);
    setFeedback(null);

    try {
      const res = await fetch(
        `/api/leads/${encodeURIComponent(leadId)}/claim`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ agentName: targetAgent, reassign: true }),
        }
      );
      const data = (await res.json()) as {
        lead?: LeadRequest;
      } & Partial<ApiErrorEnvelope>;

      if (!res.ok || !data.lead) {
        setFeedback({
          type: "error",
          text: data.error?.message || "Unable to reassign lead.",
        });
        return;
      }

      const updated = data.lead;
      setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      setFeedback({
        type: "success",
        text: `Admin assigned this lead to ${updated.claimedBy}. Synced across Email & WhatsApp.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while assigning lead.",
      });
    } finally {
      setReassigningId(null);
    }
  };

  const pendingCount = leads.filter((l) => l.status === "pending").length;
  const claimedCount = leads.filter((l) => l.status === "claimed").length;
  const activeEmailLead =
    leads.find((l) => l.id === selectedLeadId) || leads[0] || null;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-slate-100">
      {/* Bright Top Full-Screen Presentation Control Bar */}
      <div className="border-b border-slate-200 bg-white px-4 py-3 shadow-xs sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          {/* Left: Back + Title + Status Counts */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0F2447] hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Admin</span>
            </Link>

            <div className="hidden sm:block h-6 w-px bg-slate-200" />

            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-[#0F2447]">
                Live Email &amp; WhatsApp Sync Demo
              </h1>
              <p className="text-[11px] text-slate-500">
                Submit on mobile &rarr; watch alerts appear live &rarr; claim in
                either window to lock both
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-800">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {pendingCount} Pending
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                {claimedCount} Claimed
              </span>
            </div>
          </div>

          {/* Right: Live Auto-Sync + Agent Switcher + Refresh */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAutoSync((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                autoSync
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-300 bg-slate-50 text-slate-600"
              }`}
              title="Automatically checks for new phone submissions every 3 seconds"
            >
              <Radio
                className={`h-3.5 w-3.5 ${
                  autoSync ? "animate-pulse text-emerald-600" : "text-slate-400"
                }`}
                aria-hidden="true"
              />
              <span>Auto-Sync: {autoSync ? "ON" : "OFF"}</span>
            </button>

            <div className="inline-flex items-center gap-2 rounded-xl border border-[#0F2447]/20 bg-blue-50/70 px-3 py-1.5">
              <UserCheck
                className="h-4 w-4 text-[#0F2447]"
                aria-hidden="true"
              />
              <label htmlFor="fullscreen-agent-select" className="sr-only">
                Active Agent
              </label>
              <select
                id="fullscreen-agent-select"
                value={activeAgent}
                onChange={(e) => setActiveAgent(e.target.value)}
                className="bg-transparent text-xs font-extrabold text-[#0F2447] focus:outline-none cursor-pointer"
              >
                {agents.map((agent) => (
                  <option key={agent} value={agent}>
                    Acting as: {agent}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => void loadData(false)}
              disabled={loading || syncingBg}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2447] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1B3663] transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  loading || syncingBg ? "animate-spin" : ""
                }`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div className="mx-auto w-full max-w-[1600px] px-4 pt-3 sm:px-6">
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-semibold ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : feedback.type === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-red-200 bg-red-50 text-red-900"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {feedback.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : feedback.type === "warning" ? (
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              )}
              {feedback.text}
            </span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs font-bold underline opacity-75 hover:opacity-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Full-Screen 50/50 Split Workspace: Left Email | Right WhatsApp */}
      <div className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-2">
        {/* LEFT HALF: FULL-HEIGHT MOCK EMAIL CLIENT */}
        <section
          aria-label="Full-Screen Mock Email Client"
          className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md min-h-[580px] lg:h-[calc(100vh-10.5rem)]"
        >
          <div className="flex items-center justify-between bg-[#0F2447] px-5 py-3.5 text-white shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C99B3B]/20 text-[#F3D28B]">
                <Mail className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold">
                  Roofera Sales Email Inbox
                </h2>
                <p className="text-[11px] text-slate-300">
                  sales@roofera.com.my &middot; Automatic Quote Alerts
                </p>
              </div>
            </div>
            <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-bold text-[#F3D28B]">
              {leads.length} messages
            </span>
          </div>

          <div className="grid flex-1 grid-cols-1 overflow-hidden sm:grid-cols-12">
            {/* Left Inbox List */}
            <div className="border-b border-slate-200 bg-slate-50/70 sm:col-span-5 sm:border-b-0 sm:border-r overflow-y-auto divide-y divide-slate-100">
              {leads.map((lead) => {
                const isSelected = activeEmailLead?.id === lead.id;
                const isClaimed = lead.status === "claimed";
                return (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => setSelectedLeadId(lead.id)}
                    className={`w-full p-4 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#FBF5E6] border-l-4 border-[#C99B3B]"
                        : "hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-extrabold text-[#0F2447]">
                        {lead.customer.company}
                      </span>
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                          isClaimed ? "bg-emerald-500" : "bg-amber-500"
                        }`}
                      />
                    </div>
                    <p className="mt-0.5 truncate text-xs font-semibold text-slate-700">
                      {lead.specs.roofingSystem} &middot; {lead.specs.coating}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500 truncate">
                      {isClaimed
                        ? `Claimed by ${lead.claimedBy}`
                        : "Pending agent pickup"}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right Email Body */}
            <div className="flex flex-col justify-between overflow-y-auto p-5 sm:col-span-7">
              {activeEmailLead ? (
                <>
                  <div className="space-y-4">
                    <div className="border-b border-slate-100 pb-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-500">
                          {formatDateTime(activeEmailLead.createdAt)}
                        </span>
                        {/* Quick Admin Assign inside Full-Screen View */}
                        <select
                          aria-label="Admin reassign lead"
                          disabled={reassigningId === activeEmailLead.id}
                          value={activeEmailLead.claimedBy || ""}
                          onChange={(e) => {
                            if (e.target.value) {
                              void handleAdminReassign(
                                activeEmailLead.id,
                                e.target.value
                              );
                            }
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                        >
                          <option value="">Admin Assign...</option>
                          {agents.map((ag) => (
                            <option key={ag} value={ag}>
                              Assign: {ag}
                            </option>
                          ))}
                        </select>
                      </div>

                      <h3 className="mt-2 text-base font-extrabold text-[#0F2447]">
                        New Quote Request: {activeEmailLead.customer.company}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">
                        From: <strong>{activeEmailLead.customer.name}</strong> (
                        {activeEmailLead.customer.phone}) &middot;{" "}
                        {activeEmailLead.customer.email}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-2 text-slate-700">
                      <p>
                        <strong className="text-[#0F2447]">
                          Project Sector:
                        </strong>{" "}
                        {activeEmailLead.specs.category || "Not specified"}
                      </p>
                      <p>
                        <strong className="text-[#0F2447]">
                          1. Roofing System:
                        </strong>{" "}
                        {activeEmailLead.specs.roofingSystem}
                      </p>
                      <p>
                        <strong className="text-[#0F2447]">
                          2. Insulation:
                        </strong>{" "}
                        {activeEmailLead.specs.insulation}
                      </p>
                      <p>
                        <strong className="text-[#0F2447]">
                          3. Linear / Deck:
                        </strong>{" "}
                        {activeEmailLead.specs.linearDeck}
                      </p>
                      <p>
                        <strong className="text-[#0F2447]">
                          4. Capping / Flashing:
                        </strong>{" "}
                        {activeEmailLead.specs.cappingFlashing ||
                          "Skip / Standard Supply"}
                      </p>
                      <p>
                        <strong className="text-[#0F2447]">5. Foam:</strong>{" "}
                        {activeEmailLead.specs.foam}
                      </p>
                      <p>
                        <strong className="text-[#0F2447]">6. Coating:</strong>{" "}
                        {activeEmailLead.specs.coating}
                      </p>
                      <p className="pt-1 border-t border-slate-200">
                        <strong className="text-[#0F2447]">
                          Location &amp; Deadline:
                        </strong>{" "}
                        {activeEmailLead.customer.location} &middot; Due{" "}
                        {activeEmailLead.customer.quotationDeadline}
                      </p>
                      {activeEmailLead.attachment && (
                        <p className="flex items-center gap-1.5 font-semibold text-blue-700 pt-1">
                          <Paperclip className="h-3.5 w-3.5 shrink-0" />
                          {activeEmailLead.attachment.name}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Email Claim / Locked Action */}
                  <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
                    {activeEmailLead.status === "claimed" ? (
                      <>
                        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
                          <span className="inline-flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            Claimed by {activeEmailLead.claimedBy}
                          </span>
                          <button
                            type="button"
                            disabled
                            className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] text-emerald-700 cursor-not-allowed"
                          >
                            Locked
                          </button>
                        </div>
                        <a
                          href={`mailto:${activeEmailLead.customer.email}?subject=${encodeURIComponent(
                            `Roofera Quotation — ${activeEmailLead.customer.company}`
                          )}`}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#0F2447] hover:bg-slate-50 transition-colors"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Reply Client via Email</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={claimingId === activeEmailLead.id}
                        onClick={() =>
                          handleClaim(activeEmailLead.id, "Email Inbox")
                        }
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2447] px-4 py-3.5 text-xs sm:text-sm font-bold text-white hover:bg-[#1B3663] shadow-md transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {claimingId === activeEmailLead.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4 text-[#C99B3B]" />
                        )}
                        <span>
                          Accept &amp; Claim via Email ({activeAgent})
                        </span>
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-500 text-center my-auto">
                  No quotes received yet.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT HALF: FULL-HEIGHT MOCK WHATSAPP GROUP */}
        <section
          aria-label="Full-Screen Mock WhatsApp Group"
          className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#EFEAE2] shadow-md min-h-[580px] lg:h-[calc(100vh-10.5rem)]"
        >
          {/* WhatsApp Header */}
          <div className="flex items-center justify-between bg-[#075E54] px-5 py-3.5 text-white shrink-0">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-[#075E54]">
                <Users className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold">
                  Roofera Sales &amp; QS Dispatch Group
                </h2>
                <p className="text-[11px] text-emerald-100 truncate max-w-[300px]">
                  {agents.slice(0, 3).join(", ")}, Roofera Alert Bot
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp Mock</span>
            </span>
          </div>

          {/* Full-Height Scrollable WhatsApp Stream */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {leads.map((lead) => {
              const isClaimed = lead.status === "claimed";
              return (
                <div key={lead.id} className="space-y-2">
                  <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white p-4 shadow-sm text-xs text-slate-800">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-extrabold text-[#075E54]">
                        Roofera Lead Bot
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(lead.createdAt)}
                      </span>
                    </div>

                    <p className="text-sm font-extrabold text-[#0F2447]">
                      New Quote Inquiry — {lead.customer.company}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-amber-700">
                      Sector: {lead.specs.category || "General Roofing"}
                    </p>

                    <ul className="mt-2.5 space-y-1 text-xs text-slate-700">
                      <li>
                        <strong>Client:</strong> {lead.customer.name} (
                        {lead.customer.phone})
                      </li>
                      <li>
                        <strong>Roof &amp; Coating:</strong>{" "}
                        {lead.specs.roofingSystem} &middot; {lead.specs.coating}
                      </li>
                      <li>
                        <strong>Layers:</strong> {lead.specs.insulation} /{" "}
                        {lead.specs.linearDeck} / {lead.specs.foam}
                      </li>
                      <li>
                        <strong>Site &amp; Deadline:</strong>{" "}
                        {lead.customer.location} &middot; Due{" "}
                        {lead.customer.quotationDeadline}
                      </li>
                      {lead.attachment && (
                        <li className="text-blue-700 font-semibold">
                          <strong>Attachment:</strong> {lead.attachment.name}
                        </li>
                      )}
                    </ul>

                    <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-2">
                      {isClaimed ? (
                        <>
                          <button
                            type="button"
                            disabled
                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-bold text-slate-500 cursor-not-allowed"
                          >
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            <span>
                              Accepted &amp; Locked — Claimed by{" "}
                              {lead.claimedBy}
                            </span>
                          </button>
                          <a
                            href={buildWhatsAppClientUrl(lead)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>
                              Open WhatsApp to Message {lead.customer.name}
                            </span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={claimingId === lead.id}
                          onClick={() =>
                            handleClaim(lead.id, "WhatsApp Group")
                          }
                          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-xs sm:text-sm font-extrabold text-[#063A22] hover:bg-[#20BD5A] shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {claimingId === lead.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                          <span>Accept Lead ({activeAgent})</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {isClaimed && (
                    <div className="flex justify-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCF8C6] border border-emerald-300/70 px-3.5 py-1 text-[11px] font-semibold text-emerald-950 shadow-xs">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                        Claimed by {lead.claimedBy} &middot;{" "}
                        {formatDateTime(lead.claimedAt)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
