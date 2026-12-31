"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bike,
  ChevronRight,
  Compass,
  Lock,
  MapPin,
  PackageCheck,
  Palette,
  Pin,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  Utensils,
} from "lucide-react";
import { QrScannerModal } from "@/components/QrScannerModal";
import { useCumvi } from "@/lib/cumvi-store";
import { searchPublicTenants } from "@/lib/mock-data";
import type { Tenant, VerticalType } from "@/lib/types";

const CATEGORY_DEMOS: {
  type: VerticalType;
  label: string;
  slug: string;
  note: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    type: "logistics",
    label: "Logistics",
    slug: "eric-logistics",
    note: "Zone rates, live riders & overflow pool",
    icon: Truck,
  },
  {
    type: "market_merchant",
    label: "Market Seller",
    slug: "mama-chika-wholesale",
    note: "Private 15s Quick-Send & XSY/1688 grid",
    icon: Store,
  },
  {
    type: "restaurant",
    label: "Food & Drinks",
    slug: "zobo-suya-express",
    note: "124m GPS, Group Order & sidebar menu",
    icon: Utensils,
  },
  {
    type: "solo_driver",
    label: "Solo Driver",
    slug: "tunde-dispatch",
    note: "NIN/Guarantor verified • ₦20k cap (18/25)",
    icon: Bike,
  },
];

const JOURNEY_STEPS = [
  {
    step: "1",
    label: "Brand AI",
    sub: "Logo -> Theme",
    href: "/onboarding/brand",
  },
  {
    step: "2",
    label: "Seller 15s",
    sub: "Bag + Porter",
    href: "/merchant/dispatch",
  },
  {
    step: "3",
    label: "Rider 100m",
    sub: "PIN + Geofence",
    href: "/rider/active",
  },
  {
    step: "4",
    label: "Buyer POD",
    sub: "3-Way + Speaker",
    href: "/track/CMV-TF-8492",
  },
];

function SpotTile({
  tenant,
  isSaved,
  manageMode,
  onToggleSave,
  onOpen,
}: {
  tenant: Tenant;
  isSaved: boolean;
  manageMode: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
}) {
  return (
    <div className="relative flex flex-col items-center text-center group">
      {manageMode && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave();
          }}
          className={`absolute -top-1 right-1 z-10 h-6 w-6 rounded-full border flex items-center justify-center text-[10px] shadow transition ${
            isSaved
              ? "bg-[#FF5A1F] border-[#0F172A] text-[#0F172A]"
              : "bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-300"
          }`}
          title={isSaved ? "Unpin from Saved" : "Pin to Saved"}
        >
          <Pin className="h-3 w-3" />
        </button>
      )}
      <button
        type="button"
        onClick={onOpen}
        className="relative h-14 w-14 rounded-full p-0.5 bg-gradient-to-b from-slate-300 to-slate-200 dark:from-white/25 dark:to-white/5 shadow-md dark:shadow-lg group-hover:scale-105 active:scale-95 transition"
      >
        <div
          className="h-full w-full rounded-full overflow-hidden flex items-center justify-center border border-black/5 dark:border-white/10"
          style={{ backgroundColor: tenant.iconBg }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={tenant.logoUrl}
            alt={tenant.name}
            className="h-full w-full object-cover"
          />
        </div>
        {tenant.vertical_type === "market_merchant" ? (
          <span
            className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-amber-400 text-[#0F172A] border-2 border-white dark:border-[#0F172A] flex items-center justify-center"
            title="Private Seller Link"
          >
            <Lock className="h-2.5 w-2.5" />
          </span>
        ) : tenant.statusBadge ? (
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#FF5A1F] px-1.5 py-0.2 text-[9px] font-extrabold text-[#0F172A] border border-white dark:border-[#0F172A] shadow">
            {tenant.statusBadge}
          </span>
        ) : (
          <span className="absolute top-0 right-0 h-3 w-3 rounded-full bg-emerald-400 border-2 border-white dark:border-[#0F172A]" />
        )}
      </button>
      <span className="mt-2.5 line-clamp-2 text-[11px] font-semibold leading-tight text-[#0F172A] dark:text-slate-200 max-w-[74px]">
        {tenant.name}
      </span>
    </div>
  );
}

