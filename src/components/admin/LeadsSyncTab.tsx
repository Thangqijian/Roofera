"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  RefreshCw,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  UserCheck,
  AlertCircle,
  Paperclip,
  Loader2,
  Inbox,
  ShieldAlert,
  ArrowRight,
  Users,
  Send,
  Maximize2,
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

export function LeadsSyncTab() {
  const [leads, setLeads] = useState<LeadRequest[]>([]);
  const [agents, setAgents] = useState<string[]>(FALLBACK_AGENTS);
  const [activeAgent, setActiveAgent] = useState<string>(FALLBACK_AGENTS[0]);
  const [selectedEmailLeadId, setSelectedEmailLeadId] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [reassigningId, setReassigningId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "warning" | "error";
    text: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [leadsRes, contactsRes] = await Promise.all([
        fetch("/api/leads", { cache: "no-store" }),
        fetch("/api/contacts", { cache: "no-store" }),
      ]);

      const leadsData = (await leadsRes.json()) as {
        leads?: LeadRequest[];
      } & Partial<ApiErrorEnvelope>;

      if (!leadsRes.ok || !leadsData.leads) {
        setError(leadsData.error?.message || "Unable to fetch lead inquiries.");
        return;
      }

      setLeads(leadsData.leads);
      setSelectedEmailLeadId((prev) => {
        if (prev && leadsData.leads?.some((l) => l.id === prev)) return prev;
        return leadsData.leads?.[0]?.id || null;
      });

      if (contactsRes.ok) {
        const contactsData = (await contactsRes.json()) as {
          contacts?: ContactMember[];
        };
        const contactNames = (contactsData.contacts || [])
          .filter((c) => !c.isHQ)
          .map((c) => c.name);
        if (contactNames.length > 0) {
          setAgents(contactNames);
          setActiveAgent((prev) =>
            contactNames.includes(prev) ? prev : contactNames[0]
          );
        }
      }
    } catch {
      setError("Network error loading leads. Please retry.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleClaim = async (leadId: string, sourceChannel: string) => {
    if (claimingId) return;
    setClaimingId(leadId);
    setFeedback(null);

    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(leadId)}/claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentName: activeAgent }),
      });

      const data = (await res.json()) as {
        lead?: LeadRequest;
      } & Partial<ApiErrorEnvelope>;

      if (res.status === 409) {
        setFeedback({
          type: "warning",
          text:
            data.error?.message ||
            "This lead was already claimed. Syncing latest status...",
        });
        await loadData();
        return;
      }

      if (!res.ok || !data.lead) {
        setFeedback({
          type: "error",
          text: data.error?.message || "Failed to claim lead.",
        });
        return;
      }

      const updatedLead = data.lead;
      setLeads((prev) =>
        prev.map((l) => (l.id === updatedLead.id ? updatedLead : l))
      );
      setFeedback({
        type: "success",
        text: `Synced via ${sourceChannel}: Lead claimed by ${updatedLead.claimedBy}. Accept buttons disabled across Table, Email & WhatsApp.`,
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
      const res = await fetch(`/api/leads/${encodeURIComponent(leadId)}/claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentName: targetAgent, reassign: true }),
      });

      const data = (await res.json()) as {
        lead?: LeadRequest;
      } & Partial<ApiErrorEnvelope>;

      if (!res.ok || !data.lead) {
        setFeedback({
          type: "error",
          text: data.error?.message || "Failed to assign lead.",
        });
        return;
      }

      const updatedLead = data.lead;
      setLeads((prev) =>
        prev.map((l) => (l.id === updatedLead.id ? updatedLead : l))
      );
      setFeedback({
        type: "success",
        text: `Admin reassigned lead to ${updatedLead.claimedBy}. Updated across all channels.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while reassigning lead.",
      });
    } finally {
      setReassigningId(null);
    }
  };

  const pendingCount = leads.filter((l) => l.status === "pending").length;
  const claimedCount = leads.filter((l) => l.status === "claimed").length;
  const activeEmailLead =
    leads.find((l) => l.id === selectedEmailLeadId) || leads[0] || null;

  return (
    <div className="space-y-6">
      {/* Demo Agent Switcher & Sync Control Bar */}
      <div className="rounded-2xl border border-[#C99B3B]/40 bg-[#0F2447] text-white p-5 shadow-md">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C99B3B] text-[#09172E]">
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#F3D28B]">
                  Live Demo Agent Switcher
                </p>
                <p className="text-sm font-bold text-white">
                  Simulate claiming from any channel
                </p>
              </div>
            </div>

            <div className="sm:ml-3">
              <label htmlFor="demo-agent-select" className="sr-only">
                Active Sales Agent
              </label>
              <select
                id="demo-agent-select"
                value={activeAgent}
                onChange={(e) => setActiveAgent(e.target.value)}
                className="w-full sm:w-auto rounded-xl border border-white/20 bg-[#09172E] px-4 py-2.5 text-sm font-bold text-[#F3D28B] focus:border-[#C99B3B]"
              >
                {agents.map((agent) => (
                  <option key={agent} value={agent}>
                    Acting as: {agent}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 px-3 py-1.5 text-xs font-bold text-amber-200">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {pendingCount} Pending
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-3 py-1.5 text-xs font-bold text-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {claimedCount} Claimed
            </span>
            <Link
              href="/agent-inbox"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99B3B] px-3.5 py-2 text-xs font-bold text-[#09172E] hover:bg-[#D8AD4F] transition-colors shadow-xs"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Full-Screen Demo</span>
            </Link>
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status Toast / Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : feedback.type === "warning"
              ? "border-amber-200 bg-amber-50 text-amber-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : feedback.type === "warning" ? (
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-bold underline opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && leads.length === 0 && (
        <div className="space-y-4 animate-pulse" aria-busy="true">
          <div className="h-56 rounded-2xl bg-slate-200" />
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="h-80 rounded-2xl bg-slate-200" />
            <div className="h-80 rounded-2xl bg-slate-200" />
          </div>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm"
        >
          <AlertCircle className="mx-auto h-9 w-9 text-red-500" />
          <h3 className="mt-3 text-base font-bold text-slate-900">
            Could Not Load Lead Queue
          </h3>
          <p className="mt-1 text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={loadData}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0F2447] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1B3663] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && leads.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <Inbox className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-lg font-bold text-[#0F2447]">
            No Lead Inquiries Yet
          </h3>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            Complete the 6-step Product Selection configurator to watch a live
            lead appear simultaneously in the table, email inbox, and WhatsApp
            dispatch group.
          </p>
          <Link
            href="/select"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F2447] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B3663]"
          >
            <span>Open Product Configurator</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Populated State */}
      {!error && leads.length > 0 && (
        <>
          {/* 1. Master Lead Queue Table */}
          <section
            aria-label="Master Lead Queue"
            className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-6 py-4 bg-slate-50">
              <div>
                <h2 className="text-base font-extrabold text-[#0F2447]">
                  1. Master Lead Queue &amp; Admin Assignment
                </h2>
                <p className="text-xs text-slate-500">
                  Real-time database state backed by <code className="font-mono">data/db.json</code>
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500">
                {leads.length} total inquiries
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50/70 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Client &amp; Site</th>
                    <th className="px-5 py-3">Roofing Specification</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Agent Claim</th>
                    <th className="px-5 py-3">Admin Assign</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {leads.map((lead) => {
                    const isClaimed = lead.status === "claimed";
                    const isBusy =
                      claimingId === lead.id || reassigningId === lead.id;

                    return (
                      <tr
                        key={lead.id}
                        className="hover:bg-slate-50/70 transition-colors align-top"
                      >
                        <td className="px-5 py-4 min-w-[200px]">
                          <p className="font-bold text-[#0F2447]">
                            {lead.customer.name}
                          </p>
                          <p className="text-xs font-semibold text-slate-700">
                            {lead.customer.company}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {lead.customer.location}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                            Deadline: {lead.customer.quotationDeadline}
                          </p>
                        </td>

                        <td className="px-5 py-4 min-w-[220px]">
                          <p className="font-semibold text-slate-900">
                            {lead.specs.roofingSystem}
                          </p>
                          <p className="text-xs text-slate-600">
                            {lead.specs.coating} &middot; {lead.specs.insulation}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {lead.specs.linearDeck}
                          </p>
                          {lead.attachment && (
                            <span className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-[#FBF5E6] border border-[#C99B3B]/40 px-2 py-0.5 text-[11px] font-mono text-[#0F2447] max-w-[220px] truncate">
                              <Paperclip className="h-3 w-3 shrink-0" />
                              <span className="truncate">
                                {lead.attachment.name}
                              </span>
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          {isClaimed ? (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                Claimed by {lead.claimedBy}
                              </span>
                              <p className="font-mono text-[10px] text-slate-400 pl-1">
                                {formatDateTime(lead.claimedAt)}
                              </p>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-800">
                              <Clock className="h-3.5 w-3.5 text-amber-600" />
                              Pending Claim
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          <button
                            type="button"
                            disabled={isClaimed || isBusy}
                            onClick={() => handleClaim(lead.id, "Lead Table")}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                              isClaimed
                                ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                                : "bg-[#0F2447] text-white hover:bg-[#1B3663] cursor-pointer shadow-sm"
                            }`}
                          >
                            {claimingId === lead.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {isClaimed
                                ? `Claimed`
                                : `Accept as ${activeAgent.split(" ")[0]}`}
                            </span>
                          </button>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          <label
                            htmlFor={`assign-${lead.id}`}
                            className="sr-only"
                          >
                            Admin assign agent for {lead.customer.company}
                          </label>
                          <select
                            id={`assign-${lead.id}`}
                            disabled={isBusy}
                            value={lead.claimedBy || ""}
                            onChange={(e) => {
                              if (e.target.value) {
                                void handleAdminReassign(
                                  lead.id,
                                  e.target.value
                                );
                              }
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-[#0F2447] disabled:opacity-50"
                          >
                            <option value="">
                              {isClaimed ? "Reassign..." : "Assign agent..."}
                            </option>
                            {agents.map((agent) => (
                              <option key={agent} value={agent}>
                                {agent}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* 2. Synced Mock Email Client & Mock WhatsApp Group Panels */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* LEFT: Mock Email Client */}
            <section
              aria-label="Mock Email Client"
              className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
            >
              {/* Email Top Chrome */}
              <div className="flex items-center justify-between bg-[#0F2447] px-5 py-3.5 text-white">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#C99B3B]" aria-hidden="true" />
                  <div>
                    <h2 className="text-sm font-bold">
                      Mock Email Client &middot; Roofera Sales Inbox
                    </h2>
                    <p className="font-mono text-[10px] text-slate-300">
                      sales@roofera.com.my &middot; Synced with Lead Queue
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#F3D28B]">
                  {leads.length} msgs
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 flex-1 min-h-[420px]">
                {/* Message list */}
                <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-slate-200 divide-y divide-slate-100 max-h-[440px] overflow-y-auto bg-slate-50/50">
                  {leads.map((lead) => {
                    const isSelected = activeEmailLead?.id === lead.id;
                    const isClaimed = lead.status === "claimed";
                    return (
                      <button
                        key={lead.id}
                        type="button"
                        onClick={() => setSelectedEmailLeadId(lead.id)}
                        className={`w-full p-3.5 text-left transition-colors cursor-pointer ${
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
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              isClaimed ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                            title={isClaimed ? "Claimed" : "Pending"}
                          />
                        </div>
                        <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-700">
                          [Spec] {lead.specs.roofingSystem} ({lead.specs.coating})
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-slate-400">
                          {isClaimed
                            ? `Claimed by ${lead.claimedBy}`
                            : "Awaiting sales claim"}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Email detail pane */}
                <div className="sm:col-span-7 p-5 flex flex-col justify-between">
                  {activeEmailLead && (
                    <>
                      <div className="space-y-4">
                        <div className="border-b border-slate-100 pb-3">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                            Incoming Lead Notification &middot;{" "}
                            {formatDateTime(activeEmailLead.createdAt)}
                          </p>
                          <h3 className="mt-1 text-sm font-extrabold text-[#0F2447]">
                            New Inquiry: {activeEmailLead.customer.company} —{" "}
                            {activeEmailLead.specs.roofingSystem}
                          </h3>
                          <p className="mt-1 text-xs text-slate-600">
                            From: <strong>{activeEmailLead.customer.name}</strong>{" "}
                            &lt;{activeEmailLead.customer.email}&gt;
                          </p>
                        </div>

                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1.5 text-slate-700">
                          <p>
                            <strong className="text-[#0F2447]">Sector:</strong>{" "}
                            {activeEmailLead.specs.category || "Industrial"}
                          </p>
                          <p>
                            <strong className="text-[#0F2447]">Assembly:</strong>{" "}
                            {activeEmailLead.specs.roofingSystem} +{" "}
                            {activeEmailLead.specs.coating}
                          </p>
                          <p>
                            <strong className="text-[#0F2447]">
                              Insulation / Liner:
                            </strong>{" "}
                            {activeEmailLead.specs.insulation} /{" "}
                            {activeEmailLead.specs.linearDeck}
                          </p>
                          <p>
                            <strong className="text-[#0F2447]">
                              Site &amp; Deadline:
                            </strong>{" "}
                            {activeEmailLead.customer.location} (Due{" "}
                            {activeEmailLead.customer.quotationDeadline})
                          </p>
                          {activeEmailLead.attachment && (
                            <p className="pt-1 flex items-center gap-1.5 font-mono text-[11px] text-[#0F2447]">
                              <Paperclip className="h-3.5 w-3.5 text-[#C99B3B]" />
                              {activeEmailLead.attachment.name}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Email Claim Action */}
                      <div className="mt-5 pt-4 border-t border-slate-100">
                        {activeEmailLead.status === "claimed" ? (
                          <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
                            <span className="inline-flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              Claimed by {activeEmailLead.claimedBy}
                            </span>
                            <button
                              type="button"
                              disabled
                              className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] text-emerald-700 opacity-70 cursor-not-allowed"
                            >
                              Accepted
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={claimingId === activeEmailLead.id}
                            onClick={() =>
                              handleClaim(
                                activeEmailLead.id,
                                "Mock Email Client"
                              )
                            }
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2447] px-4 py-3 text-xs font-bold text-white hover:bg-[#1B3663] shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {claimingId === activeEmailLead.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Send className="h-4 w-4 text-[#C99B3B]" />
                            )}
                            <span>
                              Accept &amp; Claim Lead via Email ({activeAgent})
                            </span>
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </section>

            {/* RIGHT: Mock WhatsApp Group */}
            <section
              aria-label="Mock WhatsApp Group"
              className="flex flex-col rounded-2xl border border-slate-200 bg-[#EFEAE2] shadow-sm overflow-hidden"
            >
              {/* WhatsApp Header */}
              <div className="flex items-center justify-between bg-[#075E54] px-5 py-3.5 text-white">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-[#075E54] font-bold">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold">
                      Roofera Sales &amp; QS Dispatch
                    </h2>
                    <p className="text-[11px] text-emerald-100 truncate max-w-[260px]">
                      {agents.slice(0, 3).join(", ")}, Roofera Bot
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold">
                  <MessageCircle className="h-3 w-3" />
                  Live Sync
                </span>
              </div>

              {/* Chat Bubbles Stream */}
              <div className="p-4 space-y-4 max-h-[440px] overflow-y-auto flex-1">
                {leads.map((lead) => {
                  const isClaimed = lead.status === "claimed";
                  return (
                    <div key={lead.id} className="space-y-1.5">
                      {/* Bot Dispatch Bubble */}
                      <div className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white p-4 shadow-sm border border-slate-200/80 text-xs text-slate-800">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="font-extrabold text-[#075E54]">
                            Roofera Lead Bot
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {formatDateTime(lead.createdAt)}
                          </span>
                        </div>

                        <p className="font-bold text-[#0F2447]">
                          New Specification Alert — {lead.customer.company}
                        </p>
                        <ul className="mt-2 space-y-1 text-slate-700">
                          <li>
                            <strong>Contact:</strong> {lead.customer.name} (
                            {lead.customer.phone})
                          </li>
                          <li>
                            <strong>Roof:</strong> {lead.specs.roofingSystem} &middot;{" "}
                            {lead.specs.coating}
                          </li>
                          <li>
                            <strong>Layers:</strong> {lead.specs.insulation} /{" "}
                            {lead.specs.linearDeck}
                          </li>
                          <li>
                            <strong>Site:</strong> {lead.customer.location} &middot;
                            Due {lead.customer.quotationDeadline}
                          </li>
                        </ul>

                        <div className="mt-3 pt-2.5 border-t border-slate-100">
                          {isClaimed ? (
                            <button
                              type="button"
                              disabled
                              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-500 cursor-not-allowed"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Claimed by {lead.claimedBy}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={claimingId === lead.id}
                              onClick={() =>
                                handleClaim(lead.id, "Mock WhatsApp Group")
                              }
                              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-2 text-xs font-extrabold text-[#063A22] hover:bg-[#20BD5A] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {claimingId === lead.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              <span>Accept Lead ({activeAgent})</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* WhatsApp System Claim Confirmation Pill */}
                      {isClaimed && (
                        <div className="flex justify-center">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCF8C6] border border-emerald-300/60 px-3 py-1 text-[11px] font-semibold text-emerald-950 shadow-xs">
                            <CheckCircle2 className="h-3 w-3 text-emerald-700" />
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
        </>
      )}
    </div>
  );
}
