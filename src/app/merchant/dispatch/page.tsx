"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  PackageCheck,
  QrCode,
  Send,
  ShieldCheck,
  Truck,
  UserCheck,
} from "lucide-react";
import { QrScannerModal } from "@/components/QrScannerModal";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";
import { MOCK_PACKING_PHOTOS } from "@/lib/mock-photos";
import type { Waybill } from "@/lib/types";

const PHOTO_PRESETS = [
  { label: "Lace / Ankara Bale", url: MOCK_PACKING_PHOTOS.baleFashion },
  { label: "Auto Spares", url: MOCK_PACKING_PHOTOS.autoSpares },
  { label: "Phone Powerbanks", url: MOCK_PACKING_PHOTOS.phoneAccessories },
];

export default function MerchantDispatchPage() {
  const { tenants, porters, addWaybill } = useCumvi();

  const [bagQrCode, setBagQrCode] = useState("BAG-TF-9042");
  const [sellerSlug, setSellerSlug] = useState("mama-chika-wholesale");
  const [buyerName, setBuyerName] = useState("Adebisi Fabrics Store");
  const [buyerPhone, setBuyerPhone] = useState("+234 806 882 1190");
  const [dropoffLocation, setDropoffLocation] = useState("Ikeja Plaza, Lagos");
  const [itemSummary, setItemSummary] = useState(
    "8x Swiss Voile Lace Bundles (Sealed)"
  );
  const [itemValue, setItemValue] = useState("64000");
  const [deliveryFee, setDeliveryFee] = useState("3500");
  const [expiryClose, setExpiryClose] = useState("5:00 PM Today");
  const [packingPhotoUrl, setPackingPhotoUrl] = useState(
    PHOTO_PRESETS[0].url
  );

  // Market Porter zero-smartphone flow
  const [summonPorter, setSummonPorter] = useState(true);
  const [selectedPorterBadge, setSelectedPorterBadge] = useState(
    porters[0]?.badgeCode ?? "PORTER-TF-04"
  );
  const [porterFee, setPorterFee] = useState("1000");
  const [porterTarget, setPorterTarget] = useState<
    "Market Gate Bike" | "Interstate Bus Park"
  >("Market Gate Bike");
  const [busDriverPhone, setBusDriverPhone] = useState("+234 803 771 2099");
  const [busPlate, setBusPlate] = useState("LAG-812-KD");

  const [scannerMode, setScannerMode] = useState<"package" | "porter" | null>(
    null
  );
  const [createdWaybill, setCreatedWaybill] = useState<Waybill | null>(null);

  const selectedSeller =
    tenants.find((t) => t.slug === sellerSlug) ?? tenants[0];
  const selectedPorter = porters.find(
    (p) => p.badgeCode === selectedPorterBadge
  );

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPackingPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateWaybill = (e: React.FormEvent) => {
    e.preventDefault();
    const code = `CMV-TF-${Math.floor(1000 + Math.random() * 9000)}`;
    const handoffPin = String(Math.floor(1000 + Math.random() * 9000));
    const gateReleasePin = String(Math.floor(1000 + Math.random() * 9000));

    const newWaybill: Waybill = {
      code,
      bagQrCode: bagQrCode.trim() || `BAG-${code.slice(-4)}`,
      tenantSlug: selectedSeller.slug,
      sellerName: selectedSeller.name,
      sellerPhone: "+234 805 612 9082",
      sellerAccountLabel: `Zenith Bank •• 4910 (${selectedSeller.name})`,
      buyerName: buyerName.trim() || "Trade Buyer",
      buyerPhone: buyerPhone.trim() || "+234 800 000 0000",
      pickupLocation: selectedSeller.marketLocation,
      dropoffLocation: dropoffLocation.trim() || "Lagos",
      itemSummary: itemSummary.trim() || "Wholesale Sealed Bag",
      itemValueNgn: Number(itemValue) || 0,
      deliveryFeeNgn: Number(deliveryFee) || 0,
      porterFeeNgn: summonPorter ? Number(porterFee) || 0 : 0,
      platformFeeNgn: 100,
      isOverflowJob: false,
      handoffPin,
      gateReleasePin,
      expiryTimeLabel: expiryClose,
      expiryMinutesLeft: 95,
      packingPhotoUrl,
      status: summonPorter ? "porter_assigned" : "funds_held",
      distanceToDropoffMeters: 480,
      assignedPorter:
        summonPorter && selectedPorter
          ? {
              badgeCode: selectedPorter.badgeCode,
              name: selectedPorter.name,
              parkOrGate: porterTarget,
              busDriverPhone:
                porterTarget === "Interstate Bus Park"
                  ? busDriverPhone
                  : undefined,
              busPlate:
                porterTarget === "Interstate Bus Park" ? busPlate : undefined,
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
          id: `ev-pack-${Date.now()}`,
          stage: "1. Open-Bag Packing Proof & Escrow Waybill Created",
          actorName: selectedSeller.name,
          actorRole: "merchant",
          timestamp: "Just now",
          gpsLabel: selectedSeller.marketLocation,
          note: `Sealed in ${bagQrCode}. Expiry timer: ${expiryClose}.`,
          completed: true,
        },
        ...(summonPorter && selectedPorter
          ? [
              {
                id: `ev-prt-${Date.now() + 1}`,
                stage: `2. Market Porter Summoned (${selectedPorter.badgeCode})`,
                actorName: `${selectedPorter.name} • Barrow Porter`,
                actorRole: "market_porter" as const,
                timestamp: "Assigned",
                gpsLabel: porterTarget,
                note: `PVC Neck Badge scanned. Carrying fee ${formatNgn(
                  Number(porterFee) || 0
                )} held until ${porterTarget} scan.`,
                completed: false,
              },
            ]
          : []),
      ],
    };

    addWaybill(newWaybill);
    setCreatedWaybill(newWaybill);
  };

  return (
    <div className="min-h-[calc(100dvh-3rem)] bg-[#F1F5F9] dark:bg-[#070B14] text-[#0F172A] dark:text-white flex justify-center">
      <div className="w-full max-w-md min-h-[calc(100dvh-3rem)] bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white flex flex-col border-x border-slate-200 dark:border-white/10 shadow-xl">
        {/* Header */}
        <header className="bg-slate-50 dark:bg-[#0B1222] text-[#0F172A] dark:text-white px-4 py-4 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center justify-between mb-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-white/10 hover:bg-slate-100 dark:hover:bg-white/20 border border-slate-200 dark:border-transparent px-3 py-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              Drawer
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FF5A1F]/20 text-[#FF5A1F] px-2.5 py-1 text-[11px] font-bold">
              <Clock className="h-3.5 w-3.5" />
              15s Quick-Send
            </span>
          </div>
          <h1 className="text-lg font-extrabold">
            Quick-Send Waybill &amp; Porter Dispatch
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Scan QR bag, snap open-bag photo proof, set market closing timer.
          </p>
        </header>

        <main className="flex-1 p-4 space-y-4 pb-12">
          {createdWaybill ? (
            <div className="rounded-3xl bg-[#0F172A] text-white p-5 space-y-4 shadow-xl">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-extrabold">
                <CheckCircle2 className="h-5 w-5" />
                Waybill Live &amp; Sealed in Escrow!
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Waybill Code</span>
                  <span className="text-sm font-mono font-extrabold text-[#FF5A1F]">
                    {createdWaybill.code}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Seller Handoff PIN (Give to Rider)
                  </span>
                  <span className="text-base font-mono font-extrabold text-white">
                    {createdWaybill.handoffPin}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Closing-Hour Expiry
                  </span>
                  <span className="text-xs font-bold text-amber-300">
                    {createdWaybill.expiryTimeLabel}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/rider/active"
                  className="rounded-full bg-white text-[#0F172A] py-3 text-center text-xs font-extrabold hover:bg-slate-100 transition"
                >
                  Open Rider / Porter App
                </Link>
                <Link
                  href={`/track/${createdWaybill.code}`}
                  className="rounded-full bg-[#FF5A1F] text-[#0F172A] py-3 text-center text-xs font-extrabold hover:brightness-110 transition"
                >
                  Open Buyer Track Page
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setCreatedWaybill(null)}
                className="w-full text-xs text-slate-400 hover:text-white underline pt-1"
              >
                Dispatch another package
              </button>
            </div>
          ) : (
            <form onSubmit={handleCreateWaybill} className="space-y-4">
              {/* Step 1: Sealed Bag QR + Seller */}
              <div className="rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                    1. Sealed QR Bag &amp; Merchant
                  </span>
                  <button
                    type="button"
                    onClick={() => setScannerMode("package")}
                    className="inline-flex items-center gap-1 rounded-full bg-[#0F172A] dark:bg-[#FF5A1F] text-white dark:text-[#0F172A] px-2.5 py-1 text-[11px] font-bold"
                  >
                    <QrCode className="h-3 w-3 text-[#FF5A1F] dark:text-[#0F172A]" />
                    Scan Bag QR
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                      Bag QR ID
                    </label>
                    <input
                      type="text"
                      value={bagQrCode}
                      onChange={(e) => setBagQrCode(e.target.value)}
                      className="w-full rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-mono font-bold text-[#0F172A] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                      Seller Spot
                    </label>
                    <select
                      value={sellerSlug}
                      onChange={(e) => setSellerSlug(e.target.value)}
                      className="w-full rounded-xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/15 px-2.5 py-2 text-xs font-bold text-[#0F172A] dark:text-white"
                    >
                      {tenants.map((t) => (
                        <option key={t.slug} value={t.slug}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Step 2: Open-Bag Packing Photo Proof */}
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                    2. Open-Bag Packing Photo Proof
                  </span>
                  <label className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 px-2.5 py-1 text-[11px] font-bold cursor-pointer">
                    <Camera className="h-3 w-3 text-[#FF5A1F]" />
                    Snap / Upload
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={packingPhotoUrl}
                  alt="Open-bag packing proof"
                  className="w-full h-36 object-cover rounded-xl border border-slate-200 dark:border-white/10"
                />

                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  {PHOTO_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setPackingPhotoUrl(preset.url)}
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold border ${
                        packingPhotoUrl === preset.url
                          ? "bg-[#0F172A] dark:bg-[#FF5A1F] text-white dark:text-[#0F172A] border-[#0F172A] dark:border-[#FF5A1F]"
                          : "bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 3: Escrow Details & Closing-Hour Expiry Timer */}
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-3.5 space-y-2.5">
                <span className="text-xs font-extrabold text-[#0F172A] dark:text-white block">
                  3. Buyer, Escrow &amp; Closing-Hour Timer
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Buyer name"
                    className="rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-white"
                  />
                  <input
                    type="text"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="Buyer WhatsApp/Phone"
                    className="rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-white"
                  />
                </div>
                <input
                  type="text"
                  value={itemSummary}
                  onChange={(e) => setItemSummary(e.target.value)}
                  placeholder="Package summary"
                  className="w-full rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-white"
                />
                <input
                  type="text"
                  value={dropoffLocation}
                  onChange={(e) => setDropoffLocation(e.target.value)}
                  placeholder="Drop-off market / bus park / address"
                  className="w-full rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-white"
                />
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                      Goods Escrow (₦)
                    </label>
                    <input
                      type="number"
                      value={itemValue}
                      onChange={(e) => setItemValue(e.target.value)}
                      className="w-full rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/15 px-2.5 py-2 text-xs font-bold text-[#0F172A] dark:text-white"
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
                      className="w-full rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/15 px-2.5 py-2 text-xs font-bold text-[#0F172A] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                      Market Gate Close
                    </label>
                    <select
                      value={expiryClose}
                      onChange={(e) => setExpiryClose(e.target.value)}
                      className="w-full rounded-xl bg-amber-50 dark:bg-amber-500/20 border border-amber-200 dark:border-amber-400/30 px-2 py-2 text-[11px] font-bold text-amber-900 dark:text-amber-200"
                    >
                      <option>5:00 PM Today</option>
                      <option>5:30 PM Today</option>
                      <option>6:00 PM Today</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Step 4: Summon Market Porter (Zero-Smartphone PVC Neck Badge) */}
              <div className="rounded-2xl bg-[#0F172A] text-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-extrabold flex items-center gap-1.5">
                      <UserCheck className="h-4 w-4 text-[#FF5A1F]" />
                      Summon Market Porter (Zero-Smartphone)
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Scan barrow boy&apos;s laminated PVC Neck QR Badge.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSummonPorter((v) => !v)}
                    className={`relative h-6 w-11 rounded-full transition ${
                      summonPorter ? "bg-[#FF5A1F]" : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${
                        summonPorter ? "left-5" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>

                {summonPorter && (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedPorterBadge}
                        onChange={(e) => setSelectedPorterBadge(e.target.value)}
                        className="flex-1 rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs font-bold text-white"
                      >
                        {porters.map((p) => (
                          <option
                            key={p.id}
                            value={p.badgeCode}
                            className="text-[#0F172A]"
                          >
                            {p.name} ({p.badgeCode})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setScannerMode("porter")}
                        className="rounded-xl bg-[#FF5A1F] text-[#0F172A] px-3 py-2 text-xs font-extrabold flex items-center gap-1"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        PVC QR
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">
                          Porter Carrying Fee (₦)
                        </label>
                        <input
                          type="number"
                          value={porterFee}
                          onChange={(e) => setPorterFee(e.target.value)}
                          className="w-full rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs font-bold text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">
                          Handoff Target
                        </label>
                        <select
                          value={porterTarget}
                          onChange={(e) =>
                            setPorterTarget(
                              e.target.value as
                                | "Market Gate Bike"
                                | "Interstate Bus Park"
                            )
                          }
                          className="w-full rounded-xl bg-white/10 border border-white/15 px-2.5 py-2 text-xs font-bold text-white"
                        >
                          <option
                            value="Market Gate Bike"
                            className="text-[#0F172A]"
                          >
                            Market Gate Bike
                          </option>
                          <option
                            value="Interstate Bus Park"
                            className="text-[#0F172A]"
                          >
                            Interstate Bus Park
                          </option>
                        </select>
                      </div>
                    </div>

                    {porterTarget === "Interstate Bus Park" && (
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={busDriverPhone}
                          onChange={(e) => setBusDriverPhone(e.target.value)}
                          placeholder="Bus driver phone"
                          className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={busPlate}
                          onChange={(e) => setBusPlate(e.target.value)}
                          placeholder="Bus plate (e.g. ABJ-419)"
                          className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs font-mono text-white"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-[#FF5A1F] py-3.5 text-sm font-extrabold text-[#0F172A] shadow-lg shadow-[#FF5A1F]/25 hover:brightness-110 transition flex items-center justify-center gap-2"
              >
                <Send className="h-4 w-4" />
                Seal Bag &amp; Create Escrow Waybill
              </button>

              <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500 pt-1">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Held until delivered
                </span>
                <span className="inline-flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5 text-[#FF5A1F]" />
                  4-Point Custody
                </span>
                <span className="inline-flex items-center gap-1">
                  <PackageCheck className="h-3.5 w-3.5 text-[#0F172A]" />
                  ₦100 Split Fee
                </span>
              </div>
            </form>
          )}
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
      </div>
    </div>
  );
}
