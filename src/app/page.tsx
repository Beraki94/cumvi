"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Coins,
  Lock,
  MapPin,
  Package,
  PackageSearch,
  Pin,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  Truck,
  User,
  X,
} from "lucide-react";
import { QrScannerModal } from "@/components/QrScannerModal";
import { RoleLoginModal } from "@/components/RoleLoginModal";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn, searchPublicTenants } from "@/lib/mock-data";
import type { Tenant, WaybillStatus } from "@/lib/types";

const ORDER_STATUS_TEXT: Record<WaybillStatus, string> = {
  pending_pickup: "Pending pickup",
  with_porter: "With market porter",
  in_transit: "In transit",
  arrived: "Arrived — ready to pay",
  delivered: "Delivered & paid",
};

function MiniAppCircle({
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
          className={`absolute -top-1 right-1 z-10 h-6 w-6 rounded-full border flex items-center justify-center shadow transition ${
            isSaved
              ? "bg-[#FF5A1F] border-[#0F172A] text-[#0F172A]"
              : "bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-300"
          }`}
          title={isSaved ? "Remove from Saved" : "Pin to Saved"}
        >
          <Pin className="h-3 w-3" />
        </button>
      )}
      <button
        type="button"
        onClick={onOpen}
        className="relative h-14 w-14 rounded-full p-0.5 bg-gradient-to-b from-slate-300 to-slate-200 dark:from-white/25 dark:to-white/5 shadow-md group-hover:scale-105 active:scale-95 transition"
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
        {tenant.vertical_type === "market_merchant" && (
          <span
            className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-amber-400 text-[#0F172A] border-2 border-white dark:border-[#1E2235] flex items-center justify-center"
            title="Private Store"
          >
            <Lock className="h-2.5 w-2.5" />
          </span>
        )}
      </button>
      <span className="mt-2 line-clamp-1 text-[11px] font-medium leading-tight text-[#0F172A] dark:text-slate-200 max-w-[74px]">
        {tenant.name}
      </span>
    </div>
  );
}

