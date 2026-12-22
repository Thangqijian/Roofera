"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart3,
  Eye,
  TrendingDown,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Activity,
  Layers,
} from "lucide-react";
import type {
  AnalyticsData,
  TrackedPagePath,
  FunnelStepKey,
  ApiErrorEnvelope,
} from "@/types/roofera";

const PAGE_LABELS: { path: TrackedPagePath; label: string }[] = [
  { path: "/", label: "Homepage & Showcase (/)" },
  { path: "/select", label: "Product Configurator (/select)" },
  { path: "/contact", label: "Contact Directory (/contact)" },
  { path: "/admin", label: "Admin Demo Portal (/admin)" },
];

const FUNNEL_LABELS: { key: FunnelStepKey; label: string }[] = [
  { key: "step1", label: "Step 1 · Roofing System" },
  { key: "step2", label: "Step 2 · Thermal Insulation" },
  { key: "step3", label: "Step 3 · Linear Deck" },
  { key: "step4", label: "Step 4 · Capping & Flashing" },
  { key: "step5", label: "Step 5 · Foam & Weather Seal" },
  { key: "step6", label: "Step 6 · Coating & Project Info" },
  { key: "submitted", label: "Submitted Lead Inquiries" },
];

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-MY", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AnalyticsTab() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analytics", { cache: "no-store" });
      const data = (await res.json()) as {
        analytics?: AnalyticsData;
      } & Partial<ApiErrorEnvelope>;

      if (!res.ok || !data.analytics) {
        setError(data.error?.message || "Failed to load behaviour analytics.");
        return;
      }
      setAnalytics(data.analytics);
    } catch {
      setError("Network error fetching analytics. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  if (loading && !analytics) {
    return (
      <div className="space-y-6 animate-pulse" aria-busy="true">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-80 rounded-2xl bg-slate-200" />
          <div className="h-80 rounded-2xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error && !analytics) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm"
      >
        <AlertCircle className="mx-auto h-9 w-9 text-red-500" />
        <h3 className="mt-3 text-base font-bold text-slate-900">
          Analytics Unavailable
        </h3>
        <p className="mt-1 text-sm text-slate-600">{error}</p>
        <button
          type="button"
          onClick={loadAnalytics}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0F2447] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1B3663] cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <BarChart3 className="mx-auto h-9 w-9 text-slate-400" />
        <p className="mt-2 text-sm text-slate-600">No telemetry recorded yet.</p>
      </div>
    );
  }

  const totalPageViews = Object.values(analytics.pageViews).reduce(
    (sum, v) => sum + v,
    0
  );
  const maxPageViews = Math.max(1, ...Object.values(analytics.pageViews));
  const funnelTop = Math.max(1, analytics.funnelSteps.step1);
  const conversionRate = analytics.funnelSteps.step1
    ? ((analytics.funnelSteps.submitted / analytics.funnelSteps.step1) * 100).toFixed(
        1
      )
    : "0.0";

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#0F2447]">
            Real-Time Behaviour &amp; Funnel Monitoring
          </h2>
          <p className="text-xs text-slate-500">
            Live page views and 6-step configurator drop-off persisted in{" "}
            <code className="font-mono">data/db.json</code>
          </p>
        </div>
        <button
          type="button"
          onClick={loadAnalytics}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F2447] hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Page Views
            </span>
            <Eye className="h-4 w-4 text-[#C99B3B]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold text-[#0F2447]">
            {totalPageViews}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Across all 4 tracked routes
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Configurator Starts
            </span>
            <Layers className="h-4 w-4 text-[#C99B3B]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold text-[#0F2447]">
            {analytics.funnelSteps.step1}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Users reaching Step 1 (Roofing)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Submitted Leads
            </span>
            <CheckCircle2
              className="h-4 w-4 text-emerald-600"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold text-emerald-700">
            {analytics.funnelSteps.submitted}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Completed 6-step spec forms
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Funnel Conversion
            </span>
            <TrendingDown
              className="h-4 w-4 text-[#0F2447]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold text-[#0F2447]">
            {conversionRate}%
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Step 1 &rarr; Final Submission
          </p>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Funnel Drop-off Bars */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-[#0F2447]">
                Product Configurator Funnel &amp; Drop-Off
              </h3>
              <p className="text-xs text-slate-500">
                Step-by-step retention relative to Step 1 starts
              </p>
            </div>
            <BarChart3 className="h-5 w-5 text-[#C99B3B]" aria-hidden="true" />
          </div>

          <div className="space-y-3.5">
            {FUNNEL_LABELS.map((item, idx) => {
              const count = analytics.funnelSteps[item.key] || 0;
              const retentionPct = Math.min(
                100,
                Math.round((count / funnelTop) * 100)
              );
              const prevCount =
                idx > 0
                  ? analytics.funnelSteps[FUNNEL_LABELS[idx - 1].key] || 0
                  : count;
              const dropOff =
                idx > 0 && prevCount > 0
                  ? Math.max(0, Math.round(((prevCount - count) / prevCount) * 100))
                  : 0;
              const isSubmitted = item.key === "submitted";

              return (
                <div key={item.key} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-bold ${
                        isSubmitted ? "text-emerald-800" : "text-slate-800"
                      }`}
                    >
                      {item.label}
                    </span>
                    <div className="flex items-center gap-2 font-mono">
                      {idx > 0 && dropOff > 0 && (
                        <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                          -{dropOff}% drop
                        </span>
                      )}
                      <span className="font-bold text-[#0F2447]">{count}</span>
                      <span className="text-slate-400 w-10 text-right">
                        ({retentionPct}%)
                      </span>
                    </div>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isSubmitted
                          ? "bg-emerald-600"
                          : idx === 0
                          ? "bg-[#0F2447]"
                          : "bg-gradient-to-r from-[#0F2447] to-[#C99B3B]"
                      }`}
                      style={{ width: `${Math.max(4, retentionPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Page Views + Recent Events */}
        <div className="lg:col-span-5 space-y-6">
          {/* Page Views Breakdown */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-extrabold text-[#0F2447] mb-4">
              Page Views by Route
            </h3>
            <div className="space-y-3.5">
              {PAGE_LABELS.map((item) => {
                const count = analytics.pageViews[item.path] || 0;
                const widthPct = Math.round((count / maxPageViews) * 100);
                return (
                  <div key={item.path} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 truncate">
                        {item.label}
                      </span>
                      <span className="font-mono font-bold text-[#0F2447]">
                        {count}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#0F2447]"
                        style={{ width: `${Math.max(3, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent Events Feed */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold text-[#0F2447] flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#C99B3B]" aria-hidden="true" />
                <span>Recent Live Events</span>
              </h3>
              <span className="font-mono text-[11px] text-slate-400">
                Last {analytics.recentEvents.length}
              </span>
            </div>

            {analytics.recentEvents.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                Navigate across pages or configurator steps to see live events.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1">
                {[...analytics.recentEvents].reverse().map((evt) => (
                  <li
                    key={evt.id}
                    className="flex items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          evt.type === "funnel_step"
                            ? "bg-[#FBF5E6] text-[#0F2447] border border-[#C99B3B]/40"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {evt.type === "funnel_step" ? "funnel" : "view"}
                      </span>
                      <span className="font-mono font-semibold text-slate-800 truncate">
                        {evt.target}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
                      {formatTimestamp(evt.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
