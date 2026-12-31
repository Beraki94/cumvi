"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Flame,
  QrCode,
  Truck,
} from "lucide-react";
import { QrScannerModal } from "@/components/QrScannerModal";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";
import { MOCK_PACKING_PHOTOS } from "@/lib/mock-photos";
import type { Tenant, ZoneRate } from "@/lib/types";

export function LogisticsStorefront({ tenant }: { tenant: Tenant }) {
  const router = useRouter();
  const { addWaybill } = useCumvi();

  const [scannerOpen, setScannerOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [urgentDelivery, setUrgentDelivery] = useState(false);
  const [selectedZone, setSelectedZone] = useState<ZoneRate | null>(
    tenant.zoneRates?.[0] ?? null
  );
  const [pickupAddress, setPickupAddress] = useState(tenant.marketLocation);
  const [receiverName, setReceiverName] = useState("");
  const [receiverPhone, setReceiverPhone] = useState("");
  const [itemSummary, setItemSummary] = useState("");
  const [podAmount, setPodAmount] = useState("25000");

  const zones = tenant.zoneRates ?? [];

  const getZonePrice = (zone: ZoneRate) =>
    urgentDelivery
      ? Math.round((zone.baseFeeNgn * zone.rushMultiplier) / 100) * 100
      : zone.baseFeeNgn;

  const handleBookPickup = (e: React.FormEvent) => {
    e.preventDefault();
    const fee = selectedZone ? getZonePrice(selectedZone) : 3000;
    const code = `CMV-PK-${Math.floor(1000 + Math.random() * 9000)}`;
    addWaybill({
      code,
      bagQrCode: `BAG-${code.slice(-4)}`,
      tenantSlug: tenant.slug,
      sellerName: tenant.name,
      sellerPhone: "+234 803 712 4401",
      sellerAccountLabel: `Zenith Bank •• 4910 (${tenant.name})`,
      buyerName: receiverName.trim() || "Customer",
      buyerPhone: receiverPhone.trim() || "+234 800 000 0000",
      pickupLocation: pickupAddress.trim() || tenant.marketLocation,
      dropoffLocation: selectedZone?.to ?? "Lagos",
      itemSummary: itemSummary.trim() || "Booked Pickup Package",
      itemValueNgn: Number(podAmount) || 0,
      deliveryFeeNgn: fee,
      porterFeeNgn: 0,
      platformFeeNgn: 100,
      isOverflowJob: false,
      handoffPin: String(Math.floor(1000 + Math.random() * 9000)),
      gateReleasePin: String(Math.floor(1000 + Math.random() * 9000)),
      expiryTimeLabel: "Today, 5:30 PM",
      expiryMinutesLeft: 90,
      packingPhotoUrl: MOCK_PACKING_PHOTOS.phoneAccessories,
      status: "pending_pickup",
      distanceToDropoffMeters: 400,
      assignedRider: {
        name: `Rider (${tenant.name})`,
        phone: "+234 802 334 9001",
        maskedProxyPhone: "+234 700 882 4190",
        isOverflowPartner: false,
      },
      paidRemotely: false,
      paymentSettled: false,
      createdAt: "Just now",
      custodyTimeline: [
        {
          id: `bk-${Date.now()}`,
          stage: "Pickup Booked",
          actorName: tenant.name,
          actorRole: "merchant",
          timestamp: "Just now",
          gpsLabel: pickupAddress || tenant.marketLocation,
          note: `Booked via ${tenant.name}. Instant Pay on Delivery.`,
          completed: true,
        },
      ],
    });
    router.push(`/track/${code}`);
  };

  return (
    <div className="space-y-5">
      {/* Live Riders Indicator */}
      <div className="flex items-center justify-between rounded-2xl bg-[#F1F5F9] dark:bg-white/5 px-3.5 py-2.5 border border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span className="text-xs font-bold text-[#0F172A] dark:text-white">
            {tenant.onlineRiders ?? 12} Riders Available
          </span>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Pay on Delivery Ready
        </span>
      </div>

      {/* Main Actions: Book a Pickup vs Track a Package */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setBookingOpen((v) => !v)}
          className="rounded-2xl p-4 text-left text-white shadow-md transition hover:brightness-110 flex flex-col justify-between min-h-[112px]"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <div className="h-9 w-9 rounded-xl bg-white/15 flex items-center justify-center">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold leading-tight">
              Book a Pickup
            </div>
            <div className="text-[11px] text-white/80 mt-0.5">
              Fast rider dispatch
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="rounded-2xl p-4 text-left border border-slate-200 dark:border-white/10 bg-[#F1F5F9] dark:bg-white/5 hover:bg-slate-200/70 dark:hover:bg-white/10 transition flex flex-col justify-between min-h-[112px]"
        >
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center text-white"
            style={{ backgroundColor: "var(--brand-accent)" }}
          >
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-[#0F172A] dark:text-white leading-tight">
              Scan &amp; Track
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
              Check package or pay
            </div>
          </div>
        </button>
      </div>

      {/* Quick Booking Form */}
      {bookingOpen && (
        <form
          onSubmit={handleBookPickup}
          className="rounded-2xl border border-slate-200 dark:border-white/15 bg-[#F1F5F9] dark:bg-white/5 p-4 space-y-3"
        >
          <div className="text-xs font-extrabold">
            Book {tenant.name} Pickup
          </div>
          <input
            type="text"
            value={pickupAddress}
            onChange={(e) => setPickupAddress(e.target.value)}
            placeholder="Pickup shop / address"
            className="w-full rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
              placeholder="Receiver name"
              className="rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={receiverPhone}
              onChange={(e) => setReceiverPhone(e.target.value)}
              placeholder="Receiver phone"
              className="rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={itemSummary}
              onChange={(e) => setItemSummary(e.target.value)}
              placeholder="What are you sending?"
              className="rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
            />
            <input
              type="number"
              value={podAmount}
              onChange={(e) => setPodAmount(e.target.value)}
              placeholder="Item price (₦)"
              className="rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-bold"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full py-3 text-xs font-extrabold text-white shadow transition hover:brightness-110 flex items-center justify-center gap-1.5"
            style={{ backgroundColor: "var(--brand-accent)" }}
          >
            <CheckCircle2 className="h-4 w-4" />
            Confirm Pickup (
            {selectedZone ? formatNgn(getZonePrice(selectedZone)) : "₦3,000"})
          </button>
        </form>
      )}

      {/* Zone Prices */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Delivery Prices by Zone
          </h2>
          <button
            type="button"
            onClick={() => setUrgentDelivery((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold border transition ${
              urgentDelivery
                ? "bg-[#FF5A1F] text-[#0F172A] border-[#FF5A1F]"
                : "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/15"
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            {urgentDelivery ? "Express ON" : "Express"}
          </button>
        </div>

        <div className="space-y-2">
          {zones.map((zone) => {
            const fee = getZonePrice(zone);
            const active = selectedZone?.id === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => {
                  setSelectedZone(zone);
                  setBookingOpen(true);
                }}
                className={`w-full rounded-2xl p-3.5 border text-left transition flex items-center justify-between ${
                  active
                    ? "border-[#FF5A1F] bg-[#F1F5F9] dark:bg-white/10"
                    : "border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:bg-slate-50 dark:hover:bg-white/10"
                }`}
              >
                <div>
                  <div className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                    {zone.from} → {zone.to}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <Clock className="h-3 w-3" /> ~{zone.etaMinutes} mins
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-extrabold text-[#0F172A] dark:text-[#FF5A1F]">
                    {formatNgn(fee)}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Tap to book
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="pt-2 text-center">
        <Link
          href="/track/CMV-TF-8492"
          className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#FF5A1F]"
        >
          Already have a package code? Track it here →
        </Link>
      </div>

      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
      />
    </div>
  );
}
