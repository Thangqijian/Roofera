"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Inbox,
  BarChart3,
  Users,
  ArrowUpRight,
  Maximize2,
} from "lucide-react";
import { LeadsSyncTab } from "@/components/admin/LeadsSyncTab";
import { AnalyticsTab } from "@/components/admin/AnalyticsTab";
import { ContactsEditorTab } from "@/components/admin/ContactsEditorTab";

type AdminTabKey = "leads" | "analytics" | "contacts";

const TABS: {
  key: AdminTabKey;
  label: string;
  subtitle: string;
  icon: typeof Inbox;
}[] = [
  {
    key: "leads",
    label: "Incoming Leads & Inbox",
    subtitle: "Synced Table, Email & WhatsApp",
    icon: Inbox,
  },
  {
    key: "analytics",
    label: "Website Behaviour",
    subtitle: "Page Views & Quote Funnel",
    icon: BarChart3,
  },
  {
    key: "contacts",
    label: "Contact Directory",
    subtitle: "Edit Team Photos & Details",
    icon: Users,
  },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTabKey>("leads");

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Compact Navy Title Banner */}
      <section className="relative overflow-hidden bg-[#0F2447] text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-architectural-grid opacity-30"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C99B3B]/45 bg-[#C99B3B]/15 px-3 py-1 text-xs font-bold text-[#F3D28B]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Admin Demo Console</span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Roofera Operations Dashboard
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 max-w-2xl">
                Manage incoming customer quotes across Email &amp; WhatsApp,
                monitor website activity, and update your public contact page.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href="/agent-inbox"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99B3B] px-4 py-2.5 text-xs font-bold text-[#09172E] hover:bg-[#D8AD4F] transition-colors"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Full-Screen Inbox Demo</span>
              </Link>
              <Link
                href="/select"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
              >
                <span>Submit Test Quote</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
              >
                <span>View Contact Page</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Bright, User-Friendly Light Tab Bar (Outside Dark Header) */}
      <div className="border-b border-slate-200 bg-white shadow-xs">
        <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6 lg:px-8">
          <div
            role="tablist"
            aria-label="Admin Dashboard Sections"
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-3.5 rounded-xl border-2 px-4 py-3 text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#0F2447] bg-blue-50/75 text-[#0F2447] shadow-xs"
                      : "border-slate-200 bg-slate-50/60 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-[#0F2447]"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isSelected
                        ? "bg-[#0F2447] text-[#F3D28B] shadow-xs"
                        : "bg-white border border-slate-200 text-slate-500"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span
                      className={`block truncate text-sm font-extrabold ${
                        isSelected ? "text-[#0F2447]" : "text-slate-700"
                      }`}
                    >
                      {tab.label}
                    </span>
                    <span className="block truncate text-xs font-medium text-slate-500">
                      {tab.subtitle}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Tab Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === "leads" && <LeadsSyncTab />}
        {activeTab === "analytics" && <AnalyticsTab />}
        {activeTab === "contacts" && <ContactsEditorTab />}
      </div>
    </div>
  );
}
