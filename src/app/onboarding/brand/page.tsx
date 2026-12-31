"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Palette,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  buildAccessibleTheme,
  extractThemeFromImageUrl,
} from "@/lib/color-extractor";
import { useCumvi } from "@/lib/cumvi-store";
import { createLogoBadgeSvg } from "@/lib/mock-photos";
import type { BrandTheme, Tenant, VerticalType } from "@/lib/types";

const SAMPLE_LOGOS: {
  name: string;
  slug: string;
  vertical: VerticalType;
  market: string;
  tagline: string;
  customDomain: string;
  dataUrl: string;
}[] = [
  {
    name: "Kano Express Logistics",
    slug: "kano-express",
    vertical: "logistics",
    market: "Trade Fair Complex, Lagos",
    tagline: "North-South Same-Day Cargo & Escrow",
    customDomain: "kanoexpress.ng",
    dataUrl: createLogoBadgeSvg("KE", "#1E293B", "#10B981"),
  },
  {
    name: "Adaobi Wholesale Lace",
    slug: "adaobi-lace",
    vertical: "market_merchant",
    market: "Balogun Market, Block C",
    tagline: "Private Wholesale Bridal & Ankara Bales",
    customDomain: "",
    dataUrl: createLogoBadgeSvg("AL", "#581C87", "#F59E0B"),
  },
  {
    name: "Mama Put & Zobo Spot",
    slug: "mamaput-zobo",
    vertical: "restaurant",
    market: "Aspamda Food Court, Lagos",
    tagline: "Hot Jollof & Iced Ginger Zobo in 10 mins",
    customDomain: "mamaputzobo.com",
    dataUrl: createLogoBadgeSvg("MZ", "#991B1B", "#FACC15"),
  },
  {
    name: "Cumvi Official Mark",
    slug: "cumvi-hub",
    vertical: "logistics",
    market: "Trade Fair Gate 1, Lagos",
    tagline: "Held until delivered.",
    customDomain: "hub.cumvi.com",
    dataUrl: "/brand/cumvi-icon.png",
  },
];

