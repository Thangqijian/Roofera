"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  Building2,
  AlertCircle,
  RefreshCw,
  Users,
  ArrowRight,
  Clock,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import type { ContactMember, ApiErrorEnvelope } from "@/types/roofera";
import { SmartImage } from "@/components/ui/SmartImage";

const HQ_MAP_QUERY =
  "33, Jalan Anggerik Mokara 31/51, Kota Kemuning, 40460 Shah Alam, Selangor";
const HQ_MAP_EMBED_URL =
  "https://maps.google.com/maps?q=33+Jalan+Anggerik+Mokara+31%2F51+Kota+Kemuning+40460+Shah+Alam+Selangor&t=&z=15&ie=UTF8&iwloc=&output=embed";
const HQ_MAP_DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  HQ_MAP_QUERY
)}`;

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function ContactAvatar({
  src,
  name,
  large = false,
}: {
  src: string;
  name: string;
  large?: boolean;
}) {
  const sizeClass = large ? "h-16 w-16 text-lg" : "h-16 w-16 text-lg";
  const initialsFallback = (
    <div
      className={`${sizeClass} shrink-0 rounded-2xl bg-[#0F2447] text-[#F3D28B] font-extrabold flex items-center justify-center border-2 border-[#C99B3B]/40`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );

  return (
    <SmartImage
      src={src}
      alt={name}
      tone="light"
      containerClassName={`${sizeClass} relative shrink-0 overflow-hidden rounded-2xl border-2 border-[#C99B3B]/40 bg-slate-100`}
      className="h-full w-full object-cover"
      fallback={initialsFallback}
    />
  );
}

