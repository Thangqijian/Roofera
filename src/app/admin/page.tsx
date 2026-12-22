"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Inbox,
  BarChart3,
  Users,
  ArrowUpRight,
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
    label: "Leads & Omni-Channel Sync",
    subtitle: "Table · Email · WhatsApp",
    icon: Inbox,
  },
  {
    key: "analytics",
    label: "Behaviour & Funnel Analytics",
    subtitle: "Views & 6-Step Drop-Off",
    icon: BarChart3,
  },
  {
    key: "contacts",
    label: "Contact Directory Editor",
    subtitle: "Live /contact CRUD",
    icon: Users,
  },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTabKey>("leads");

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Admin Header Banner */}
      <section className="relative overflow-hidden bg-[#09172E] text-white border-b border-white/10">
        <div aria-hidden="true" className="absolute inset-0 bg-architectural-grid opacity-40" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-10 pb-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C99B3B]/40 bg-[#C99B3B]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F3D28B]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>No-Auth Prototype Showcase</span>
              </div>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Roofera Internal Operations &amp; Demo Console
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 max-w-2xl">
                Test instant lead claiming across Table, Mock Email, and Mock
                WhatsApp Group, monitor live user funnel telemetry, and update
                the public Contact Directory.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href="/select"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99B3B] px-4 py-2.5 text-xs font-bold text-[#09172E] hover:bg-[#D8AD4F] transition-colors"
              >
                <span>Submit Test Lead</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
              >
                <span>View Public /contact</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 3-Tab Navigation Bar */}
          <div
            role="tablist"
            aria-label="Admin Demo Sections"
            className="mt-7 grid grid-cols-1 gap-2 sm:grid-cols-3"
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
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#C99B3B] bg-[#0F2447] text-white shadow-md"
                      : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      isSelected
                        ? "bg-[#C99B3B] text-[#09172E]"
                        : "bg-white/10 text-[#F3D28B]"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate text-sm font-bold">
                      {tab.label}
                    </span>
                    <span className="block truncate font-mono text-[10px] text-slate-400">
                      {tab.subtitle}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Tab Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === "leads" && <LeadsSyncTab />}
        {activeTab === "analytics" && <AnalyticsTab />}
        {activeTab === "contacts" && <ContactsEditorTab />}
      </div>
    </div>
  );
}
