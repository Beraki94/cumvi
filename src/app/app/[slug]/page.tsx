"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Bookmark, Loader2, ShieldCheck } from "lucide-react";
import { LogisticsStorefront } from "@/components/storefronts/LogisticsStorefront";
import { MarketMerchantStorefront } from "@/components/storefronts/MarketMerchantStorefront";
import { RestaurantStorefront } from "@/components/storefronts/RestaurantStorefront";
import { SoloDriverStorefront } from "@/components/storefronts/SoloDriverStorefront";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
import { useCumvi } from "@/lib/cumvi-store";
import { resolveTenantByHostOrSlug } from "@/lib/mock-data";

function TenantStorefrontContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const { tenants, drawer, recordRecentSpot, toggleSavedSpot } = useCumvi();

  const tenant = resolveTenantByHostOrSlug(tenants, slug);

  useEffect(() => {
    if (tenant) {
      recordRecentSpot(tenant.slug);
    }
  }, [tenant, recordRecentSpot]);

  if (!tenant) {
    return (
      <div className="min-h-dvh bg-[#EEF0F6] dark:bg-[#12162A] text-[#12162A] dark:text-white flex items-center justify-center p-6">
        <div className="max-w-sm w-full rounded-[16px] bg-white dark:bg-[#2C3354]/40 border border-[#D5D9E8] dark:border-[#2C3354] p-6 text-center space-y-3 shadow-lg">
          <h1 className="text-lg font-bold">Business Not Found</h1>
          <p className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
            We couldn&apos;t find a business page for &ldquo;{slug}&rdquo;.
          </p>
          <div className="flex gap-2 justify-center pt-2">
            <Link
              href="/"
              className="min-h-[48px] inline-flex items-center rounded-[12px] bg-[#12162A] dark:bg-white text-white dark:text-[#12162A] px-4 text-xs font-bold"
            >
              Back Home
            </Link>
            <Link
              href="/onboarding/brand"
              className="min-h-[48px] inline-flex items-center rounded-[12px] bg-[#F26522] text-[#12162A] px-4 text-xs font-bold"
            >
              Create Business Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isSaved = drawer.savedSlugs.includes(tenant.slug);

  return (
    <div className="min-h-dvh bg-[#EEF0F6] dark:bg-[#0A0D1A] flex justify-center">
      <div
        className="w-full max-w-md min-h-dvh bg-white dark:bg-[#12162A] text-[#12162A] dark:text-white shadow-2xl flex flex-col border-x border-[#D5D9E8] dark:border-[#2C3354]"
        style={
          {
            "--brand-primary": tenant.theme.primary,
            "--brand-accent": tenant.theme.accent,
            "--brand-surface": tenant.theme.surface,
            "--brand-text": tenant.theme.text,
          } as React.CSSProperties
        }
      >
        <header
          className="px-4 pt-3.5 pb-4 text-white"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-white/15 hover:bg-white/25 px-3 text-xs font-bold text-white transition"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
              Home
            </Link>

            <div className="flex items-center gap-1.5">
              <ThemeToggleButton lightOnDark />
              <button
                type="button"
                onClick={() => toggleSavedSpot(tenant.slug)}
                className={`inline-flex h-10 items-center gap-1 rounded-[12px] px-3 text-xs font-bold transition ${
                  isSaved
                    ? "bg-[#F26522] text-[#12162A]"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" strokeWidth={2} />
                {isSaved ? "Saved" : "Save"}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="h-13 w-13 rounded-[16px] overflow-hidden border-2 border-white/25 shrink-0"
              style={{ backgroundColor: tenant.iconBg }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={tenant.logoUrl}
                alt={tenant.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h1 className="text-base font-bold truncate">{tenant.name}</h1>
                {tenant.isVerified && (
                  <ShieldCheck className="h-4 w-4 text-[#6CC4C3] shrink-0" strokeWidth={2} />
                )}
              </div>
              <p className="text-xs text-white/85 truncate">{tenant.tagline}</p>
              <p className="text-[11px] text-white/70 truncate mt-0.5">
                {tenant.marketLocation}
              </p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 space-y-4">
          {tenant.vertical_type === "logistics" && (
            <LogisticsStorefront tenant={tenant} />
          )}
          {tenant.vertical_type === "market_merchant" && (
            <MarketMerchantStorefront tenant={tenant} />
          )}
          {tenant.vertical_type === "restaurant" && (
            <RestaurantStorefront tenant={tenant} />
          )}
          {tenant.vertical_type === "solo_driver" && (
            <SoloDriverStorefront tenant={tenant} />
          )}
        </main>
      </div>
    </div>
  );
}

export default function TenantStorefrontPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-[#12162A] text-white flex flex-col items-center justify-center gap-3 text-xs font-medium">
          <Loader2 className="h-6 w-6 animate-spin text-[#F26522]" />
          <span>Opening business app...</span>
        </div>
      }
    >
      <TenantStorefrontContent />
    </Suspense>
  );
}
