"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bike,
  CheckCircle2,
  Compass,
  Layers,
  Moon,
  PackageCheck,
  Palette,
  RotateCcw,
  Send,
  Store,
  Sun,
  Truck,
  Utensils,
  X,
} from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";

interface JourneyItem {
  id: string;
  step: string;
  role: string;
  title: string;
  href: string;
  summary: string;
  highlights: string[];
  icon: React.ComponentType<{ className?: string }>;
}

const CORE_JOURNEYS: JourneyItem[] = [
  {
    id: "home-drawer",
    step: "Interface 1",
    role: "Buyer / Everyday User",
    title: "Master WeChat Drawer & GPS Search",
    href: "/",
    summary:
      "Single PWA home screen with Recently Used & Saved Spots, QR scanner, and GPS logistics search (private market sellers hidden).",
    highlights: ["4-Column Circular Grids", "Strict Search Privacy", "QR Scanner"],
    icon: Compass,
  },
  {
    id: "brand-extractor",
    step: "Interface 2",
    role: "Business Onboarding",
    title: "AI Logo-to-Theme Color Extractor",
    href: "/onboarding/brand",
    summary:
      "Upload any logo to extract WCAG-accessible CSS variables, preview your home-screen PWA icon, and launch a white-label storefront.",
    highlights: ["Canvas Color Clustering", "WCAG Contrast Check", "Custom Domain"],
    icon: Palette,
  },
  {
    id: "merchant-dispatch",
    step: "Interface 3",
    role: "Market Seller / Merchant",
    title: "15s Quick-Send & Porter PVC QR",
    href: "/merchant/dispatch",
    summary:
      "Scan QR bag, snap open-bag photo proof, set market closing-hour timer, and summon a zero-smartphone barrow porter.",
    highlights: ["Open-Bag Photo", "Closing-Hour Timer", "Porter PVC Neck QR"],
    icon: Send,
  },
  {
    id: "rider-active",
    step: "Interface 4",
    role: "Dispatch Rider / Porter",
    title: "Custody Handoff & 100m Geofence",
    href: "/rider/active",
    summary:
      "Scan at Gate Bike / Bus Park for instant porter payout, verify Double-QR + Seller 4-digit PIN, and fire 100m arrival alerts.",
    highlights: ["Double-QR + PIN", "100m Geofence Slider", "1-Tap GSM / Proxy"],
    icon: Bike,
  },
  {
    id: "buyer-track",
    step: "Interface 5",
    role: "Buyer / Receiver",
    title: "Public Track, POD 3-Way Split & 4G Speaker",
    href: "/track/CMV-TF-8492",
    summary:
      "Inspect pre-seal open-bag photo, track 4-point custody timeline, settle 3-way split, unlock Gate Release PIN, and trigger 4G Speaker.",
    highlights: ["Open-Bag Proof", "3-Way Split / 85%-15%", "4G Cloud Speaker"],
    icon: PackageCheck,
  },
];

const CATEGORY_STOREFRONTS: JourneyItem[] = [
  {
    id: "cat-logistics",
    step: "Template A",
    role: "Logistics (Public)",
    title: "Eric Logistics — Zone Rates & Overflow Pool",
    href: "/app/eric-logistics",
    summary:
      "Split hero booking, live rider count, Zone Rate Cards, Rush Bidding, and Idle Fleet Sharing with masked partner identity.",
    highlights: ["Zone Rates & Rush Bid", "Overflow 85%/15%", "Masked Proxy Call"],
    icon: Truck,
  },
  {
    id: "cat-merchant",
    step: "Template B",
    role: "Market Seller (Private)",
    title: "Mama Chika Wholesale — Quick-Send & 1688 Grid",
    href: "/app/mama-chika-wholesale",
    summary:
      "Strictly private link. Defaults to 15s Quick-Send; toggle enables the 2-column XSY/1688 wholesale catalog with Batch Forwarding.",
    highlights: ["Hidden From Search", "15s Quick-Send", "2-Col XSY/1688 Grid"],
    icon: Store,
  },
  {
    id: "cat-restaurant",
    step: "Template C",
    role: "Food & Drinks",
    title: "Zobo & Suya Express — 124m & Sidebar Menu",
    href: "/app/zobo-suya-express",
    summary:
      "124m straight-line GPS distance, Skip-the-Line vs. Delivery, Group Order (拼单), Loyalty Coins, and sticky category sidebar.",
    highlights: ["124m GPS", "Group Order (拼单)", "Mixue/Luckin Menu"],
    icon: Utensils,
  },
  {
    id: "cat-solo",
    step: "Template D",
    role: "Solo Verified Driver",
    title: "Tunde Adebayo — Verified & ₦20k Value Cap",
    href: "/app/tunde-dispatch",
    summary:
      "NIN + Driver License + 2 OTP Guarantors verification gate enforcing a ₦20,000 package value cap for the first 25 deliveries.",
    highlights: ["NIN + 2 OTP Guarantors", "18/25 Progress", "₦20,000 Cap Guard"],
    icon: Bike,
  },
];