export default function BrandOnboardingPage() {
  const router = useRouter();
  const { addTenant } = useCumvi();

  const [businessName, setBusinessName] = useState("Kano Express Logistics");
  const [slug, setSlug] = useState("kano-express");
  const [customDomain, setCustomDomain] = useState("kanoexpress.ng");
  const [vertical, setVertical] = useState<VerticalType>("logistics");
  const [marketLocation, setMarketLocation] = useState("Trade Fair Complex, Lagos");
  const [tagline, setTagline] = useState("North-South Same-Day Cargo & Escrow");
  const [logoUrl, setLogoUrl] = useState(SAMPLE_LOGOS[0].dataUrl);

  const [palette, setPalette] = useState<string[]>(["#1E293B", "#10B981", "#F8FAFC"]);
  const [theme, setTheme] = useState<BrandTheme>(() =>
    buildAccessibleTheme("#1E293B", "#10B981")
  );
  const [extracting, setExtracting] = useState(false);

  useEffect(() => {
    let active = true;
    extractThemeFromImageUrl(logoUrl)
      .then((res) => {
        if (!active) return;
        setPalette(res.palette);
        setTheme(res.theme);
        setExtracting(false);
      })
      .catch(() => {
        if (active) setExtracting(false);
      });
    return () => {
      active = false;
    };
  }, [logoUrl]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtracting(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSamplePick = (sample: (typeof SAMPLE_LOGOS)[number]) => {
    setExtracting(true);
    setBusinessName(sample.name);
    setSlug(sample.slug);
    setVertical(sample.vertical);
    setMarketLocation(sample.market);
    setTagline(sample.tagline);
    setCustomDomain(sample.customDomain);
    setLogoUrl(sample.dataUrl);
  };

  const handleLaunchPwa = () => {
    const cleanSlug =
      slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-") || "my-cumvi-app";

    const newTenant: Tenant = {
      id: `ten-${Date.now()}`,
      slug: cleanSlug,
      name: businessName.trim() || "My Business",
      vertical_type: vertical,
      custom_domain: customDomain.trim() || undefined,
      tagline: tagline.trim() || "Held until delivered.",
      logoUrl,
      iconBg: theme.primary,
      theme,
      marketLocation: marketLocation.trim() || "Trade Fair, Lagos",
      areaTags: ["Trade Fair", "Lagos", marketLocation],
      distanceMeters: 140,
      distanceLabel: "140m away • Live",
      onlineRiders: vertical === "logistics" ? 8 : vertical === "solo_driver" ? 1 : undefined,
      accept_overflow_orders: vertical === "logistics" || vertical === "solo_driver",
      can_dispatch_goods: vertical === "market_merchant",
      has_public_storefront: vertical === "market_merchant" ? false : undefined,
      loyaltyCoins: vertical === "restaurant" ? 120 : undefined,
      isVerified: true,
      statusBadge: vertical === "market_merchant" ? "Private" : "New PWA",
      zoneRates:
        vertical === "logistics"
          ? [
              {
                id: "zr-new-1",
                from: marketLocation || "Trade Fair",
                to: "Balogun / Lagos Island",
                baseFeeNgn: 3000,
                etaMinutes: 45,
                rushMultiplier: 1.35,
              },
              {
                id: "zr-new-2",
                from: marketLocation || "Trade Fair",
                to: "Ikeja / Mainland",
                baseFeeNgn: 3500,
                etaMinutes: 50,
                rushMultiplier: 1.4,
              },
            ]
          : undefined,
      soloVerification:
        vertical === "solo_driver"
          ? {
              ninVerified: true,
              licenseVerified: true,
              guarantorsVerifiedCount: 2,
              completedDeliveries: 6,
              capNgn: 20000,
              capThresholdDeliveries: 25,
            }
          : undefined,
    };

    addTenant(newTenant);
    router.push(`/app/${cleanSlug}`);
  };

  return (
    <div className="min-h-[calc(100dvh-3rem)] bg-[#F1F5F9] dark:bg-[#0F172A] text-[#0F172A] dark:text-white">
      <div className="mx-auto max-w-4xl px-4 py-5 pb-16">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-white/10 hover:bg-slate-100 dark:hover:bg-white/15 border border-slate-200 dark:border-transparent px-3.5 py-2 text-xs font-semibold text-[#0F172A] dark:text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Cumvi Drawer
          </Link>
          <div className="flex items-center gap-2 text-xs font-bold text-[#FF5A1F]">
            <Sparkles className="h-4 w-4" />
            AI Logo-to-Theme Extractor
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Upload & Brand Tokens */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-3xl bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 p-5 shadow-sm">
              <h1 className="text-lg font-extrabold tracking-tight">
                1. Upload Logo &amp; Extract WCAG Theme Tokens
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Cumvi automatically clusters dominant logo colors and calculates
                WCAG-accessible tokens (<code className="text-[#FF5A1F] dark:text-slate-200">--brand-primary</code>,{" "}
                <code className="text-[#FF5A1F] dark:text-slate-200">--brand-accent</code>,{" "}
                <code className="text-[#FF5A1F] dark:text-slate-200">--brand-surface</code>).
              </p>

              {/* Upload zone */}
              <label className="mt-4 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/20 hover:border-[#FF5A1F] bg-slate-50 dark:bg-black/20 p-5 cursor-pointer transition">
                <Upload className="h-6 w-6 text-[#FF5A1F] mb-2" />
                <span className="text-xs font-bold text-[#0F172A] dark:text-white">
                  Upload PNG / JPG / SVG Business Logo
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Processed locally via HTML5 Canvas color clustering
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {/* Instant Sample Logos */}
              <div className="mt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Or test instantly with a Nigerian SMB logo
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SAMPLE_LOGOS.map((sample) => (
                    <button
                      key={sample.slug}
                      type="button"
                      onClick={() => handleSamplePick(sample)}
                      className={`flex items-center gap-2 rounded-xl border p-2 text-left transition ${
                        slug === sample.slug
                          ? "bg-[#FF5A1F]/10 dark:bg-white/15 border-[#FF5A1F]"
                          : "bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={sample.dataUrl}
                        alt={sample.name}
                        className="h-7 w-7 rounded-lg object-cover shrink-0"
                      />
                      <span className="text-[11px] font-semibold leading-tight line-clamp-2">
                        {sample.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Extracted Palette + Contrast */}
              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Palette className="h-4 w-4 text-[#FF5A1F]" />
                    {extracting
                      ? "Extracting colors..."
                      : "Extracted Palette & Manual Tweaks"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    WCAG {theme.contrastRatio}:1
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  {palette.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() =>
                        setTheme(buildAccessibleTheme(hex, theme.accent))
                      }
                      className="flex-1 rounded-xl border border-slate-200 dark:border-white/15 p-1.5 bg-slate-50 dark:bg-black/25 hover:border-[#FF5A1F] transition"
                      title={`Set ${hex} as Primary`}
                    >
                      <div
                        className="h-6 w-full rounded-lg"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="mt-1 block text-[10px] font-mono text-slate-600 dark:text-slate-300">
                        {hex}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="rounded-xl bg-slate-50 dark:bg-black/25 border border-slate-200 dark:border-white/10 p-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-bold text-[#0F172A] dark:text-slate-200">
                        --brand-primary
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {theme.primary}
                      </div>
                    </div>
                    <input
                      type="color"
                      value={theme.primary}
                      onChange={(e) =>
                        setTheme(buildAccessibleTheme(e.target.value, theme.accent))
                      }
                      className="h-8 w-10 rounded cursor-pointer bg-transparent border-0"
                    />
                  </label>
                  <label className="rounded-xl bg-slate-50 dark:bg-black/25 border border-slate-200 dark:border-white/10 p-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-bold text-[#0F172A] dark:text-slate-200">
                        --brand-accent
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {theme.accent}
                      </div>
                    </div>
                    <input
                      type="color"
                      value={theme.accent}
                      onChange={(e) =>
                        setTheme(buildAccessibleTheme(theme.primary, e.target.value))
                      }
                      className="h-8 w-10 rounded cursor-pointer bg-transparent border-0"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Storefront Routing & Vertical Config */}
            <div className="rounded-3xl bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 p-5 space-y-3.5 shadow-sm">
              <h2 className="text-base font-extrabold">
                2. White-Label Routing &amp; Category Template
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => {
                      setBusinessName(e.target.value);
                      setSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/^-|-$/g, "")
                      );
                    }}
                    className="w-full rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Storefront Slug (cumvi.com/app/...)
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 px-3 py-2 text-xs font-mono text-[#0F172A] dark:text-white focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Vertical Template
                  </label>
                  <select
                    value={vertical}
                    onChange={(e) => setVertical(e.target.value as VerticalType)}
                    className="w-full rounded-xl bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-white/10 px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:border-[#FF5A1F]"
                  >
                    <option value="logistics">Logistics &amp; Dispatch (Public)</option>
                    <option value="market_merchant">
                      Wholesale / Market Seller (Private)
                    </option>
                    <option value="restaurant">Food &amp; Drinks (Menu Grid)</option>
                    <option value="solo_driver">
                      Solo Verified Driver (₦20k Cap)
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Custom Domain (Optional SaaS Host)
                  </label>
                  <input
                    type="text"
                    value={customDomain}
                    onChange={(e) => setCustomDomain(e.target.value)}
                    placeholder="ericlogistics.com"
                    className="w-full rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 px-3 py-2 text-xs font-mono text-[#0F172A] dark:text-white focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Market / Hub Location
                  </label>
                  <input
                    type="text"
                    value={marketLocation}
                    onChange={(e) => setMarketLocation(e.target.value)}
                    className="w-full rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 px-3 py-2 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Home Screen Icon & Storefront Preview */}
          <div className="lg:col-span-5 space-y-5">
            {/* Home Screen PWA Icon Preview */}
            <div className="rounded-3xl bg-[#E2E8F0] text-[#0F172A] p-5 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4" />
                  PWA Home Screen Icon
                </span>
                <span className="text-[10px] font-mono text-slate-600">
                  /app/{slug || "brand"}/manifest.webmanifest
                </span>
              </div>

              <div className="rounded-2xl bg-[#94A3B8]/60 p-4 flex items-center justify-around">
                <div className="h-14 w-14 rounded-2xl bg-slate-200/80" />
                <div className="flex flex-col items-center">
                  <div
                    className="h-14 w-14 rounded-2xl p-1.5 shadow-lg flex items-center justify-center overflow-hidden"
                    style={{ backgroundColor: theme.primary }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoUrl}
                      alt="App Icon"
                      className="h-full w-full rounded-xl object-cover"
                    />
                  </div>
                  <span className="mt-1.5 text-[11px] font-bold text-[#0F172A] max-w-[76px] truncate">
                    {businessName}
                  </span>
                </div>
                <div className="h-14 w-14 rounded-2xl bg-slate-200/80" />
                <div className="h-14 w-14 rounded-2xl bg-slate-200/80" />
              </div>

              {/* Live Storefront Mini Preview */}
              <div
                className="mt-4 rounded-2xl bg-white p-4 border border-slate-200 shadow-sm"
                style={
                  {
                    "--brand-primary": theme.primary,
                    "--brand-accent": theme.accent,
                    "--brand-surface": theme.surface,
                    "--brand-text": theme.text,
                  } as React.CSSProperties
                }
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoUrl}
                      alt={businessName}
                      className="h-8 w-8 rounded-lg object-cover"
                    />
                    <div>
                      <div
                        className="text-xs font-extrabold"
                        style={{ color: "var(--brand-primary)" }}
                      >
                        {businessName}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {marketLocation}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    <ShieldCheck className="h-3 w-3" />
                    Escrow
                  </span>
                </div>

                <div
                  className="rounded-xl p-3 mb-3"
                  style={{ backgroundColor: "var(--brand-surface)" }}
                >
                  <div
                    className="text-[11px] font-bold"
                    style={{ color: "var(--brand-text)" }}
                  >
                    {tagline}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Template: {vertical.replace("_", " ").toUpperCase()} • Held
                    until delivered.
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLaunchPwa}
                  className="w-full rounded-full py-2.5 text-xs font-extrabold shadow-md transition hover:brightness-105 flex items-center justify-center gap-2"
                  style={{
                    backgroundColor: "var(--brand-accent)",
                    color: "#FFFFFF",
                  }}
                >
                  <Rocket className="h-4 w-4" />
                  Approve &amp; Launch White-Label PWA
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