export default function ContactPage() {
  const [contacts, setContacts] = useState<ContactMember[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/contacts", { cache: "no-store" });
      const data = (await res.json()) as {
        contacts?: ContactMember[];
      } & Partial<ApiErrorEnvelope>;

      if (!res.ok || !data.contacts) {
        setError(data.error?.message || "Failed to load Roofera contact directory.");
        return;
      }
      setContacts(data.contacts);
    } catch {
      setError("Network error while loading contacts. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchContacts();
  }, [fetchContacts]);

  const handleCopyAddress = async (id: string, address: string) => {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2200);
    } catch {
      // Clipboard API may be blocked in non-HTTPS contexts
    }
  };

  const hqContacts = contacts.filter((c) => c.isHQ);
  const teamContacts = contacts.filter((c) => !c.isHQ);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Architectural Header */}
      <section className="relative overflow-hidden bg-[#0F2447] text-white py-14 sm:py-16">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-architectural-grid opacity-50"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#C99B3B]">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Technical &amp; Sales Directory</span>
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Connect with Roofera Sdn Bhd
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
                Speak directly with our Kota Kemuning HQ desk, business
                development specialists, or project &amp; QS engineers. Directory
                updates made in the Admin Portal reflect here immediately.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/select"
                className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-[#C99B3B] px-5 py-3 text-sm font-bold text-[#09172E] hover:bg-[#D8AD4F] transition-colors"
              >
                <span>Open Quote Builder</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Loading State */}
        {loading && (
          <div className="space-y-8 animate-pulse" aria-busy="true">
            <div className="h-80 rounded-3xl bg-slate-200" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-60 rounded-2xl bg-slate-200" />
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm max-w-xl mx-auto"
          >
            <AlertCircle
              className="mx-auto h-10 w-10 text-red-500"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-lg font-bold text-slate-900">
              Unable to Load Directory
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">{error}</p>
            <button
              type="button"
              onClick={fetchContacts}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F2447] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B3663] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && contacts.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm max-w-xl mx-auto">
            <Users
              className="mx-auto h-10 w-10 text-slate-400"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-lg font-bold text-[#0F2447]">
              No Directory Contacts Yet
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Add your headquarters and sales team contacts from the Admin Demo
              Contact Editor to populate this page.
            </p>
            <Link
              href="/admin"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F2447] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B3663]"
            >
              <span>Open Contact Editor</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}

        {/* Populated State */}
        {!loading && !error && contacts.length > 0 && (
          <div className="space-y-14">
            {/* Upgraded 2-Column Executive HQ & Technical Desk Section */}
            {hqContacts.length > 0 && (
              <section aria-labelledby="hq-heading">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F2447] text-[#C99B3B]">
                      <Building2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2
                        id="hq-heading"
                        className="text-lg font-extrabold uppercase tracking-wider text-[#0F2447]"
                      >
                        Headquarters &amp; Technical Desk
                      </h2>
                      <p className="text-xs text-slate-500">
                        Kota Kemuning Operations, Drafting &amp; Roll-Forming Coordination
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-slate-600 shadow-xs">
                    <ShieldCheck
                      className="h-3.5 w-3.5 text-[#C99B3B]"
                      aria-hidden="true"
                    />
                    SSM Reg: 201001025208 (909122-K)
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {hqContacts.map((hq) => {
                    const waDigits = hq.whatsapp.replace(/\D/g, "");
                    const isCopied = copiedId === hq.id;
                    const addressText = hq.role || HQ_MAP_QUERY;

                    return (
                      <div
                        key={hq.id}
                        className="overflow-hidden rounded-3xl border border-[#C99B3B]/35 bg-[#0F2447] text-white shadow-2xl"
                      >
                        <div className="grid grid-cols-1 lg:grid-cols-12">
                          {/* Left: Executive HQ Info & Quick Actions */}
                          <div className="relative p-6 sm:p-8 lg:col-span-7 lg:p-10 flex flex-col justify-between">
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-architectural-grid opacity-30"
                            />
                            <div className="relative z-10">
                              <div className="flex flex-wrap items-center gap-3">
                                <ContactAvatar
                                  src={hq.avatarUrl}
                                  name={hq.name}
                                  large
                                />
                                <div>
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C99B3B]/20 border border-[#C99B3B]/50 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#F3D28B]">
                                    {hq.department || "Headquarters & Technical Desk"}
                                  </span>
                                  <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                                    {hq.name}
                                  </h3>
                                </div>
                              </div>

                              {/* Address Card with Copy + Directions */}
                              <div className="mt-6 rounded-2xl border border-white/10 bg-[#09172E]/70 p-4 sm:p-5">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-start gap-2.5 min-w-0">
                                    <MapPin
                                      className="mt-0.5 h-4 w-4 shrink-0 text-[#C99B3B]"
                                      aria-hidden="true"
                                    />
                                    <div>
                                      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                                        Office &amp; Technical Desk Address
                                      </p>
                                      <p className="mt-1 text-sm font-medium text-slate-100 leading-relaxed">
                                        {addressText}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleCopyAddress(hq.id, addressText)
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/15 transition-colors cursor-pointer"
                                  >
                                    {isCopied ? (
                                      <>
                                        <Check
                                          className="h-3.5 w-3.5 text-emerald-400"
                                          aria-hidden="true"
                                        />
                                        <span className="text-emerald-300">
                                          Address Copied
                                        </span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy
                                          className="h-3.5 w-3.5 text-[#C99B3B]"
                                          aria-hidden="true"
                                        />
                                        <span>Copy Address</span>
                                      </>
                                    )}
                                  </button>

                                  <a
                                    href={HQ_MAP_DIRECTIONS_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#C99B3B]/40 bg-[#C99B3B]/15 px-3 py-1.5 text-xs font-semibold text-[#F3D28B] hover:bg-[#C99B3B]/25 transition-colors"
                                  >
                                    <ExternalLink
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    <span>Open in Google Maps</span>
                                  </a>
                                </div>
                              </div>

                              {/* Operating Hours & Response Guarantee */}
                              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                                  <Clock
                                    className="h-4 w-4 shrink-0 text-[#C99B3B]"
                                    aria-hidden="true"
                                  />
                                  <div className="text-xs">
                                    <p className="font-semibold text-white">
                                      Mon – Fri: 8:30 AM – 5:30 PM
                                    </p>
                                    <p className="text-slate-300">
                                      Sat: 8:30 AM – 1:00 PM
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                                  <ShieldCheck
                                    className="h-4 w-4 shrink-0 text-[#C99B3B]"
                                    aria-hidden="true"
                                  />
                                  <div className="text-xs">
                                    <p className="font-semibold text-white">
                                      CIDB Certified Contractor
                                    </p>
                                    <p className="text-slate-300">
                                      1–2 Hr QS Technical Response
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="relative z-10 mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                              <a
                                href={`tel:${hq.phone.replace(/\s+/g, "")}`}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-xs font-bold text-white hover:bg-white/20 transition-colors"
                              >
                                <Phone
                                  className="h-4 w-4 text-[#C99B3B]"
                                  aria-hidden="true"
                                />
                                <span>{hq.phone}</span>
                              </a>
                              <a
                                href={`https://wa.me/${waDigits}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-500 transition-colors shadow-sm"
                              >
                                <MessageCircle
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                                <span>WhatsApp Desk</span>
                              </a>
                              <a
                                href={`mailto:${hq.email}`}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C99B3B]/50 bg-[#C99B3B]/15 px-4 py-3 text-xs font-mono font-semibold text-[#F3D28B] hover:bg-[#C99B3B]/25 transition-colors truncate"
                              >
                                <Mail
                                  className="h-4 w-4 shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="truncate">{hq.email}</span>
                              </a>
                            </div>
                          </div>

                          {/* Right: Interactive Embedded Google Map with Shimmer Loader */}
                          <div className="relative min-h-[290px] lg:col-span-5 lg:min-h-full bg-[#09172E] border-t border-white/10 lg:border-t-0 lg:border-l">
                            {!mapLoaded && (
                              <div
                                aria-hidden="true"
                                className="absolute inset-0 z-0 skeleton-shimmer-dark flex items-center justify-center"
                              >
                                <span className="rounded-full bg-[#09172E]/80 px-3.5 py-1.5 text-xs font-semibold text-slate-200 border border-white/15">
                                  Loading Kota Kemuning Map...
                                </span>
                              </div>
                            )}
                            <iframe
                              title="Roofera Sdn Bhd Headquarters Location Map"
                              src={HQ_MAP_EMBED_URL}
                              loading="lazy"
                              onLoad={() => setMapLoaded(true)}
                              referrerPolicy="no-referrer-when-downgrade"
                              className={`relative z-10 h-full w-full min-h-[290px] border-0 grayscale-[15%] contrast-[1.05] transition-opacity duration-500 ${
                                mapLoaded ? "opacity-100" : "opacity-0"
                              }`}
                            />
                            <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between rounded-xl border border-white/15 bg-[#09172E]/85 px-3.5 py-2 backdrop-blur-md">
                              <span className="font-mono text-[11px] font-semibold text-white">
                                Kota Kemuning, Shah Alam
                              </span>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#F3D28B]">
                                Selangor HQ
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Team Directory Grid */}
            {teamContacts.length > 0 && (
              <section aria-labelledby="team-heading">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users
                      className="h-5 w-5 text-[#C99B3B]"
                      aria-hidden="true"
                    />
                    <h2
                      id="team-heading"
                      className="text-lg font-extrabold uppercase tracking-wider text-[#0F2447]"
                    >
                      Project, Sales &amp; Technical Specialists
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-slate-500">
                    {teamContacts.length} specialists listed
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {teamContacts.map((member) => {
                    const waDigits = member.whatsapp.replace(/\D/g, "");
                    return (
                      <article
                        key={member.id}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-[#C99B3B]/60 hover:shadow-md"
                      >
                        <div>
                          <div className="flex items-start gap-4">
                            <ContactAvatar
                              src={member.avatarUrl}
                              name={member.name}
                            />
                            <div className="min-w-0">
                              <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F2447]">
                                {member.department}
                              </span>
                              <h3 className="mt-1.5 text-lg font-extrabold text-[#0F2447] truncate">
                                {member.name}
                              </h3>
                              <p className="text-xs font-medium text-slate-600 line-clamp-2">
                                {member.role}
                              </p>
                            </div>
                          </div>

                          <dl className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
                            <div className="flex items-center gap-2.5 text-slate-700">
                              <Phone
                                className="h-3.5 w-3.5 shrink-0 text-[#C99B3B]"
                                aria-hidden="true"
                              />
                              <span className="font-mono font-medium">
                                {member.phone}
                              </span>
                            </div>
                            <div className="flex items-center gap-2.5 text-slate-700 min-w-0">
                              <Mail
                                className="h-3.5 w-3.5 shrink-0 text-[#C99B3B]"
                                aria-hidden="true"
                              />
                              <span className="font-mono truncate">
                                {member.email}
                              </span>
                            </div>
                          </dl>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-2.5 pt-4 border-t border-slate-100">
                          <a
                            href={`https://wa.me/${waDigits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                          >
                            <MessageCircle
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>WhatsApp</span>
                          </a>
                          <a
                            href={`mailto:${member.email}`}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-[#0F2447] hover:bg-slate-50 transition-colors"
                          >
                            <Mail
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Email</span>
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