export default function CumviHomePage() {
  const router = useRouter();
  const {
    tenants,
    drawer,
    recordRecentSpot,
    toggleSavedSpot,
    waybills,
    uiMode,
  } = useCumvi();

  // WeChat-style pull-down drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showMoreRecent, setShowMoreRecent] = useState(false);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [managePins, setManagePins] = useState(false);
  const [query, setQuery] = useState("");
  const drawerSearchRef = useRef<HTMLInputElement>(null);

  // Pull-down touch tracking on main header/top area
  const touchStartY = useRef<number | null>(null);

  const [scannerOpen, setScannerOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackCode, setTrackCode] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [newOrderOpen, setNewOrderOpen] = useState(false);

  const recentTenants = useMemo(
    () =>
      drawer.recentSlugs
        .map((s) => tenants.find((t) => t.slug === s))
        .filter((t): t is Tenant => Boolean(t)),
    [drawer.recentSlugs, tenants]
  );

  const commonTenants = useMemo(() => {
    if (showSavedOnly) {
      return drawer.savedSlugs
        .map((s) => tenants.find((t) => t.slug === s))
        .filter((t): t is Tenant => Boolean(t));
    }
    return tenants.filter(
      (t) =>
        t.vertical_type !== "market_merchant" ||
        drawer.savedSlugs.includes(t.slug) ||
        drawer.recentSlugs.includes(t.slug)
    );
  }, [drawer.savedSlugs, drawer.recentSlugs, showSavedOnly, tenants]);

  const publicSearchResults = useMemo(
    () => searchPublicTenants(tenants, query),
    [tenants, query]
  );

  const searchedPrivateSeller = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return false;
    return tenants.some(
      (t) =>
        t.vertical_type === "market_merchant" &&
        (t.name.toLowerCase().includes(q) ||
          t.marketLocation.toLowerCase().includes(q))
    );
  }, [tenants, query]);

  const nearbyLogistics = useMemo(
    () =>
      tenants.filter(
        (t) =>
          t.vertical_type === "logistics" || t.vertical_type === "solo_driver"
      ),
    [tenants]
  );

  const loyaltySpots = useMemo(
    () => tenants.filter((t) => t.vertical_type === "restaurant"),
    [tenants]
  );

  const openTenant = (slug: string) => {
    recordRecentSpot(slug);
    setDrawerOpen(false);
    router.push(`/app/${slug}`);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY <= 4) {
      touchStartY.current = e.touches[0].clientY;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const delta = e.changedTouches[0].clientY - touchStartY.current;
    touchStartY.current = null;
    if (delta > 55 && !drawerOpen) {
      setDrawerOpen(true);
    } else if (delta < -55 && drawerOpen) {
      setDrawerOpen(false);
    }
  };

  return (
    <div
      className="min-h-dvh bg-[#E2E8F0] dark:bg-[#070B14] text-[#0F172A] dark:text-white flex justify-center"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative w-full max-w-md min-h-dvh bg-white dark:bg-[#0F172A] flex flex-col pb-24 shadow-2xl border-x border-slate-200 dark:border-white/10 overflow-hidden">
        {/* SINGLE Clean Top Header (No duplicate navbars!) */}
        <header className="sticky top-0 z-20 px-4 pt-3 pb-2.5 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center justify-between gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                uiMode === "dark"
                  ? "/brand/cumvi-logo-dark.png"
                  : "/brand/cumvi-logo-light.png"
              }
              alt="cumvi"
              className="h-6 w-auto object-contain"
            />

            {/* WeChat-style Recent Pull-Down Dropdown Button */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 border border-slate-200 dark:border-white/15 px-3 py-1.5 text-xs font-extrabold transition"
            >
              <span>Recent</span>
              <span className="rounded-full bg-[#FF5A1F] text-[#0F172A] px-1.5 py-0.2 text-[10px] font-extrabold">
                {recentTenants.length}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500 dark:text-slate-300" />
            </button>

            <div className="flex items-center gap-1.5">
              <ThemeToggleButton />
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 transition"
                aria-label="Account Login"
                title="Login / Switch Account"
              >
                <User className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Subtle Pull-Down Strip */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="mt-2 w-full flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 hover:text-[#FF5A1F] transition"
          >
            <span className="h-1 w-6 rounded-full bg-slate-300 dark:bg-white/25 inline-block" />
            <span>Pull down or tap Recent for your mini-apps</span>
          </button>
        </header>

        {/* MAIN CUMVI HOME SCREEN (Orders + Nearby Logistics + Loyalty Spots) */}
        <main className="p-4 space-y-6">
          {/* Active Orders (Matches Cumvi Brand Sheet) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-extrabold">My Orders</h1>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  ({waybills.length})
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <MapPin className="h-3 w-3 text-[#FF5A1F]" />
                Trade Fair, Lagos
              </span>
            </div>

            <div className="space-y-2.5">
              {waybills.map((w, idx) => (
                <Link
                  key={w.code}
                  href={`/track/${w.code}`}
                  className="flex items-center justify-between rounded-2xl bg-[#F1F5F9] dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 hover:border-[#FF5A1F] p-3.5 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold">
                        Order {idx + 1} • {w.sellerName}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                      {ORDER_STATUS_TEXT[w.status]} • {w.dropoffLocation}
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <div className="text-xs font-extrabold text-[#FF5A1F]">
                      {formatNgn(w.itemValueNgn + w.deliveryFeeNgn)}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      {w.code}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Signature Orange New Order Button */}
            <button
              type="button"
              onClick={() => setNewOrderOpen(true)}
              className="w-full rounded-full bg-[#FF5A1F] hover:brightness-110 py-3.5 text-sm font-extrabold text-[#0F172A] shadow-lg shadow-[#FF5A1F]/20 transition"
            >
              New order
            </button>
          </section>

          {/* Nearby Delivery Companies */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Nearby Logistics Companies
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="text-[11px] font-bold text-[#FF5A1F]"
              >
                See all →
              </button>
            </div>
            <div className="space-y-2">
              {nearbyLogistics.slice(0, 3).map((company) => (
                <button
                  key={company.slug}
                  type="button"
                  onClick={() => openTenant(company.slug)}
                  className="w-full flex items-center justify-between rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#FF5A1F] p-3 text-left transition"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-10 w-10 rounded-full overflow-hidden shrink-0"
                      style={{ backgroundColor: company.iconBg }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={company.logoUrl}
                        alt={company.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-extrabold">
                          {company.name}
                        </span>
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {company.distanceLabel ?? company.marketLocation}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-transparent px-2.5 py-1 text-[11px] font-bold">
                    Book
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Loyalty & Food Spots Near You */}
          <section className="space-y-2.5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Nearby Food &amp; Loyalty Spots
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {loyaltySpots.slice(0, 2).map((spot) => (
                <button
                  key={spot.slug}
                  type="button"
                  onClick={() => openTenant(spot.slug)}
                  className="rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#FF5A1F] p-3 text-left transition space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className="h-9 w-9 rounded-full overflow-hidden"
                      style={{ backgroundColor: spot.iconBg }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={spot.logoUrl}
                        alt={spot.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 px-2 py-0.5 text-[10px] font-extrabold">
                      <Coins className="h-3 w-3" />
                      {spot.loyaltyCoins ?? 100} pts
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-extrabold truncate">
                      {spot.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {spot.distanceLabel ?? spot.marketLocation}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </main>

        {/* Bottom Action Bar */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-20 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-xl border-t border-slate-200 dark:border-white/10 px-4 py-3">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 py-2.5 px-2 text-xs font-bold transition"
            >
              <QrCode className="h-4 w-4 text-[#FF5A1F]" />
              <span>Scan QR</span>
            </button>

            <button
              type="button"
              onClick={() => setTrackOpen(true)}
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 py-2.5 px-2 text-xs font-bold transition"
            >
              <PackageSearch className="h-4 w-4 text-emerald-500" />
              <span>Track</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 py-2.5 px-2 text-xs font-bold transition"
            >
              <Truck className="h-4 w-4 text-[#FF5A1F]" />
              <span>Mini Apps</span>
            </button>
          </div>
        </nav>

        {/* WECHAT-STYLE PULL-DOWN "RECENT" DRAWER */}
        {drawerOpen && (
          <div className="fixed inset-0 z-40 flex justify-center bg-black/50 backdrop-blur-sm">
            <div className="relative w-full max-w-md h-dvh bg-[#F8FAFC]/98 dark:bg-[#191C2B]/98 text-[#0F172A] dark:text-white flex flex-col overflow-y-auto pb-24 animate-in fade-in duration-150">
              {/* Centered "Recent" Title + Controls */}
              <div className="px-4 pt-4 pb-3 flex items-center justify-between">
                <ThemeToggleButton />
                <h2 className="text-base font-bold tracking-tight">Recent</h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20"
                  aria-label="Close Recent Drawer"
                >
                  <ChevronUp className="h-4 w-4" />
                </button>
              </div>

              {/* Search Mini Apps Bar */}
              <div className="px-4 mb-5">
                <div className="relative">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    ref={drawerSearchRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search delivery companies (e.g. Trade Fair, Balogun)"
                    className="w-full rounded-xl bg-slate-200/80 dark:bg-white/10 border border-slate-300/60 dark:border-white/10 pl-10 pr-14 py-2.5 text-xs text-[#0F172A] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:border-[#FF5A1F]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-500 dark:text-slate-300"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Search Results inside Pull-Down Drawer (Strictly Public Only) */}
              {query.trim().length > 0 ? (
                <div className="px-4 space-y-2.5 mb-6">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Verified Delivery &amp; Food Spots ({publicSearchResults.length})
                  </div>

                  {searchedPrivateSeller && (
                    <div className="rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-400/25 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
                      <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                      <span>
                        Market shops are private. Open their WhatsApp link or
                        scan their bag QR to add them to your Recent list.
                      </span>
                    </div>
                  )}

                  {publicSearchResults.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                      No public spots matched &ldquo;{query}&rdquo;.
                    </p>
                  ) : (
                    publicSearchResults.map((t) => (
                      <button
                        key={t.slug}
                        type="button"
                        onClick={() => openTenant(t.slug)}
                        className="w-full flex items-center justify-between rounded-2xl bg-white dark:bg-white/10 p-3 text-left border border-slate-200 dark:border-transparent"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="h-10 w-10 rounded-full overflow-hidden shrink-0"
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
                            <div className="text-xs font-bold">{t.name}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {t.marketLocation}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </button>
                    ))
                  )}
                </div>
              ) : (
                <div className="px-4 space-y-7">
                  {/* Section 1: Recently Used Mini Apps (4 cols x 2 rows = 8, expandable with More >) */}
                  <section>
                    <div className="flex items-center justify-between mb-3.5">
                      <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Recently Used Mini Apps
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowMoreRecent((v) => !v)}
                        className="inline-flex items-center gap-0.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#FF5A1F]"
                      >
                        {showMoreRecent ? "Less" : "More"}
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-x-2 gap-y-5">
                      {(showMoreRecent
                        ? recentTenants
                        : recentTenants.slice(0, 8)
                      ).map((tenant) => (
                        <MiniAppCircle
                          key={`dr-recent-${tenant.slug}`}
                          tenant={tenant}
                          isSaved={drawer.savedSlugs.includes(tenant.slug)}
                          manageMode={false}
                          onToggleSave={() => toggleSavedSpot(tenant.slug)}
                          onOpen={() => openTenant(tenant.slug)}
                        />
                      ))}
                    </div>
                  </section>

                  {/* Section 2: Commonly Used Mini Apps (4 cols x 2 rows + My Spots >) */}
                  <section>
                    <div className="flex items-center justify-between mb-3.5">
                      <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Commonly Used Mini Apps
                      </h3>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setManagePins((v) => !v)}
                          className="text-xs text-slate-500 dark:text-slate-400 hover:text-[#FF5A1F]"
                        >
                          {managePins ? "Done" : "Pin"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowSavedOnly((v) => !v)}
                          className="inline-flex items-center gap-0.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#FF5A1F]"
                        >
                          {showSavedOnly ? "All Spots" : "My Spots"}
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-x-2 gap-y-5">
                      {commonTenants.map((tenant) => (
                        <MiniAppCircle
                          key={`dr-common-${tenant.slug}`}
                          tenant={tenant}
                          isSaved={drawer.savedSlugs.includes(tenant.slug)}
                          manageMode={managePins}
                          onToggleSave={() => toggleSavedSpot(tenant.slug)}
                          onOpen={() => openTenant(tenant.slug)}
                        />
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {/* Bottom WeChat Peek Bar: Cumvi (orders) | Search | + */}
              <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 px-3 pb-3 pt-2">
                <div className="rounded-2xl bg-white/90 dark:bg-white/15 backdrop-blur-xl border border-slate-200 dark:border-white/15 px-4 py-3 flex items-center justify-between shadow-2xl">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="flex-1 text-center text-sm font-bold"
                  >
                    Cumvi ({waybills.length})
                  </button>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => drawerSearchRef.current?.focus()}
                      className="h-8 w-8 rounded-full hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center"
                      aria-label="Search mini apps"
                    >
                      <Search className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        setScannerOpen(true);
                      }}
                      className="h-8 w-8 rounded-full border border-slate-300 dark:border-white/30 flex items-center justify-center"
                      aria-label="Scan QR"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* New Order Modal (From Brand Sheet "New order" CTA) */}
        {newOrderOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white border border-slate-200 dark:border-white/15 p-5 shadow-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold">Start New Order</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pick a nearby delivery company or scan a seller&apos;s QR
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNewOrderOpen(false)}
                  className="h-8 w-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                {nearbyLogistics.slice(0, 3).map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => {
                      setNewOrderOpen(false);
                      openTenant(c.slug);
                    }}
                    className="w-full flex items-center justify-between rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 p-3 text-left"
                  >
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.logoUrl}
                        alt={c.name}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs font-extrabold">{c.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {c.marketLocation}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setNewOrderOpen(false);
                    setScannerOpen(true);
                  }}
                  className="rounded-full bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A] py-2.5 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <QrCode className="h-4 w-4 text-[#FF5A1F]" />
                  Scan Seller QR
                </button>
                <Link
                  href="/seller"
                  onClick={() => setNewOrderOpen(false)}
                  className="rounded-full bg-[#FF5A1F] text-[#0F172A] py-2.5 text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  <Package className="h-4 w-4" />
                  Seller Quick-Send
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Quick Track Order Modal */}
        {trackOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white border border-slate-200 dark:border-white/15 p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold">Track a Package</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter your package code or tap an order
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTrackOpen(false)}
                  className="h-9 w-9 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const target =
                    trackCode.trim() || waybills[0]?.code || "CMV-TF-8492";
                  setTrackOpen(false);
                  router.push(`/track/${encodeURIComponent(target)}`);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  placeholder="e.g. CMV-TF-8492"
                  className="flex-1 rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 px-3 py-2.5 text-xs font-mono"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#FF5A1F] px-4 py-2.5 text-xs font-extrabold text-[#0F172A]"
                >
                  Track
                </button>
              </form>

              <div className="space-y-2">
                {waybills.slice(0, 3).map((w) => (
                  <button
                    key={w.code}
                    type="button"
                    onClick={() => {
                      setTrackOpen(false);
                      router.push(`/track/${w.code}`);
                    }}
                    className="w-full flex items-center justify-between rounded-xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 p-3 text-left"
                  >
                    <div>
                      <div className="text-xs font-extrabold">{w.code}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {w.sellerName} → {w.dropoffLocation}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <QrScannerModal
          open={scannerOpen}
          onClose={() => setScannerOpen(false)}
        />
        <RoleLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    </div>
  );
}
