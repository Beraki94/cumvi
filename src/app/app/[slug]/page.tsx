"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Palette,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { LogisticsStorefront } from "@/components/storefronts/LogisticsStorefront";
import { MarketMerchantStorefront } from "@/components/storefronts/MarketMerchantStorefront";
import { RestaurantStorefront } from "@/components/storefronts/RestaurantStorefront";
import { SoloDriverStorefront } from "@/components/storefronts/SoloDriverStorefront";
import { useCumvi } from "@/lib/cumvi-store";

function TenantStorefrontContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const { tenants, drawer, recordRecentSpot, toggleSavedSpot } = useCumvi();

  const tenant = tenants.find((t) => t.slug === slug);

  useEffect(() => {
    if (tenant) {
      recordRecentSpot(tenant.slug);
    }
  }, [tenant, recordRecentSpot]);

  if (!tenant) {
    return (
      <div className="min-h-dvh bg-[#0F172A] text-white flex items-center justify-center p-6">
        <div className="max-w-sm w-full rounded-3xl bg-white/5 border border-white/10 p-6 text-center space-y-3">
          <h1 className="text-lg font-extrabold">Spot Not Found</h1>
          <p className="text-xs text-slate-400">
            No Cumvi tenant found for slug &ldquo;{slug}&rdquo;.
          </p>
          <div className="flex gap-2 justify-center pt-2">
            <Link
              href="/"
              className="rounded-full bg-white text-[#0F172A] px-4 py-2 text-xs font-bold"
            >
              Back to Drawer
            </Link>
            <Link
              href="/onboarding/brand"
              className="rounded-full bg-[#FF5A1F] text-[#0F172A] px-4 py-2 text-xs font-bold"
            >
              Create Brand
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isSaved = drawer.savedSlugs.includes(tenant.slug);

  return (
    <div className="min-h-[calc(100dvh-3rem)] bg-[#E2E8F0] dark:bg-[#070B14] flex justify-center">
      <div
        className="w-full max-w-md min-h-[calc(100dvh-3rem)] bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white shadow-2xl flex flex-col border-x border-slate-200 dark:border-white/10"
        style={
          {
            "--brand-primary": tenant.theme.primary,
            "--brand-accent": tenant.theme.accent,
            "--brand-surface": tenant.theme.surface,
            "--brand-text": tenant.theme.text,
          } as React.CSSProperties
        }
      >
        {/* White-Label Tenant Header */}
        <header
          className="px-4 pt-3 pb-4 text-white"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-[11px] font-bold text-white transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Cumvi Drawer
            </Link>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleSavedSpot(tenant.slug)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition ${
                  isSaved
                    ? "bg-[#FF5A1F] text-[#0F172A]"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <Bookmark className="h-3 w-3" />
                {isSaved ? "Saved" : "Save"}
              </button>
              <Link
                href={`/app/${tenant.slug}/manifest.webmanifest`}
                target="_blank"
                className="inline-flex items-center gap-1 rounded-full bg-white/15 hover:bg-white/25 px-2.5 py-1.5 text-[11px] font-bold text-white"
                title="View White-Label PWA Manifest"
              >
                <Smartphone className="h-3 w-3" />
                PWA
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="h-13 w-13 rounded-2xl overflow-hidden border-2 border-white/25 shrink-0"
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
                <h1 className="text-base font-extrabold truncate">
                  {tenant.name}
                </h1>
                {tenant.isVerified && (
                  <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0" />
                )}
              </div>
              <p className="text-xs text-white/80 truncate">{tenant.tagline}</p>
              <div className="flex items-center gap-2 mt-1 text-[10px] text-white/70 font-mono">
                <span>
                  {tenant.custom_domain ?? `cumvi.com/app/${tenant.slug}`}
                </span>
                <span>•</span>
                <span>{tenant.vertical_type.replace("_", " ")}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Category-Adaptive Storefront Body */}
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

          {/* Subtle Powered-by Footer */}
          <footer className="pt-4 pb-6 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/cumvi-logo-light.png"
                alt="cumvi"
                className="h-4 w-auto object-contain dark:hidden"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/cumvi-logo-dark.png"
                alt="cumvi"
                className="h-4 w-auto object-contain hidden dark:block"
              />
              <span>• Held until delivered.</span>
            </div>
            <Link
              href="/onboarding/brand"
              className="inline-flex items-center gap-1 font-semibold text-slate-500 dark:text-slate-300 hover:text-[#FF5A1F]"
            >
              <Palette className="h-3 w-3" />
              Clone Theme
              <ExternalLink className="h-2.5 w-2.5" />
            </Link>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default function TenantStorefrontPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-[#0F172A] text-white flex items-center justify-center text-xs font-semibold">
          Loading storefront...
        </div>
      }
    >
      <TenantStorefrontContent />
    </Suspense>
  );
}
