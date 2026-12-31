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
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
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
    tagline: "North-South Same-Day Delivery",
    customDomain: "kanoexpress.ng",
    dataUrl: createLogoBadgeSvg("KE", "#12162A", "#12805C"),
  },
  {
    name: "Adaobi Wholesale Lace",
    slug: "adaobi-lace",
    vertical: "market_merchant",
    market: "Balogun Market, Block C",
    tagline: "Wholesale Bridal & Ankara Store",
    customDomain: "",
    dataUrl: createLogoBadgeSvg("AL", "#2C3354", "#F5B82E"),
  },
  {
    name: "Mama Put & Zobo Spot",
    slug: "mamaput-zobo",
    vertical: "restaurant",
    market: "Aspamda Food Court, Lagos",
    tagline: "Hot Jollof & Iced Ginger Zobo in 10 mins",
    customDomain: "mamaputzobo.com",
    dataUrl: createLogoBadgeSvg("MZ", "#973613", "#F5B82E"),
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

  const [palette, setPalette] = useState<string[]>(["#12162A", "#F26522", "#EEF0F6"]);
  const [theme, setTheme] = useState<BrandTheme>(() =>
    buildAccessibleTheme("#12162A", "#F26522")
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
      if (typeof reader.result === "string") setLogoUrl(reader.result);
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
    <div className="min-h-dvh bg-[#EEF0F6] dark:bg-[#12162A] text-[#12162A] dark:text-white">
      <div className="mx-auto max-w-[1200px] px-4 py-5 pb-16">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-[12px] bg-white dark:bg-[#2C3354] border border-[#D5D9E8] dark:border-[#434B6E] px-3.5 text-xs font-bold"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            Home
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#F26522]">
              Business Brand Setup
            </span>
            <ThemeToggleButton />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-[16px] bg-white dark:bg-[#2C3354]/40 border border-[#D5D9E8] dark:border-[#2C3354] p-5">
              <h1 className="text-xl font-bold tracking-tight">
                1. Upload Your Logo &amp; Pick Colors
              </h1>
              <p className="text-sm text-[#5C6588] dark:text-[#9AA2C0] mt-1">
                Upload your logo and Cumvi automatically picks matching colors
                for your mobile store and home-screen icon.
              </p>

              <label className="mt-4 flex flex-col items-center justify-center rounded-[16px] border-2 border-dashed border-[#D5D9E8] dark:border-[#434B6E] hover:border-[#F26522] bg-[#EEF0F6]/50 dark:bg-[#12162A]/40 p-5 cursor-pointer transition">
                <Upload className="h-6 w-6 text-[#F26522] mb-2" strokeWidth={2} />
                <span className="text-sm font-bold">Upload Business Logo</span>
                <span className="text-xs text-[#5C6588] dark:text-[#9AA2C0] mt-0.5">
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
                <p className="text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0] mb-2">
                  Or try a sample business
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SAMPLE_LOGOS.map((sample) => (
                    <button
                      key={sample.slug}
                      type="button"
                      onClick={() => handleSamplePick(sample)}
                      className={`flex items-center gap-2 rounded-[12px] border p-2 text-left transition ${
                        slug === sample.slug
                          ? "bg-[#FEF1EC] dark:bg-[#F26522]/15 border-[#F26522]"
                          : "bg-[#EEF0F6]/60 dark:bg-[#2C3354]/40 border-[#D5D9E8] dark:border-[#2C3354]"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={sample.dataUrl}
                        alt={sample.name}
                        className="h-7 w-7 rounded-[8px] object-cover shrink-0"
                      />
                      <span className="text-xs font-semibold leading-tight line-clamp-2">
                        {sample.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#EEF0F6] dark:border-[#2C3354]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold flex items-center gap-1.5">
                    <Palette className="h-4 w-4 text-[#F26522]" strokeWidth={2} />
                    {extracting ? "Picking colors..." : "Your Brand Colors"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#12805C] px-2.5 py-1 text-xs font-semibold text-white">
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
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
                      className="flex-1 rounded-[12px] border border-[#D5D9E8] dark:border-[#434B6E] p-1.5 bg-[#EEF0F6]/50 dark:bg-[#12162A]/40 hover:border-[#F26522] transition"
                    >
                      <div
                        className="h-6 w-full rounded-[8px]"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="mt-1 block text-[11px] font-mono text-[#5C6588] dark:text-[#D5D9E8]">
                        {hex}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="rounded-[12px] bg-[#EEF0F6]/60 dark:bg-[#12162A]/40 border border-[#D5D9E8] dark:border-[#434B6E] p-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold">Main Color</div>
                      <div className="text-[11px] font-mono text-[#5C6588] dark:text-[#9AA2C0]">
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
                  <label className="rounded-[12px] bg-[#EEF0F6]/60 dark:bg-[#12162A]/40 border border-[#D5D9E8] dark:border-[#434B6E] p-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold">Button Color</div>
                      <div className="text-[11px] font-mono text-[#5C6588] dark:text-[#9AA2C0]">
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

            <div className="rounded-[16px] bg-white dark:bg-[#2C3354]/40 border border-[#D5D9E8] dark:border-[#2C3354] p-5 space-y-3.5">
              <h2 className="text-base font-bold">2. Business Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0] mb-1">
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
                    className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#12162A]/50 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0] mb-1">
                    Your App Link (cumvi.com/app/...)
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#12162A]/50 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0] mb-1">
                    Business Type
                  </label>
                  <select
                    value={vertical}
                    onChange={(e) =>
                      setVertical(e.target.value as VerticalType)
                    }
                    className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#12162A] border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm"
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
                  <label className="block text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0] mb-1">
                    Website Domain (Optional)
                  </label>
                  <input
                    type="text"
                    value={customDomain}
                    onChange={(e) => setCustomDomain(e.target.value)}
                    placeholder="ericlogistics.com"
                    className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#12162A]/50 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0] mb-1">
                    Market / Area Location
                  </label>
                  <input
                    type="text"
                    value={marketLocation}
                    onChange={(e) => setMarketLocation(e.target.value)}
                    className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#12162A]/50 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-[16px] bg-[#D5D9E8] text-[#12162A] p-5 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4" strokeWidth={2} />
                  Phone Home Screen Icon
                </span>
              </div>

              <div className="rounded-[16px] bg-[#9AA2C0]/60 p-4 flex items-center justify-around">
                <div className="h-14 w-14 rounded-[14px] bg-[#EEF0F6]" />
                <div className="flex flex-col items-center">
                  <div
                    className="h-14 w-14 rounded-[14px] p-1.5 shadow-lg flex items-center justify-center overflow-hidden"
                    style={{ backgroundColor: theme.primary }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoUrl}
                      alt="App Icon"
                      className="h-full w-full rounded-[10px] object-cover"
                    />
                  </div>
                  <span className="mt-1.5 text-xs font-bold text-[#12162A] max-w-[80px] truncate">
                    {businessName}
                  </span>
                </div>
                <div className="h-14 w-14 rounded-[14px] bg-[#EEF0F6]" />
                <div className="h-14 w-14 rounded-[14px] bg-[#EEF0F6]" />
              </div>

              <div className="mt-4 rounded-[16px] bg-white p-4 border border-[#D5D9E8] shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoUrl}
                      alt={businessName}
                      className="h-8 w-8 rounded-[8px] object-cover"
                    />
                    <div>
                      <div
                        className="text-xs font-bold"
                        style={{ color: theme.primary }}
                      >
                        {businessName}
                      </div>
                      <div className="text-[11px] text-[#5C6588]">
                        {marketLocation}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#12805C] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    <ShieldCheck className="h-3 w-3" strokeWidth={2} />
                    Verified
                  </span>
                </div>

                <div
                  className="rounded-[12px] p-3 mb-3"
                  style={{ backgroundColor: theme.surface }}
                >
                  <div
                    className="text-xs font-bold"
                    style={{ color: theme.text }}
                  >
                    {tagline}
                  </div>
                  <div className="text-[11px] text-[#5C6588] mt-0.5">
                    Scan. Track. Paid Instantly.
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLaunchPwa}
                  className="w-full min-h-[48px] rounded-[12px] bg-[#F26522] text-sm font-bold text-[#12162A] shadow-sm transition hover:brightness-105 flex items-center justify-center gap-2"
                >
                  <Rocket className="h-4 w-4" strokeWidth={2} />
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
