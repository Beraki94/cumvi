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
  Upload,
} from "lucide-react";
import {
  buildAccessibleTheme,
  extractThemeFromImageUrl,
} from "@/lib/color-extractor";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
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
    tagline: "North-South Same-Day Delivery",
    customDomain: "kanoexpress.ng",
    dataUrl: createLogoBadgeSvg("KE", "#1E293B", "#10B981"),
  },
  {
    name: "Adaobi Wholesale Lace",
    slug: "adaobi-lace",
    vertical: "market_merchant",
    market: "Balogun Market, Block C",
    tagline: "Wholesale Bridal & Ankara Store",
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
    name: "Cumvi Hub Dispatch",
    slug: "cumvi-hub",
    vertical: "logistics",
    market: "Trade Fair Gate 1, Lagos",
    tagline: "Scan. Track. Paid Instantly.",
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
  const [tagline, setTagline] = useState("North-South Same-Day Delivery");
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
      tagline: tagline.trim() || "Scan. Track. Paid Instantly.",
      logoUrl,
      iconBg: theme.primary,
      theme,
      marketLocation: marketLocation.trim() || "Trade Fair, Lagos",
      areaTags: ["Trade Fair", "Lagos", marketLocation],
      distanceMeters: 140,
      distanceLabel: "140m away",
      onlineRiders:
        vertical === "logistics" ? 8 : vertical === "solo_driver" ? 1 : undefined,
      accept_overflow_orders:
        vertical === "logistics" || vertical === "solo_driver",
      can_dispatch_goods: vertical === "market_merchant",
      has_public_storefront: vertical === "market_merchant" ? true : undefined,
      loyaltyCoins: vertical === "restaurant" ? 120 : undefined,
      isVerified: true,
      statusBadge: vertical === "market_merchant" ? "Store" : "New",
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
    <div className="min-h-dvh bg-[#F1F5F9] dark:bg-[#0F172A] text-[#0F172A] dark:text-white">
      <div className="mx-auto max-w-4xl px-4 py-5 pb-16">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-white/10 hover:bg-slate-100 dark:hover:bg-white/15 border border-slate-200 dark:border-transparent px-3.5 py-2 text-xs font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#FF5A1F]">
              Business Brand Setup
            </span>
            <ThemeToggleButton />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-3xl bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 p-5 shadow-sm">
              <h1 className="text-lg font-extrabold tracking-tight">
                1. Upload Your Logo &amp; Pick Colors
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Upload your logo and Cumvi automatically picks matching colors
                for your mobile store and home-screen icon.
              </p>

              <label className="mt-4 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/20 hover:border-[#FF5A1F] bg-slate-50 dark:bg-black/20 p-5 cursor-pointer transition">
                <Upload className="h-6 w-6 text-[#FF5A1F] mb-2" />
                <span className="text-xs font-bold">Upload Business Logo</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  PNG, JPG, or SVG
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <div className="mt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Or try a sample business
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
                          : "bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10"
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

              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Palette className="h-4 w-4 text-[#FF5A1F]" />
                    {extracting
                      ? "Picking colors..."
                      : "Your Brand Colors"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    Easy to Read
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
                      <div className="text-[11px] font-bold">Main Color</div>
                      <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {theme.primary}
                      </div>
                    </div>
                    <input
                      type="color"
                      value={theme.primary}
                      onChange={(e) =>
                        setTheme(
                          buildAccessibleTheme(e.target.value, theme.accent)
                        )
                      }
                      className="h-8 w-10 rounded cursor-pointer bg-transparent border-0"
                    />
                  </label>
                  <label className="rounded-xl bg-slate-50 dark:bg-black/25 border border-slate-200 dark:border-white/10 p-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-bold">Button Color</div>
                      <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {theme.accent}
                      </div>
                    </div>
                    <input
                      type="color"
                      value={theme.accent}
                      onChange={(e) =>
                        setTheme(
                          buildAccessibleTheme(theme.primary, e.target.value)
                        )
                      }
                      className="h-8 w-10 rounded cursor-pointer bg-transparent border-0"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 p-5 space-y-3.5 shadow-sm">
              <h2 className="text-base font-extrabold">2. Business Details</h2>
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
                    className="w-full rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Your App Link (cumvi.com/app/...)
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Business Type
                  </label>
                  <select
                    value={vertical}
                    onChange={(e) =>
                      setVertical(e.target.value as VerticalType)
                    }
                    className="w-full rounded-xl bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-white/10 px-3 py-2 text-xs"
                  >
                    <option value="logistics">Delivery / Logistics</option>
                    <option value="market_merchant">
                      Market Seller (Private Link)
                    </option>
                    <option value="restaurant">Food &amp; Drinks</option>
                    <option value="solo_driver">Solo Driver</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Website Domain (Optional)
                  </label>
                  <input
                    type="text"
                    value={customDomain}
                    onChange={(e) => setCustomDomain(e.target.value)}
                    placeholder="ericlogistics.com"
                    className="w-full rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Market / Area Location
                  </label>
                  <input
                    type="text"
                    value={marketLocation}
                    onChange={(e) => setMarketLocation(e.target.value)}
                    className="w-full rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Phone Preview */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-[#E2E8F0] text-[#0F172A] p-5 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4" />
                  Phone Home Screen Icon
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

              <div className="mt-4 rounded-2xl bg-white p-4 border border-slate-200 shadow-sm">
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
                        style={{ color: theme.primary }}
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
                    Verified
                  </span>
                </div>

                <div
                  className="rounded-xl p-3 mb-3"
                  style={{ backgroundColor: theme.surface }}
                >
                  <div
                    className="text-[11px] font-bold"
                    style={{ color: theme.text }}
                  >
                    {tagline}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Scan. Track. Paid Instantly.
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLaunchPwa}
                  className="w-full rounded-full py-2.5 text-xs font-extrabold shadow-md transition hover:brightness-105 flex items-center justify-center gap-2"
                  style={{
                    backgroundColor: theme.accent,
                    color: "#FFFFFF",
                  }}
                >
                  <Rocket className="h-4 w-4" />
                  Save &amp; Open My App
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
