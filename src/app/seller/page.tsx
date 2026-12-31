"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  Package,
  Plus,
  QrCode,
  Send,
  Store,
  UserCheck,
} from "lucide-react";
import { QrScannerModal } from "@/components/QrScannerModal";
import { RoleLoginModal } from "@/components/RoleLoginModal";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";
import { createProductThumbSvg, MOCK_PACKING_PHOTOS } from "@/lib/mock-photos";
import type { Waybill, WaybillStatus } from "@/lib/types";

const STATUS_LABELS: Record<WaybillStatus, string> = {
  pending_pickup: "Pending Pickup",
  with_porter: "With Porter",
  in_transit: "In Transit",
  arrived: "Arrived",
  delivered: "Delivered & Paid",
};

const PHOTO_PRESETS = [
  { label: "Lace / Ankara", url: MOCK_PACKING_PHOTOS.baleFashion },
  { label: "Auto Spares", url: MOCK_PACKING_PHOTOS.autoSpares },
  { label: "Accessories", url: MOCK_PACKING_PHOTOS.phoneAccessories },
];

export default function SellerDashboardPage() {
  const {
    tenants,
    porters,
    waybills,
    addWaybill,
    updateTenant,
    addCatalogProduct,
  } = useCumvi();

  const sellerTenant =
    tenants.find((t) => t.slug === "mamachika") ??
    tenants.find((t) => t.vertical_type === "market_merchant") ??
    tenants[0];

  const [activePanel, setActivePanel] = useState<"none" | "send" | "store">(
    "none"
  );

  // Send a Package (15s) state
  const [bagQrCode, setBagQrCode] = useState("BAG-BL-9042");
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [dropoffLocation, setDropoffLocation] = useState("");
  const [itemSummary, setItemSummary] = useState("");
  const [podAmount, setPodAmount] = useState("45000");
  const [deliveryFee, setDeliveryFee] = useState("3000");
  const [expiryClose, setExpiryClose] = useState("5:00 PM Today");
  const [packingPhotoUrl, setPackingPhotoUrl] = useState(PHOTO_PRESETS[0].url);

  const [pickupHelper, setPickupHelper] = useState<"porter" | "rider">(
    "porter"
  );
  const [selectedPorterBadge, setSelectedPorterBadge] = useState(
    porters[0]?.badgeCode ?? "PORTER-TF-04"
  );
  const [porterFee, setPorterFee] = useState("1000");
  const [scannerMode, setScannerMode] = useState<"package" | "porter" | null>(
    null
  );
  const [loginOpen, setLoginOpen] = useState(false);
  const [createdWaybill, setCreatedWaybill] = useState<Waybill | null>(null);

  // My Online Store (Optional) state
  const [prodTitle, setProdTitle] = useState("");
  const [prodPrice, setProdPrice] = useState("35000");
  const [prodUnit, setProdUnit] = useState("bundle");
  const [copiedLink, setCopiedLink] = useState(false);

  const storeEnabled = Boolean(sellerTenant.has_public_storefront);
  const privateLink = `cumvi.com/app/${sellerTenant.slug}`;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPackingPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSendPackage = (e: React.FormEvent) => {
    e.preventDefault();
    const code = `CMV-BL-${Math.floor(1000 + Math.random() * 9000)}`;
    const handoffPin = String(Math.floor(1000 + Math.random() * 9000));
    const gateReleasePin = String(Math.floor(1000 + Math.random() * 9000));
    const porter = porters.find((p) => p.badgeCode === selectedPorterBadge);

    const newWaybill: Waybill = {
      code,
      bagQrCode: bagQrCode.trim() || `BAG-${code.slice(-4)}`,
      tenantSlug: sellerTenant.slug,
      sellerName: sellerTenant.name,
      sellerPhone: "+234 805 612 9082",
      sellerAccountLabel: `GTBank •• 8821 (${sellerTenant.name})`,
      buyerName: buyerName.trim() || "Market Buyer",
      buyerPhone: buyerPhone.trim() || "+234 806 310 5542",
      pickupLocation: sellerTenant.marketLocation,
      dropoffLocation: dropoffLocation.trim() || "Lagos",
      itemSummary: itemSummary.trim() || "Wholesale Sealed Bag",
      itemValueNgn: Number(podAmount) || 0,
      deliveryFeeNgn: Number(deliveryFee) || 0,
      porterFeeNgn: pickupHelper === "porter" ? Number(porterFee) || 0 : 0,
      platformFeeNgn: 100,
      isOverflowJob: false,
      handoffPin,
      gateReleasePin,
      expiryTimeLabel: expiryClose,
      expiryMinutesLeft: 90,
      packingPhotoUrl,
      status: pickupHelper === "porter" ? "with_porter" : "pending_pickup",
      distanceToDropoffMeters: 400,
      assignedPorter:
        pickupHelper === "porter" && porter
          ? {
              badgeCode: porter.badgeCode,
              name: porter.name,
              parkOrGate: "Market Gate Bike Bay",
              porterPaid: false,
            }
          : undefined,
      assignedRider: {
        name: "Samson Okon (Eric Logistics)",
        phone: "+234 802 334 9001",
        maskedProxyPhone: "+234 700 882 4190",
        isOverflowPartner: false,
      },
      paidRemotely: false,
      paymentSettled: false,
      createdAt: "Just now",
      custodyTimeline: [
        {
          id: `sl-${Date.now()}`,
          stage: "Packed & Open-Bag Photo Taken",
          actorName: sellerTenant.name,
          actorRole: "merchant",
          timestamp: "Just now",
          gpsLabel: sellerTenant.marketLocation,
          note: `Sealed in ${bagQrCode}. Pickup before ${expiryClose}.`,
          completed: true,
        },
      ],
    };

    addWaybill(newWaybill);
    setCreatedWaybill(newWaybill);
    setActivePanel("none");
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodTitle.trim()) return;
    addCatalogProduct(sellerTenant.slug, {
      id: `cat-${Date.now()}`,
      title: prodTitle.trim(),
      category: "New Arrivals",
      wholesalePriceNgn: Number(prodPrice) || 10000,
      unitLabel: prodUnit.trim() || "piece",
      moq: 1,
      stockLabel: "Ready today",
      imageUrl: createProductThumbSvg(
        prodTitle.trim().slice(0, 12),
        sellerTenant.theme.primary,
        sellerTenant.theme.accent
      ),
    });
    setProdTitle("");
  };

  const handleCopyLink = () => {
    try {
      void navigator.clipboard.writeText(`https://${privateLink}`);
    } catch {
      // ignore
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="min-h-dvh bg-[#F1F5F9] dark:bg-[#070B14] text-[#0F172A] dark:text-white flex justify-center">
      <div className="w-full max-w-md min-h-dvh bg-white dark:bg-[#0F172A] flex flex-col pb-12 border-x border-slate-200 dark:border-white/10 shadow-xl">
        {/* Clean Seller Header */}
        <header className="px-4 py-4 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B1222]">
          <div className="flex items-center justify-between mb-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-transparent px-3 py-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>
            <div className="flex items-center gap-1.5">
              <ThemeToggleButton />
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="rounded-full bg-[#FF5A1F]/15 text-[#FF5A1F] px-3 py-1 text-[11px] font-bold"
              >
                Seller ▾
              </button>
            </div>
          </div>
          <h1 className="text-lg font-extrabold">{sellerTenant.name}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {sellerTenant.marketLocation}
          </p>
        </header>

        <main className="p-4 space-y-5">
          {/* Two Big Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setCreatedWaybill(null);
                setActivePanel(activePanel === "send" ? "none" : "send");
              }}
              className="rounded-2xl bg-[#FF5A1F] text-[#0F172A] p-4 text-left shadow-md hover:brightness-110 transition flex flex-col justify-between min-h-[112px]"
            >
              <Send className="h-6 w-6" />
              <div>
                <div className="text-sm font-extrabold leading-tight">
                  Send a Package (15s)
                </div>
                <div className="text-[11px] font-semibold opacity-80 mt-0.5">
                  Photo, QR bag &amp; porter
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                setActivePanel(activePanel === "store" ? "none" : "store")
              }
              className="rounded-2xl bg-[#F1F5F9] dark:bg-white/10 border border-slate-200 dark:border-white/10 p-4 text-left hover:border-[#FF5A1F] transition flex flex-col justify-between min-h-[112px]"
            >
              <Store className="h-6 w-6 text-[#FF5A1F]" />
              <div>
                <div className="text-sm font-extrabold leading-tight">
                  My Online Store
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Optional • {storeEnabled ? "On" : "Off"}
                </div>
              </div>
            </button>
          </div>

          {/* Newly Created Package Confirmation */}
          {createdWaybill && (
            <div className="rounded-2xl bg-[#0F172A] text-white p-4 space-y-3 border border-[#FF5A1F]">
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Package Ready! Give Pickup PIN to Rider
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2.5">
                <span className="text-xs text-slate-300">Package Code</span>
                <span className="text-sm font-mono font-extrabold">
                  {createdWaybill.code}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2.5">
                <span className="text-xs text-slate-300">
                  4-Digit Pickup PIN
                </span>
                <span className="text-lg font-mono font-extrabold text-[#FF5A1F]">
                  {createdWaybill.handoffPin}
                </span>
              </div>
              <Link
                href={`/track/${createdWaybill.code}`}
                className="block w-full rounded-full bg-[#FF5A1F] py-2.5 text-center text-xs font-extrabold text-[#0F172A]"
              >
                Open Buyer Tracking Link
              </Link>
            </div>
          )}

          {/* Panel 1: Send a Package (15s) */}
          {activePanel === "send" && (
            <form
              onSubmit={handleSendPackage}
              className="rounded-2xl border border-slate-200 dark:border-white/15 bg-[#F1F5F9] dark:bg-white/5 p-4 space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold">
                  1. Scan QR Bag &amp; Open-Bag Photo
                </span>
                <button
                  type="button"
                  onClick={() => setScannerMode("package")}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0F172A] text-white px-2.5 py-1 text-[11px] font-bold"
                >
                  <QrCode className="h-3 w-3 text-[#FF5A1F]" />
                  Scan Bag
                </button>
              </div>

              <input
                type="text"
                value={bagQrCode}
                onChange={(e) => setBagQrCode(e.target.value)}
                placeholder="QR Bag ID"
                className="w-full rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-mono font-bold"
              />

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={packingPhotoUrl}
                alt="Open bag photo"
                className="w-full h-32 object-cover rounded-xl border border-slate-200 dark:border-white/10"
              />

              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  {PHOTO_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setPackingPhotoUrl(p.url)}
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold border ${
                        packingPhotoUrl === p.url
                          ? "bg-[#0F172A] text-white border-[#0F172A]"
                          : "bg-white dark:bg-white/10 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <label className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 px-2.5 py-1 text-[11px] font-bold cursor-pointer">
                  <Camera className="h-3 w-3 text-[#FF5A1F]" />
                  Camera
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Buyer name"
                  className="rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="Buyer phone"
                  className="rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
                />
              </div>

              <input
                type="text"
                value={itemSummary}
                onChange={(e) => setItemSummary(e.target.value)}
                placeholder="Items inside bag (e.g. 6x Lace bundles)"
                className="w-full rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={dropoffLocation}
                onChange={(e) => setDropoffLocation(e.target.value)}
                placeholder="Delivery address / bus park"
                className="w-full rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
              />

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                    Pay on Delivery (₦)
                  </label>
                  <input
                    type="number"
                    value={podAmount}
                    onChange={(e) => setPodAmount(e.target.value)}
                    className="w-full rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-2.5 py-2 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                    Delivery Fee (₦)
                  </label>
                  <input
                    type="number"
                    value={deliveryFee}
                    onChange={(e) => setDeliveryFee(e.target.value)}
                    className="w-full rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-2.5 py-2 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                    Pickup Cutoff
                  </label>
                  <select
                    value={expiryClose}
                    onChange={(e) => setExpiryClose(e.target.value)}
                    className="w-full rounded-xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/15 px-2 py-2 text-[11px] font-bold"
                  >
                    <option>5:00 PM Today</option>
                    <option>5:30 PM Today</option>
                    <option>6:00 PM Today</option>
                  </select>
                </div>
              </div>

              {/* Summon Market Porter or Dispatch Rider */}
              <div className="rounded-xl bg-white dark:bg-white/10 p-3 space-y-2 border border-slate-200 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold flex items-center gap-1.5">
                    <UserCheck className="h-4 w-4 text-[#FF5A1F]" />
                    Who Picks It Up?
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setPickupHelper("porter")}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        pickupHelper === "porter"
                          ? "bg-[#FF5A1F] text-[#0F172A]"
                          : "bg-slate-100 dark:bg-white/10"
                      }`}
                    >
                      Market Porter
                    </button>
                    <button
                      type="button"
                      onClick={() => setPickupHelper("rider")}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        pickupHelper === "rider"
                          ? "bg-[#FF5A1F] text-[#0F172A]"
                          : "bg-slate-100 dark:bg-white/10"
                      }`}
                    >
                      Dispatch Rider
                    </button>
                  </div>
                </div>

                {pickupHelper === "porter" && (
                  <div className="flex items-center gap-2 pt-1">
                    <select
                      value={selectedPorterBadge}
                      onChange={(e) => setSelectedPorterBadge(e.target.value)}
                      className="flex-1 rounded-xl bg-slate-100 dark:bg-[#1E293B] border border-slate-200 dark:border-white/15 px-2.5 py-2 text-xs font-bold"
                    >
                      {porters.map((p) => (
                        <option key={p.id} value={p.badgeCode}>
                          {p.name} ({p.badgeCode})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={porterFee}
                      onChange={(e) => setPorterFee(e.target.value)}
                      className="w-20 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/15 px-2 py-2 text-xs font-bold"
                      title="Porter carrying fee"
                    />
                    <button
                      type="button"
                      onClick={() => setScannerMode("porter")}
                      className="rounded-xl bg-[#0F172A] text-white px-2.5 py-2 text-xs font-bold"
                      title="Scan Porter Neck Badge"
                    >
                      <QrCode className="h-4 w-4 text-[#FF5A1F]" />
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-[#FF5A1F] py-3 text-xs font-extrabold text-[#0F172A] shadow hover:brightness-110 transition"
              >
                Send Package Now
              </button>
            </form>
          )}

          {/* Panel 2: My Online Store (Optional) */}
          {activePanel === "store" && (
            <div className="rounded-2xl border border-slate-200 dark:border-white/15 bg-[#F1F5F9] dark:bg-white/5 p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-extrabold">
                    Turn On My Online Store
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Hidden from public search. Only people with your link see it.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateTenant(sellerTenant.slug, {
                      has_public_storefront: !storeEnabled,
                    })
                  }
                  className={`relative h-7 w-12 rounded-full transition shrink-0 ${
                    storeEnabled ? "bg-[#FF5A1F]" : "bg-slate-400"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                      storeEnabled ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>

              <div className="rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    Your Private Store Link
                  </div>
                  <div className="text-xs font-bold truncate">
                    {privateLink}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="rounded-lg bg-slate-100 dark:bg-white/10 px-2.5 py-1.5 text-[11px] font-bold inline-flex items-center gap-1"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedLink ? "Copied" : "Copy"}
                  </button>
                  <Link
                    href={`/app/${sellerTenant.slug}`}
                    className="rounded-lg bg-[#FF5A1F] text-[#0F172A] px-2.5 py-1.5 text-[11px] font-extrabold"
                  >
                    View
                  </Link>
                </div>
              </div>

              <form onSubmit={handleAddProduct} className="space-y-2 pt-1">
                <div className="text-xs font-extrabold">Add a Product</div>
                <input
                  type="text"
                  value={prodTitle}
                  onChange={(e) => setProdTitle(e.target.value)}
                  placeholder="Product name (e.g. Gold Lace 10 Yards)"
                  className="w-full rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="Price (₦)"
                    className="rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={prodUnit}
                    onChange={(e) => setProdUnit(e.target.value)}
                    placeholder="Unit (bundle, carton)"
                    className="rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A] py-2.5 text-xs font-extrabold inline-flex items-center justify-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add to My Store
                </button>
              </form>
            </div>
          )}

          {/* Active Packages List */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Packages ({waybills.length})
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                <Clock className="h-3 w-3" /> Today
              </span>
            </div>

            <div className="space-y-2.5">
              {waybills.map((w) => (
                <Link
                  key={w.code}
                  href={`/track/${w.code}`}
                  className="block rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#FF5A1F] p-3.5 transition"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-extrabold flex items-center gap-1.5">
                      <Package className="h-3.5 w-3.5 text-[#FF5A1F]" />
                      {w.buyerName}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        w.status === "delivered"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {STATUS_LABELS[w.status]}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {w.itemSummary}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{w.dropoffLocation}</span>
                    <span className="font-extrabold text-[#0F172A] dark:text-white">
                      {formatNgn(w.itemValueNgn)} • PIN {w.handoffPin}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </main>

        <QrScannerModal
          open={scannerMode !== null}
          mode={scannerMode ?? "global"}
          onClose={() => setScannerMode(null)}
          onDetected={(val) => {
            if (scannerMode === "porter") {
              setSelectedPorterBadge(val);
            } else {
              setBagQrCode(val);
            }
          }}
        />
        <RoleLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    </div>
  );
}
