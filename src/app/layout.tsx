import type { Metadata } from "next";
import Link from "next/link";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Navbar, RooferaLogo } from "@/components/Navbar";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Roofera Sdn Bhd | The New Era of Roofing",
  description:
    "Malaysia's premier architectural and industrial metal roofing specialist. Over 25 years of experience, 200+ completed projects, and ~80 specialist installers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 antialiased">
        <AnalyticsTracker />
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="bg-[#09172E] text-slate-300 border-t border-white/10">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <div className="space-y-3">
                <RooferaLogo />
                <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                  Engineering leak-free standing seam, cliplock, and composite
                  architectural roofing assemblies across Malaysia.
                </p>
              </div>
              <div className="space-y-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-[#C99B3B]">
                  Headquarters
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  33, Jalan Anggerik Mokara 31/51, Kota Kemuning, 40460 Shah
                  Alam, Selangor, Malaysia
                </p>
                <p className="text-xs font-mono text-slate-400">
                  Tel: 012-221 2698 &middot; neohx@roofera.com.my
                </p>
              </div>
              <div className="space-y-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-[#C99B3B]">
                  Quick Navigation
                </h2>
                <ul className="space-y-1.5 text-sm">
                  <li>
                    <Link
                      href="/select"
                      className="text-slate-300 hover:text-white transition-colors"
                    >
                      Quote Builder &amp; Configurator
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/contact"
                      className="text-slate-300 hover:text-white transition-colors"
                    >
                      Technical Desk &amp; Team Directory
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin"
                      className="text-slate-300 hover:text-[#F3D28B] transition-colors"
                    >
                      Internal Operations Admin Demo
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
              <p>
                &copy; {new Date().getFullYear()} Roofera Sdn Bhd. All rights
                reserved.
              </p>
              <p className="font-mono text-slate-500">
                The New Era of Roofing &middot; Interactive Prototype
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
