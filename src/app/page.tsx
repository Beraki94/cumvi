"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Lock,
  MapPin,
  Package,
  PackageSearch,
  Pin,
  Plus,
  QrCode,
  Search,
  User,
  X,
} from "lucide-react";
import { QrScannerModal } from "@/components/QrScannerModal";
import { RoleLoginModal } from "@/components/RoleLoginModal";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn, searchPublicTenants } from "@/lib/mock-data";
import type { Tenant, WaybillStatus } from "@/lib/types";

const ORDER_STATUS_META: Record<
  WaybillStatus,
  { label: string; dotClass: string }
> = {
  pending_pickup: { label: "Waiting pickup", dotClass: "bg-amber-400" },
  with_porter: { label: "With porter", dotClass: "bg-sky-400" },
  in_transit: { label: "In transit", dotClass: "bg-[#FF5A1F]" },
  arrived: { label: "Arrived", dotClass: "bg-emerald-500" },
  delivered: { label: "Delivered", dotClass: "bg-emerald-500" },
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
          title={isSaved ? "Unpin" : "Pin"}
        >
          <Pin className="h-3 w-3" />
        </button>
      )}
      <button
        type="button"
        onClick={onOpen}
        className="relative h-14 w-14 rounded-full overflow-hidden shadow-sm ring-1 ring-black/5 dark:ring-white/15 group-hover:scale-105 active:scale-95 transition"
        style={{ backgroundColor: tenant.iconBg }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tenant.logoUrl}
          alt={tenant.name}
          className="h-full w-full object-cover"
        />
        {tenant.vertical_type === "market_merchant" && (
          <span
            className="absolute bottom-0 right-0 h-5 w-5 rounded-full bg-amber-400 text-[#0F172A] border-2 border-white dark:border-[#181B29] flex items-center justify-center"
            title="Private Store"
          >
            <Lock className="h-2.5 w-2.5" />
          </span>
        )}
      </button>
      <span className="mt-2 line-clamp-1 text-[12px] font-medium text-[#0F172A] dark:text-slate-200 max-w-[76px]">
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

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showMoreRecent, setShowMoreRecent] = useState(false);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [managePins, setManagePins] = useState(false);
  const [query, setQuery] = useState("");
  const drawerSearchRef = useRef<HTMLInputElement>(null);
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
    if (delta > 55 && !drawerOpen) setDrawerOpen(true);
    else if (delta < -55 && drawerOpen) setDrawerOpen(false);
  };

  return (
    <div
      className="min-h-dvh bg-[#EEF2F6] dark:bg-[#070B14] text-[#0F172A] dark:text-white flex justify-center"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative w-full max-w-md min-h-dvh bg-white dark:bg-[#0F172A] flex flex-col pb-24 sm:shadow-xl sm:border-x border-slate-200/80 dark:border-white/10">
        {/* Clean Single Top Header */}
        <header className="sticky top-0 z-20 px-5 pt-3.5 pb-3 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md">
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

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 px-3.5 py-1.5 text-xs font-semibold transition"
            >
              <span>Mini Apps</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500 dark:text-slate-300" />
            </button>

            <div className="flex items-center gap-2">
              <ThemeToggleButton />
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 transition"
                aria-label="Account"
              >
                <User className="h-4 w-4" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="mt-2.5 w-full flex items-center justify-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition"
          >
            <span className="h-1 w-7 rounded-full bg-slate-200 dark:bg-white/20 inline-block" />
            <span>Pull down for recent spots</span>
          </button>
        </header>

        {/* Main Content — Clean Brand-Sheet Inspired Layout */}
        <main className="px-5 pt-2 space-y-7">
          {/* Orders Section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-bold tracking-tight">Orders</h1>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
                Trade Fair, Lagos
              </span>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#161F33] divide-y divide-slate-200/70 dark:divide-white/8 overflow-hidden">
              {waybills.map((w) => {
                const statusInfo = ORDER_STATUS_META[w.status];
                return (
                  <Link
                    key={w.code}
                    href={`/track/${w.code}`}
                    className="flex items-center justify-between px-4 py-3.5 hover:bg-slate-100/70 dark:hover:bg-white/5 transition"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="text-[14px] font-bold truncate">
                        {w.sellerName}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
                        <span
                          className={`h-2 w-2 rounded-full shrink-0 ${statusInfo.dotClass}`}
                        />
                        <span className="truncate">
                          {statusInfo.label} · {w.dropoffLocation}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[14px] font-bold tabular-nums">
                        {formatNgn(w.itemValueNgn + w.deliveryFeeNgn)}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {w.code}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setNewOrderOpen(true)}
              className="w-full rounded-full bg-[#FF5A1F] hover:brightness-105 active:scale-[0.99] py-3.5 text-[15px] font-bold text-[#0F172A] shadow-sm transition"
            >
              New order
            </button>
          </section>

          {/* Delivery Companies Near You */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold tracking-tight">
                Delivery near you
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="text-xs font-semibold text-[#FF5A1F]"
              >
                All spots
              </button>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#161F33] divide-y divide-slate-200/70 dark:divide-white/8 overflow-hidden">
              {nearbyLogistics.slice(0, 3).map((company) => (
                <button
                  key={company.slug}
                  type="button"
                  onClick={() => openTenant(company.slug)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-100/70 dark:hover:bg-white/5 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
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
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold truncate">
                        {company.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {company.distanceLabel ?? company.marketLocation}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </section>

          {/* Food & Rewards */}
          <section className="space-y-2.5">
            <h2 className="text-[15px] font-bold tracking-tight">
              Food &amp; rewards nearby
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {loyaltySpots.slice(0, 2).map((spot) => (
                <button
                  key={spot.slug}
                  type="button"
                  onClick={() => openTenant(spot.slug)}
                  className="rounded-2xl bg-[#F8FAFC] dark:bg-[#161F33] hover:bg-slate-100 dark:hover:bg-white/10 p-3.5 text-left transition space-y-2.5"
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
                    <span className="text-xs font-semibold text-[#FF5A1F]">
                      {spot.loyaltyCoins ?? 100} pts
                    </span>
                  </div>
                  <div>
                    <div className="text-[13px] font-bold truncate">
                      {spot.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {spot.distanceLabel ?? spot.marketLocation}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </main>

        {/* Clean Bottom Tab Bar */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-20 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-xl border-t border-slate-200/80 dark:border-white/10 px-6 py-2.5">
          <div className="flex items-center justify-around">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="flex flex-col items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#FF5A1F] transition"
            >
              <QrCode className="h-5 w-5" />
              <span>Scan QR</span>
            </button>

            <button
              type="button"
              onClick={() => setTrackOpen(true)}
              className="flex flex-col items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#FF5A1F] transition"
            >
              <PackageSearch className="h-5 w-5" />
              <span>Track</span>
            </button>

            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="flex flex-col items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#FF5A1F] transition"
            >
              <User className="h-5 w-5" />
              <span>Account</span>
            </button>
          </div>
        </nav>

        {/* WECHAT-STYLE PULL-DOWN "RECENT" DRAWER */}
        {drawerOpen && (
          <div className="fixed inset-0 z-40 flex justify-center bg-black/45 backdrop-blur-sm">
            <div className="relative w-full max-w-md h-dvh bg-[#F8FAFC] dark:bg-[#181B29] text-[#0F172A] dark:text-white flex flex-col overflow-y-auto pb-24">
              {/* Centered "Recent" Title */}
              <div className="px-5 pt-4 pb-3 flex items-center justify-between">
                <ThemeToggleButton />
                <h2 className="text-base font-bold">Recent</h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20"
                  aria-label="Close Recent"
                >
                  <ChevronUp className="h-4 w-4" />
                </button>
              </div>

              {/* Search Bar */}
              <div className="px-5 mb-6">
                <div className="relative">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    ref={drawerSearchRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search delivery companies"
                    className="w-full rounded-xl bg-slate-200/75 dark:bg-white/10 px-10 py-2.5 text-[13px] text-[#0F172A] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 dark:text-slate-300"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {query.trim().length > 0 ? (
                <div className="px-5 space-y-2.5 mb-6">
                  {searchedPrivateSeller && (
                    <div className="rounded-xl bg-amber-50 dark:bg-amber-500/15 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                      <Lock className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                      <span>
                        Market shops are private. Open their link or scan their
                        QR bag to add them here.
                      </span>
                    </div>
                  )}

                  {publicSearchResults.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                      No delivery companies found for &ldquo;{query}&rdquo;.
                    </p>
                  ) : (
                    <div className="rounded-2xl bg-white dark:bg-white/5 divide-y divide-slate-100 dark:divide-white/8 overflow-hidden">
                      {publicSearchResults.map((t) => (
                        <button
                          key={t.slug}
                          type="button"
                          onClick={() => openTenant(t.slug)}
                          className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-white/5"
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
                              <div className="text-sm font-semibold">
                                {t.name}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {t.marketLocation}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-slate-400" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="px-5 space-y-7">
                  {/* Recently Used Mini Apps */}
                  <section>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Recently Used Mini Apps
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowMoreRecent((v) => !v)}
                        className="inline-flex items-center gap-0.5 text-xs text-slate-500 dark:text-slate-400 hover:text-[#FF5A1F]"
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

                  {/* Commonly Used Mini Apps */}
                  <section>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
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
                          className="inline-flex items-center gap-0.5 text-xs text-slate-500 dark:text-slate-400 hover:text-[#FF5A1F]"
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

              {/* Bottom WeChat Peek Bar */}
              <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 px-3 pb-3 pt-2">
                <div className="rounded-2xl bg-white/95 dark:bg-white/15 backdrop-blur-xl border border-slate-200 dark:border-white/15 px-4 py-3 flex items-center justify-between shadow-2xl">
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
                      aria-label="Search"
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

        {/* New Order Sheet */}
        {newOrderOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">New order</h3>
                <button
                  type="button"
                  onClick={() => setNewOrderOpen(false)}
                  className="h-8 w-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="rounded-2xl bg-[#F8FAFC] dark:bg-white/5 divide-y divide-slate-200/70 dark:divide-white/8 overflow-hidden">
                {nearbyLogistics.slice(0, 3).map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => {
                      setNewOrderOpen(false);
                      openTenant(c.slug);
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.logoUrl}
                        alt={c.name}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-sm font-semibold">{c.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {c.marketLocation}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setNewOrderOpen(false);
                    setScannerOpen(true);
                  }}
                  className="rounded-full bg-slate-100 dark:bg-white/10 py-3 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <QrCode className="h-4 w-4 text-[#FF5A1F]" />
                  Scan QR Bag
                </button>
                <Link
                  href="/seller"
                  onClick={() => setNewOrderOpen(false)}
                  className="rounded-full bg-[#FF5A1F] text-[#0F172A] py-3 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Package className="h-4 w-4" />
                  Send as Seller
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Quick Track Modal */}
        {trackOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">Track package</h3>
                <button
                  type="button"
                  onClick={() => setTrackOpen(false)}
                  className="h-8 w-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center"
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
                  placeholder="Enter package code (e.g. CMV-TF-8492)"
                  className="flex-1 rounded-xl bg-slate-100 dark:bg-white/10 px-3.5 py-2.5 text-xs font-mono focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#FF5A1F] px-4 py-2.5 text-xs font-bold text-[#0F172A]"
                >
                  Track
                </button>
              </form>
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
