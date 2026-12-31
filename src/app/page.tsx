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
import { CumviLogo } from "@/components/CumviLogo";
import { QrScannerModal } from "@/components/QrScannerModal";
import { RoleLoginModal } from "@/components/RoleLoginModal";
import { StatusPill } from "@/components/StatusPill";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn, searchPublicTenants } from "@/lib/mock-data";
import type { Tenant } from "@/lib/types";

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
              ? "bg-[#F26522] border-[#12162A] text-[#12162A]"
              : "bg-[#EEF0F6] dark:bg-[#2C3354] border-[#D5D9E8] dark:border-[#434B6E] text-[#434B6E] dark:text-[#D5D9E8]"
          }`}
          title={isSaved ? "Unpin" : "Pin"}
        >
          <Pin className="h-3 w-3" strokeWidth={2} />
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
            className="absolute bottom-0 right-0 h-5 w-5 rounded-full bg-[#F5B82E] text-[#12162A] border-2 border-white dark:border-[#12162A] flex items-center justify-center"
            title="Private Store"
          >
            <Lock className="h-2.5 w-2.5" strokeWidth={2} />
          </span>
        )}
      </button>
      <span className="mt-2 line-clamp-1 text-xs font-medium text-[#12162A] dark:text-[#EEF0F6] max-w-[76px]">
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
      className="min-h-dvh bg-[#EEF0F6] dark:bg-[#0A0D1A] text-[#12162A] dark:text-white flex justify-center"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative w-full max-w-md min-h-dvh bg-white dark:bg-[#12162A] flex flex-col pb-24 sm:shadow-xl sm:border-x border-[#D5D9E8] dark:border-[#2C3354]">
        {/* Single Header */}
        <header className="sticky top-0 z-20 px-4 pt-3.5 pb-3 bg-white/95 dark:bg-[#12162A]/95 backdrop-blur-md border-b border-[#EEF0F6] dark:border-[#2C3354]">
          <div className="flex items-center justify-between gap-2">
            <CumviLogo
              variant={uiMode === "dark" ? "dark" : "light"}
              height={26}
            />

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#EEF0F6] dark:bg-[#2C3354] hover:bg-[#D5D9E8] dark:hover:bg-[#434B6E] px-3.5 h-10 text-xs font-bold transition"
            >
              <span>Recent</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#5C6588] dark:text-[#D5D9E8]" strokeWidth={2} />
            </button>

            <div className="flex items-center gap-2">
              <ThemeToggleButton />
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#D5D9E8] dark:border-[#2C3354] bg-[#EEF0F6] dark:bg-[#2C3354]/60 hover:bg-[#D5D9E8] dark:hover:bg-[#2C3354] transition"
                aria-label="Account"
              >
                <User className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="mt-2.5 w-full flex items-center justify-center gap-1.5 text-xs text-[#5C6588] dark:text-[#9AA2C0] hover:text-[#F26522] transition"
          >
            <span className="h-1 w-7 rounded-full bg-[#D5D9E8] dark:bg-[#434B6E] inline-block" />
            <span>Pull down for recent mini-apps</span>
          </button>
        </header>

        {/* Main Content (Spacing: 4, 8, 12, 16, 24) */}
        <main className="px-4 pt-6 space-y-6">
          {/* Orders */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="text-[20px] font-bold tracking-tight">Orders</h1>
              <span className="inline-flex items-center gap-1 text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                <MapPin className="h-3.5 w-3.5 text-[#F26522]" strokeWidth={2} />
                Trade Fair, Lagos
              </span>
            </div>

            <div className="space-y-2.5">
              {waybills.map((w) => (
                <Link
                  key={w.code}
                  href={`/track/${w.code}`}
                  className="block rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] bg-white dark:bg-[#2C3354]/30 hover:border-[#F26522] p-4 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[15px] font-bold">
                      Waybill #{w.code.replace("WB-", "")}
                    </div>
                    <div className="text-[15px] font-bold tabular-nums">
                      {formatNgn(w.itemValueNgn + w.deliveryFeeNgn)}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-2">
                    <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0] truncate">
                      {w.sellerName} · {w.dropoffLocation}
                    </div>
                    <StatusPill status={w.status} />
                  </div>
                </Link>
              ))}
            </div>

            {/* ONE Orange Button Per Screen with Midnight Navy Text */}
            <button
              type="button"
              onClick={() => setNewOrderOpen(true)}
              className="w-full min-h-[48px] rounded-[12px] bg-[#F26522] hover:brightness-105 active:scale-[0.99] text-[15px] font-bold text-[#12162A] transition"
            >
              New order
            </button>
          </section>

          {/* Delivery Companies Near You */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold">Delivery near you</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="text-xs font-semibold text-[#F26522]"
              >
                See all
              </button>
            </div>

            <div className="rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] bg-white dark:bg-[#2C3354]/30 divide-y divide-[#EEF0F6] dark:divide-[#2C3354] overflow-hidden">
              {nearbyLogistics.slice(0, 3).map((company) => (
                <button
                  key={company.slug}
                  type="button"
                  onClick={() => openTenant(company.slug)}
                  className="w-full min-h-[56px] flex items-center justify-between px-4 py-3 text-left hover:bg-[#EEF0F6]/60 dark:hover:bg-[#2C3354]/60 transition"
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
                      <div className="text-sm font-bold truncate">
                        {company.name}
                      </div>
                      <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0] truncate">
                        {company.distanceLabel ?? company.marketLocation}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#5C6588] shrink-0" strokeWidth={2} />
                </button>
              ))}
            </div>
          </section>

          {/* Food & Rewards */}
          <section className="space-y-3">
            <h2 className="text-[16px] font-bold">Food &amp; rewards nearby</h2>
            <div className="grid grid-cols-2 gap-3">
              {loyaltySpots.slice(0, 2).map((spot) => (
                <button
                  key={spot.slug}
                  type="button"
                  onClick={() => openTenant(spot.slug)}
                  className="rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] bg-white dark:bg-[#2C3354]/30 hover:border-[#F26522] p-3.5 text-left transition space-y-2.5"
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
                    <span className="text-xs font-bold text-[#12805C] dark:text-[#6CC4C3]">
                      {spot.loyaltyCoins ?? 100} pts
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-bold truncate">
                      {spot.name}
                    </div>
                    <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                      {spot.distanceLabel ?? spot.marketLocation}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-20 bg-white/95 dark:bg-[#12162A]/95 backdrop-blur-xl border-t border-[#D5D9E8] dark:border-[#2C3354] px-6 py-2.5">
          <div className="flex items-center justify-around">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="min-h-[44px] flex flex-col items-center justify-center gap-1 text-xs font-semibold text-[#434B6E] dark:text-[#D5D9E8] hover:text-[#F26522] transition"
            >
              <QrCode className="h-5 w-5" strokeWidth={2} />
              <span>Scan</span>
            </button>

            <button
              type="button"
              onClick={() => setTrackOpen(true)}
              className="min-h-[44px] flex flex-col items-center justify-center gap-1 text-xs font-semibold text-[#434B6E] dark:text-[#D5D9E8] hover:text-[#F26522] transition"
            >
              <PackageSearch className="h-5 w-5" strokeWidth={2} />
              <span>Track</span>
            </button>

            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="min-h-[44px] flex flex-col items-center justify-center gap-1 text-xs font-semibold text-[#434B6E] dark:text-[#D5D9E8] hover:text-[#F26522] transition"
            >
              <User className="h-5 w-5" strokeWidth={2} />
              <span>Account</span>
            </button>
          </div>
        </nav>

        {/* WeChat-Style Pull-Down "Recent" Drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-40 flex justify-center bg-black/50 backdrop-blur-sm">
            <div className="relative w-full max-w-md h-dvh bg-[#EEF0F6] dark:bg-[#12162A] text-[#12162A] dark:text-white flex flex-col overflow-y-auto pb-24">
              <div className="px-4 pt-4 pb-3 flex items-center justify-between">
                <ThemeToggleButton />
                <h2 className="text-base font-bold">Recent</h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-white dark:bg-[#2C3354]"
                  aria-label="Close Recent"
                >
                  <ChevronUp className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>

              <div className="px-4 mb-6">
                <div className="relative">
                  <Search className="h-4 w-4 text-[#5C6588] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={2} />
                  <input
                    ref={drawerSearchRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search delivery companies"
                    className="w-full min-h-[48px] rounded-[10px] bg-white dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] pl-10 pr-14 text-sm text-[#12162A] dark:text-white placeholder:text-[#5C6588] focus:outline-none focus:border-[#F26522]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#5C6588] dark:text-[#D5D9E8]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {query.trim().length > 0 ? (
                <div className="px-4 space-y-2.5 mb-6">
                  {searchedPrivateSeller && (
                    <div className="rounded-[16px] bg-[#FEF7E4] dark:bg-[#F5B82E]/15 px-3.5 py-2.5 text-xs text-[#3F2C03] dark:text-[#FDEBB8] flex items-start gap-2">
                      <Lock className="h-4 w-4 shrink-0 mt-0.5 text-[#8F6508] dark:text-[#F5B82E]" strokeWidth={2} />
                      <span>
                        Market shops are private. Open their link or scan their
                        QR bag to add them here.
                      </span>
                    </div>
                  )}

                  {publicSearchResults.length === 0 ? (
                    <p className="text-xs text-[#5C6588] dark:text-[#9AA2C0] py-6 text-center">
                      No delivery companies found for &ldquo;{query}&rdquo;.
                    </p>
                  ) : (
                    <div className="rounded-[16px] bg-white dark:bg-[#2C3354]/40 border border-[#D5D9E8] dark:border-[#2C3354] divide-y divide-[#EEF0F6] dark:divide-[#2C3354] overflow-hidden">
                      {publicSearchResults.map((t) => (
                        <button
                          key={t.slug}
                          type="button"
                          onClick={() => openTenant(t.slug)}
                          className="w-full min-h-[56px] flex items-center justify-between px-4 py-3 text-left hover:bg-[#EEF0F6]/50 dark:hover:bg-[#2C3354]/60"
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
                              <div className="text-sm font-bold">{t.name}</div>
                              <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                                {t.marketLocation}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-[#5C6588]" strokeWidth={2} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="px-4 space-y-7">
                  <section>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0]">
                        Recently Used Mini Apps
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowMoreRecent((v) => !v)}
                        className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0] hover:text-[#F26522]"
                      >
                        {showMoreRecent ? "Less" : "More"}
                        <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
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

                  <section>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0]">
                        Commonly Used Mini Apps
                      </h3>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setManagePins((v) => !v)}
                          className="text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0] hover:text-[#F26522]"
                        >
                          {managePins ? "Done" : "Pin"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowSavedOnly((v) => !v)}
                          className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0] hover:text-[#F26522]"
                        >
                          {showSavedOnly ? "All Spots" : "My Spots"}
                          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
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
              <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 px-4 pb-3 pt-2">
                <div className="rounded-[16px] bg-white/95 dark:bg-[#2C3354]/95 backdrop-blur-xl border border-[#D5D9E8] dark:border-[#434B6E] px-4 py-3 flex items-center justify-between shadow-2xl">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="flex-1 text-center text-sm font-bold"
                  >
                    Cumvi ({waybills.length})
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => drawerSearchRef.current?.focus()}
                      className="h-9 w-9 rounded-[10px] hover:bg-[#EEF0F6] dark:hover:bg-white/10 flex items-center justify-center"
                      aria-label="Search"
                    >
                      <Search className="h-4 w-4" strokeWidth={2} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        setScannerOpen(true);
                      }}
                      className="h-9 w-9 rounded-[10px] border border-[#D5D9E8] dark:border-white/25 flex items-center justify-center"
                      aria-label="Scan QR"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* New Order Modal */}
        {newOrderOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md rounded-t-[20px] sm:rounded-[16px] bg-white dark:bg-[#12162A] text-[#12162A] dark:text-white border border-[#D5D9E8] dark:border-[#2C3354] p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">New order</h3>
                <button
                  type="button"
                  onClick={() => setNewOrderOpen(false)}
                  className="h-9 w-9 rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354] flex items-center justify-center"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>

              <div className="rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] divide-y divide-[#EEF0F6] dark:divide-[#2C3354] overflow-hidden">
                {nearbyLogistics.slice(0, 3).map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => {
                      setNewOrderOpen(false);
                      openTenant(c.slug);
                    }}
                    className="w-full min-h-[56px] flex items-center justify-between px-4 py-3 text-left hover:bg-[#EEF0F6]/60 dark:hover:bg-[#2C3354]/60"
                  >
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.logoUrl}
                        alt={c.name}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-sm font-bold">{c.name}</div>
                        <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                          {c.marketLocation}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#5C6588]" strokeWidth={2} />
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
                  className="min-h-[48px] rounded-[12px] bg-[#12162A] dark:bg-[#2C3354] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <QrCode className="h-4 w-4 text-[#F26522]" strokeWidth={2} />
                  Scan QR Bag
                </button>
                <Link
                  href="/seller"
                  onClick={() => setNewOrderOpen(false)}
                  className="min-h-[48px] rounded-[12px] bg-[#F26522] text-[#12162A] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Package className="h-4 w-4" strokeWidth={2} />
                  Send as Seller
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Quick Track Modal */}
        {trackOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md rounded-t-[20px] sm:rounded-[16px] bg-white dark:bg-[#12162A] text-[#12162A] dark:text-white border border-[#D5D9E8] dark:border-[#2C3354] p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">Track parcel</h3>
                <button
                  type="button"
                  onClick={() => setTrackOpen(false)}
                  className="h-9 w-9 rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354] flex items-center justify-center"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const target =
                    trackCode.trim() || waybills[0]?.code || "WB-408";
                  setTrackOpen(false);
                  router.push(`/track/${encodeURIComponent(target)}`);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  placeholder="Enter waybill code (e.g. WB-408)"
                  className="flex-1 min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3.5 text-sm font-mono focus:outline-none focus:border-[#F26522]"
                />
                <button
                  type="submit"
                  className="min-h-[48px] rounded-[12px] bg-[#F26522] px-5 text-sm font-bold text-[#12162A]"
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
