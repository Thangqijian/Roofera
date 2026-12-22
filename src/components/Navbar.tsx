"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShieldCheck, Layers, Phone, Home } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Overview", icon: Home },
  { href: "/select", label: "Quote Builder", icon: Layers },
  { href: "/contact", label: "Contact Us", icon: Phone },
];

export function RooferaLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 group">
      <svg
        width="38"
        height="34"
        viewBox="0 0 44 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      >
        {/* Outer architectural pitched roof chevron */}
        <path
          d="M3 25L22 5L41 25"
          stroke="#C99B3B"
          strokeWidth="3.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {/* Inner standing seam rib accent */}
        <path
          d="M11 26L22 14.5L33 26"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {/* Structural base beam */}
        <path
          d="M6 32H38"
          stroke="#94A3B8"
          strokeWidth="2"
          strokeLinecap="square"
        />
        {/* Gold architectural apex accent */}
        <rect x="20.2" y="21.5" width="3.6" height="6.5" fill="#C99B3B" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-extrabold tracking-[0.14em] text-white">
          ROOFERA
        </span>
        {!compact && (
          <span className="text-[10px] font-medium tracking-[0.24em] text-[#C99B3B] mt-0.5">
            SDN BHD
          </span>
        )}
      </span>
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0F2447]/95 backdrop-blur-md border-b border-white/10 shadow-sm">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          aria-label="Roofera Sdn Bhd Home"
          className="rounded-md py-1 focus-visible:outline-[#C99B3B]"
          onClick={() => setMobileOpen(false)}
        >
          <RooferaLogo />
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-1 lg:gap-2">
          {NAV_LINKS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3.5 py-2 text-sm font-medium rounded-md transition-colors ${
                  active
                    ? "text-white bg-white/10"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0 h-0.5 bg-[#C99B3B] rounded-full"
                  />
                )}
              </Link>
            );
          })}

          <div className="mx-2 h-5 w-px bg-white/15" aria-hidden="true" />

          <Link
            href="/admin"
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-semibold transition-all border ${
              isActive("/admin")
                ? "bg-[#C99B3B] text-[#09172E] border-[#C99B3B] shadow-sm"
                : "bg-white/5 text-[#F3D28B] border-[#C99B3B]/40 hover:bg-[#C99B3B]/15 hover:border-[#C99B3B]"
            }`}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Admin Demo</span>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="inline-flex md:hidden items-center justify-center rounded-md p-2 text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
        >
          {mobileOpen ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Menu className="h-6 w-6" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#09172E] px-4 py-4 space-y-1.5">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/10 text-white border-l-2 border-[#C99B3B]"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 text-[#C99B3B]" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className={`mt-2 flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold border transition-colors ${
              isActive("/admin")
                ? "bg-[#C99B3B] text-[#09172E] border-[#C99B3B]"
                : "bg-white/5 text-[#F3D28B] border-[#C99B3B]/40"
            }`}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Admin Demo Portal
          </Link>
        </div>
      )}
    </header>
  );
}