export function CumviGlobalBar() {
  const pathname = usePathname();
  const { uiMode, toggleUiMode, resetDemoData, waybills } = useCumvi();
  const [hubOpen, setHubOpen] = useState(false);

  return (
    <>
      <div className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1222]/95 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-3 sm:px-4 h-12 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                uiMode === "dark"
                  ? "/brand/cumvi-logo-dark.png"
                  : "/brand/cumvi-logo-light.png"
              }
              alt="cumvi"
              className="h-5 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHubOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5A1F] hover:brightness-110 px-3 py-1.5 text-[11px] font-extrabold text-[#0F172A] shadow-sm transition"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>All Journeys &amp; UIs (9)</span>
            </button>

            <button
              type="button"
              onClick={toggleUiMode}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 px-3 py-1.5 text-[11px] font-bold text-[#0F172A] dark:text-white transition"
              aria-label="Toggle Light and Dark Mode"
            >
              {uiMode === "dark" ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#0F172A]" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* All User Journeys & Interfaces Hub Modal */}
      {hubOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white border border-slate-200 dark:border-white/15 shadow-2xl p-5 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5A1F]/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[#FF5A1F] mb-1">
                  Cumvi Unified Architecture Map
                </div>
                <h2 className="text-lg font-extrabold">
                  All User Journeys, Roles &amp; Category Interfaces
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Every interface below is connected to the same live state. Jump
                  between any role or storefront template anytime.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHubOpen(false)}
                className="h-9 w-9 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 flex items-center justify-center shrink-0"
                aria-label="Close Journey Hub"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* End-to-End Custody Flow */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  5 Core Platform Screens (End-to-End Lifecycle)
                </h3>
                <span className="text-[11px] font-semibold text-[#FF5A1F]">
                  {waybills.length} active waybills
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CORE_JOURNEYS.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setHubOpen(false)}
                      className={`rounded-2xl border p-3.5 transition flex flex-col justify-between gap-2 ${
                        active
                          ? "border-[#FF5A1F] bg-[#FF5A1F]/10"
                          : "border-slate-200 dark:border-white/10 bg-[#F1F5F9] dark:bg-white/[0.04] hover:border-[#FF5A1F]/60"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#FF5A1F]">
                            <Icon className="h-3.5 w-3.5" />
                            {item.step} • {item.role}
                          </span>
                          {active && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#FF5A1F] shrink-0" />
                          )}
                        </div>
                        <div className="text-xs font-extrabold">
                          {item.title}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                          {item.summary}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {item.highlights.map((h) => (
                          <span
                            key={h}
                            className="rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 px-2 py-0.5 text-[10px] font-semibold"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* 4 White-Label Storefront Templates */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                4 Category-Adaptive White-Label Templates (/app/[slug])
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CATEGORY_STOREFRONTS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setHubOpen(false)}
                      className={`rounded-2xl border p-3.5 transition flex flex-col justify-between gap-2 ${
                        active
                          ? "border-[#FF5A1F] bg-[#FF5A1F]/10"
                          : "border-slate-200 dark:border-white/10 bg-[#F1F5F9] dark:bg-white/[0.04] hover:border-[#FF5A1F]/60"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                            <Icon className="h-3.5 w-3.5" />
                            {item.step} • {item.role}
                          </span>
                          {active && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#FF5A1F] shrink-0" />
                          )}
                        </div>
                        <div className="text-xs font-extrabold">
                          {item.title}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                          {item.summary}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {item.highlights.map((h) => (
                          <span
                            key={h}
                            className="rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 px-2 py-0.5 text-[10px] font-semibold"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Footer Controls */}
            <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleUiMode}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-white/15 px-3 py-1.5 text-xs font-bold"
                >
                  {uiMode === "dark" ? (
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                  ) : (
                    <Moon className="h-3.5 w-3.5" />
                  )}
                  Switch to {uiMode === "dark" ? "Light" : "Dark"} Mode
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setHubOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#FF5A1F]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo Data
                </button>
              </div>
              <Link
                href="/track/CMV-BL-3104"
                onClick={() => setHubOpen(false)}
                className="text-xs font-bold text-[#FF5A1F] hover:underline"
              >
                Test Overflow Waybill (CMV-BL-3104) →
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