export default function MasterHomeDrawerPage() {
  const router = useRouter();
  const {
    tenants,
    drawer,
    recordRecentSpot,
    toggleSavedSpot,
    waybills,
    uiMode,
  } = useCumvi();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [managePins, setManagePins] = useState(false);
  const [activeDemoCategory, setActiveDemoCategory] =
    useState<VerticalType>("logistics");

  const recentTenants = useMemo(
    () =>
      drawer.recentSlugs
        .map((s) => tenants.find((t) => t.slug === s))
        .filter((t): t is Tenant => Boolean(t)),
    [drawer.recentSlugs, tenants]
  );

  const savedTenants = useMemo(() => {
    if (showSavedOnly) {
      return drawer.savedSlugs
        .map((s) => tenants.find((t) => t.slug === s))
        .filter((t): t is Tenant => Boolean(t));
    }
    return tenants;
  }, [drawer.savedSlugs, showSavedOnly, tenants]);

  const publicSearchResults = useMemo(
    () => searchPublicTenants(tenants, query),
    [tenants, query]
  );

  const matchedHiddenPrivateSeller = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return false;
    return tenants.some(
      (t) =>
        t.vertical_type === "market_merchant" &&
        (t.name.toLowerCase().includes(q) ||
          t.marketLocation.toLowerCase().includes(q))
    );
  }, [tenants, query]);

  const openTenant = (slug: string) => {
    recordRecentSpot(slug);
    router.push(`/app/${slug}`);
  };

  const activeCategoryMeta = CATEGORY_DEMOS.find(
    (c) => c.type === activeDemoCategory
  )!;

  return (
    <div className="min-h-[calc(100dvh-3rem)] bg-[#F1F5F9] dark:bg-[#070B14] text-[#0F172A] dark:text-white flex justify-center">
      {/* Mobile-first WeChat Mini-Program Pull-Down Drawer Shell */}
      <div className="relative w-full max-w-md min-h-[calc(100dvh-3rem)] bg-white dark:bg-[#0F172A] flex flex-col pb-24 shadow-2xl border-x border-slate-200 dark:border-white/5">
        {/* Top Pull-Down Pill & Brand Bar */}
        <div className="px-4 pt-3 pb-4 bg-gradient-to-b from-slate-50 to-white dark:from-[#0B1222] dark:to-[#0F172A] border-b border-slate-200 dark:border-white/5">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 dark:bg-white/20" />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  uiMode === "dark"
                    ? "/brand/cumvi-logo-dark.png"
                    : "/brand/cumvi-logo-light.png"
                }
                alt="cumvi"
                className="h-7 w-auto object-contain"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-white/10 px-2.5 py-1 text-[11px] font-medium text-[#0F172A] dark:text-slate-200 border border-slate-200 dark:border-white/10">
                <MapPin className="h-3 w-3 text-[#FF5A1F]" />
                Trade Fair, Lagos
              </span>
              <Link
                href="/onboarding/brand"
                className="inline-flex items-center gap-1 rounded-full bg-[#FF5A1F]/15 hover:bg-[#FF5A1F]/25 px-2.5 py-1 text-[11px] font-bold text-[#FF5A1F] border border-[#FF5A1F]/30 transition"
              >
                <Palette className="h-3 w-3" />
                Brand AI
              </Link>
            </div>
          </div>

          <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
            Held until delivered. One PWA for every dispatch, market seller &amp;
            spot.
          </p>

          {/* GPS / Market Search Bar */}
          <div className="mt-3 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search logistics by GPS/market (e.g. "Trade Fair", "Balogun")'
              className="w-full rounded-2xl bg-[#F1F5F9] dark:bg-white/10 backdrop-blur-md border border-slate-200 dark:border-white/10 pl-10 pr-20 py-2.5 text-xs text-[#0F172A] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:border-[#FF5A1F]"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#FF5A1F]"
              >
                Clear
              </button>
            ) : (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                <Compass className="h-3 w-3" />
                GPS Live
              </span>
            )}
          </div>

          {/* Quick market area chips */}
          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {["Trade Fair, Lagos", "Balogun Market", "Ikeja", "Lekki"].map(
              (chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQuery(chip.split(",")[0])}
                  className="shrink-0 rounded-full bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 px-2.5 py-1 text-[10px] font-medium text-slate-700 dark:text-slate-300 transition"
                >
                  {chip}
                </button>
              )
            )}
          </div>
        </div>

        {/* Public Search Results Panel (Strictly excludes market_merchant) */}
        {query.trim().length > 0 && (
          <div className="mx-4 mt-3 rounded-2xl bg-[#F1F5F9] dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Verified Public Logistics &amp; Spots ({publicSearchResults.length})
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-amber-700 dark:text-amber-300">
                <Lock className="h-3 w-3" />
                Market sellers hidden
              </span>
            </div>

            {matchedHiddenPrivateSeller && (
              <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-400/25 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  Private Market Sellers never appear in public search. Scan
                  their QR bag or open their private link to add them to your
                  personal drawer.
                </span>
              </div>
            )}

            {publicSearchResults.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-2 text-center">
                No public logistics or spots matched &ldquo;{query}&rdquo;.
              </p>
            ) : (
              <div className="space-y-2">
                {publicSearchResults.map((t) => (
                  <button
                    key={t.slug}
                    type="button"
                    onClick={() => openTenant(t.slug)}
                    className="w-full flex items-center justify-between rounded-xl bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 p-2.5 text-left transition border border-slate-200 dark:border-transparent"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-10 w-10 rounded-full overflow-hidden shrink-0 border border-slate-200 dark:border-white/15"
                        style={{ backgroundColor: t.iconBg }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={t.logoUrl}
                          alt={t.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[#0F172A] dark:text-white">
                            {t.name}
                          </span>
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.marketLocation}
                          {t.onlineRiders ? ` • ${t.onlineRiders} riders live` : ""}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Main Drawer Content */}
        <div className="px-4 pt-4 space-y-6">
          {/* End-to-End Platform Journey Map */}
          <section className="rounded-2xl bg-[#F1F5F9] dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                End-to-End User Journeys
              </span>
              <span className="text-[10px] font-semibold text-[#FF5A1F]">
                Tap any stage →
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {JOURNEY_STEPS.map((j) => (
                <Link
                  key={j.href}
                  href={j.href}
                  className="rounded-xl bg-white dark:bg-white/5 hover:border-[#FF5A1F] border border-slate-200 dark:border-white/10 p-2 text-center transition"
                >
                  <div className="text-[10px] font-extrabold text-[#FF5A1F]">
                    Step {j.step}
                  </div>
                  <div className="text-[11px] font-bold text-[#0F172A] dark:text-white leading-tight mt-0.5">
                    {j.label}
                  </div>
                  <div className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {j.sub}
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Live Category Demo Switcher */}
          <section className="rounded-2xl bg-[#F1F5F9] dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 p-3.5">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#FF5A1F]" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  4 Category Storefront Templates
                </span>
              </div>
              <Link
                href={`/app/${activeCategoryMeta.slug}`}
                className="text-[11px] font-bold text-[#FF5A1F] hover:underline"
              >
                Open UI →
              </Link>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {CATEGORY_DEMOS.map((cat) => {
                const Icon = cat.icon;
                const active = cat.type === activeDemoCategory;
                return (
                  <button
                    key={cat.type}
                    type="button"
                    onClick={() => setActiveDemoCategory(cat.type)}
                    className={`flex flex-col items-center gap-1 rounded-xl px-1.5 py-2 text-center border transition ${
                      active
                        ? "bg-[#FF5A1F] text-[#0F172A] border-[#FF5A1F] font-bold"
                        : "bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-[10px] leading-tight">
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-white dark:bg-black/25 border border-slate-200 dark:border-transparent px-3 py-2">
              <span className="text-[11px] text-slate-700 dark:text-slate-300">
                {activeCategoryMeta.note}
              </span>
              <button
                type="button"
                onClick={() => openTenant(activeCategoryMeta.slug)}
                className="shrink-0 rounded-lg bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A] px-2.5 py-1 text-[11px] font-bold hover:opacity-90 transition"
              >
                Launch
              </button>
            </div>
          </section>

          {/* Section 1: Recently Used (4-Column Circular Icon Grid) */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Recently Used
              </h2>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {recentTenants.length} spots
              </span>
            </div>
            <div className="grid grid-cols-4 gap-x-2 gap-y-4">
              {recentTenants.slice(0, 4).map((tenant) => (
                <SpotTile
                  key={`recent-${tenant.slug}`}
                  tenant={tenant}
                  isSaved={drawer.savedSlugs.includes(tenant.slug)}
                  manageMode={false}
                  onToggleSave={() => toggleSavedSpot(tenant.slug)}
                  onOpen={() => openTenant(tenant.slug)}
                />
              ))}
            </div>
          </section>

          {/* Section 2: Commonly Used / My Saved Spots (4-Column Circular Icon Grid) */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                {showSavedOnly ? "My Saved Spots" : "Commonly Used"}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setManagePins((v) => !v)}
                  className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-[#FF5A1F]"
                >
                  {managePins ? "Done" : "Pin"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSavedOnly((v) => !v)}
                  className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#0F172A] dark:text-slate-200 hover:text-[#FF5A1F]"
                >
                  {showSavedOnly ? "Show All" : "My Saved"}
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-x-2 gap-y-5">
              {savedTenants.map((tenant) => (
                <SpotTile
                  key={`saved-${tenant.slug}`}
                  tenant={tenant}
                  isSaved={drawer.savedSlugs.includes(tenant.slug)}
                  manageMode={managePins}
                  onToggleSave={() => toggleSavedSpot(tenant.slug)}
                  onOpen={() => openTenant(tenant.slug)}
                />
              ))}
            </div>
          </section>

          {/* Live Chain-of-Custody & Escrow Workflows Quick Launch */}
          <section className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Active Operations &amp; Escrow Journeys
              </h2>
              <span className="text-[11px] text-[#FF5A1F] font-semibold">
                {waybills.length} live waybills
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/merchant/dispatch"
                className="rounded-2xl bg-[#F1F5F9] dark:bg-white/[0.06] hover:border-[#FF5A1F]/50 border border-slate-200 dark:border-white/10 p-3 transition"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Store className="h-4 w-4 text-[#FF5A1F]" />
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    15s Flow
                  </span>
                </div>
                <div className="text-xs font-bold text-[#0F172A] dark:text-white">
                  Merchant Quick-Send
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                  Open-bag photo + Porter PVC QR
                </p>
              </Link>

              <Link
                href="/rider/active"
                className="rounded-2xl bg-[#F1F5F9] dark:bg-white/[0.06] hover:border-[#FF5A1F]/50 border border-slate-200 dark:border-white/10 p-3 transition"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Bike className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    100m GPS
                  </span>
                </div>
                <div className="text-xs font-bold text-[#0F172A] dark:text-white">
                  Rider / Porter App
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                  Double-QR PIN &amp; Arrival Alert
                </p>
              </Link>

              <Link
                href={`/track/${waybills[0]?.code ?? "CMV-TF-8492"}`}
                className="col-span-2 rounded-2xl bg-gradient-to-r from-[#F1F5F9] to-[#FF5A1F]/15 dark:from-white/[0.08] dark:to-[#FF5A1F]/15 hover:to-[#FF5A1F]/25 border border-slate-200 dark:border-white/10 p-3 flex items-center justify-between transition"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-[#FF5A1F] text-[#0F172A] flex items-center justify-center shrink-0">
                    <PackageCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#0F172A] dark:text-white">
                      Buyer POD &amp; 3-Way Split (
                      {waybills[0]?.code ?? "CMV-TF-8492"})
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">
                      Open-bag proof, Gate PIN &amp; 4G Cloud Speaker alert
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-500 dark:text-white/70" />
              </Link>
            </div>
          </section>
        </div>

        {/* Persistent Bottom Quick-Action Bar */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-xl border-t border-slate-200 dark:border-white/10 px-5 py-3">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="flex items-center gap-2 rounded-2xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 px-4 py-2.5 text-xs font-semibold text-[#0F172A] dark:text-white transition"
            >
              <QrCode className="h-4 w-4 text-[#FF5A1F]" />
              Scan QR
            </button>

            <button
              type="button"
              onClick={() => {
                searchInputRef.current?.focus();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-2 rounded-2xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 px-4 py-2.5 text-xs font-semibold text-[#0F172A] dark:text-white transition"
            >
              <Search className="h-4 w-4 text-slate-500 dark:text-slate-300" />
              Search
            </button>

            <Link
              href="/merchant/dispatch"
              className="flex items-center gap-1.5 rounded-full bg-[#FF5A1F] hover:brightness-110 px-5 py-2.5 text-xs font-extrabold text-[#0F172A] shadow-lg shadow-[#FF5A1F]/25 transition"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              Quick-Send
            </Link>
          </div>
        </nav>

        <QrScannerModal
          open={scannerOpen}
          onClose={() => setScannerOpen(false)}
        />
      </div>
    </div>
  );
}
