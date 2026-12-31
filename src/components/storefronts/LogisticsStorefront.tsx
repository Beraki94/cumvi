"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, QrCode, Truck } from "lucide-react";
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
    <div className="space-y-6">
      {/* Availability Strip */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-2 font-semibold text-[#0F172A] dark:text-white">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          {tenant.onlineRiders ?? 12} riders nearby
        </span>
        <span>Same-day Lagos delivery</span>
      </div>

      {/* Primary Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setBookingOpen((v) => !v)}
          className="rounded-2xl p-4 text-left text-white shadow-sm transition hover:brightness-110 flex flex-col justify-between min-h-[104px]"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <Truck className="h-5 w-5 opacity-90" />
          <div>
            <div className="text-[15px] font-bold">Book a Pickup</div>
            <div className="text-xs text-white/75 mt-0.5">Send a package</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="rounded-2xl p-4 text-left bg-[#F8FAFC] dark:bg-[#161F33] hover:bg-slate-100 dark:hover:bg-white/10 transition flex flex-col justify-between min-h-[104px]"
        >
          <QrCode
            className="h-5 w-5"
            style={{ color: "var(--brand-accent)" }}
          />
          <div>
            <div className="text-[15px] font-bold">Scan &amp; Track</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Track or pay
            </div>
          </div>
        </button>
      </div>

      {bookingOpen && (
        <form
          onSubmit={handleBookPickup}
          className="rounded-2xl bg-[#F8FAFC] dark:bg-[#161F33] p-4 space-y-3"
        >
          <div className="text-sm font-bold">Pickup details</div>
          <input
            type="text"
            value={pickupAddress}
            onChange={(e) => setPickupAddress(e.target.value)}
            placeholder="Pickup shop or address"
            className="w-full rounded-xl bg-white dark:bg-black/25 px-3.5 py-2.5 text-[13px] focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
              placeholder="Receiver name"
              className="rounded-xl bg-white dark:bg-black/25 px-3.5 py-2.5 text-[13px] focus:outline-none"
            />
            <input
              type="text"
              value={receiverPhone}
              onChange={(e) => setReceiverPhone(e.target.value)}
              placeholder="Receiver phone"
              className="rounded-xl bg-white dark:bg-black/25 px-3.5 py-2.5 text-[13px] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={itemSummary}
              onChange={(e) => setItemSummary(e.target.value)}
              placeholder="What's inside?"
              className="rounded-xl bg-white dark:bg-black/25 px-3.5 py-2.5 text-[13px] focus:outline-none"
            />
            <input
              type="number"
              value={podAmount}
              onChange={(e) => setPodAmount(e.target.value)}
              placeholder="Item price (₦)"
              className="rounded-xl bg-white dark:bg-black/25 px-3.5 py-2.5 text-[13px] font-bold focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-110 flex items-center justify-center gap-1.5"
            style={{ backgroundColor: "var(--brand-accent)" }}
          >
            <CheckCircle2 className="h-4 w-4" />
            Confirm Pickup (
            {selectedZone ? formatNgn(getZonePrice(selectedZone)) : "₦3,000"})
          </button>
        </form>
      )}

      {/* Clean Zone Rate List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold">Delivery prices</h2>
          <button
            type="button"
            onClick={() => setUrgentDelivery((v) => !v)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              urgentDelivery
                ? "bg-[#FF5A1F] text-[#0F172A]"
                : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300"
            }`}
          >
            {urgentDelivery ? "Express on" : "Standard"}
          </button>
        </div>

        <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#161F33] divide-y divide-slate-200/70 dark:divide-white/8 overflow-hidden">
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
                className={`w-full px-4 py-3.5 text-left transition flex items-center justify-between ${
                  active
                    ? "bg-slate-100 dark:bg-white/10"
                    : "hover:bg-slate-100/60 dark:hover:bg-white/5"
                }`}
              >
                <div>
                  <div className="text-[14px] font-semibold">
                    {zone.from} → {zone.to}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="h-3 w-3" /> ~{zone.etaMinutes} mins
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[14px] font-bold tabular-nums">
                    {formatNgn(fee)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="pt-1 text-center">
        <Link
          href="/track/CMV-TF-8492"
          className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#FF5A1F]"
        >
          Already have a package code? Track here →
        </Link>
      </div>

      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
      />
    </div>
  );
}
