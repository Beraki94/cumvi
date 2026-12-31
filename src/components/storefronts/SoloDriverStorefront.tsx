"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";
import { MOCK_PACKING_PHOTOS } from "@/lib/mock-photos";
import type { Tenant } from "@/lib/types";

export function SoloDriverStorefront({ tenant }: { tenant: Tenant }) {
  const router = useRouter();
  const { addWaybill } = useCumvi();

  const verification = tenant.soloVerification ?? {
    ninVerified: true,
    licenseVerified: true,
    guarantorsVerifiedCount: 2,
    completedDeliveries: 18,
    capNgn: 20000,
    capThresholdDeliveries: 25,
  };

  const [itemValue, setItemValue] = useState("15000");
  const [dropoff, setDropoff] = useState("Festac Town, Lagos");

  const numericValue = Number(itemValue) || 0;
  const underProbationCap =
    verification.completedDeliveries < verification.capThresholdDeliveries;
  const exceedsCap = underProbationCap && numericValue > verification.capNgn;

  const handleBookDriver = () => {
    const code = `CMV-DR-${Math.floor(1000 + Math.random() * 9000)}`;
    addWaybill({
      code,
      bagQrCode: `BAG-${code.slice(-4)}`,
      tenantSlug: tenant.slug,
      sellerName: "Direct Sender",
      sellerPhone: "+234 803 712 4401",
      sellerAccountLabel: "Zenith Bank •• 4910",
      buyerName: "Receiver",
      buyerPhone: "+234 814 990 1123",
      pickupLocation: tenant.marketLocation,
      dropoffLocation: dropoff,
      itemSummary: `Delivery with ${tenant.name}`,
      itemValueNgn: numericValue,
      deliveryFeeNgn: 2500,
      porterFeeNgn: 0,
      platformFeeNgn: 100,
      isOverflowJob: false,
      handoffPin: "4421",
      gateReleasePin: "9081",
      expiryTimeLabel: "5:30 PM Today",
      expiryMinutesLeft: 90,
      packingPhotoUrl: MOCK_PACKING_PHOTOS.phoneAccessories,
      status: "pending_pickup",
      distanceToDropoffMeters: 180,
      assignedRider: {
        name: tenant.name,
        phone: "+234 802 334 9001",
        maskedProxyPhone: "+234 700 882 4190",
        isOverflowPartner: false,
      },
      paidRemotely: false,
      paymentSettled: false,
      createdAt: "Just now",
      custodyTimeline: [
        {
          id: `dr-${Date.now()}`,
          stage: "Driver Booked",
          actorName: tenant.name,
          actorRole: "rider",
          timestamp: "Just now",
          gpsLabel: tenant.marketLocation,
          note: "Verified solo driver assigned.",
          completed: true,
        },
      ],
    });
    router.push(`/track/${code}`);
  };

  return (
    <div className="space-y-5">
      {/* Verification Summary */}
      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#161F33] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Verified Solo Rider
          </span>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {verification.completedDeliveries}/
            {verification.capThresholdDeliveries} trips
          </span>
        </div>

        <div className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> NIN
          </span>
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> License
          </span>
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> 2
            Guarantors
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Carries goods up to <strong>{formatNgn(verification.capNgn)}</strong>{" "}
          until 25 completed trips.
        </p>
      </div>

      {/* Booking Form */}
      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#161F33] p-4 space-y-3">
        <div className="text-sm font-bold">Book {tenant.name}</div>
        <input
          type="text"
          value={dropoff}
          onChange={(e) => setDropoff(e.target.value)}
          placeholder="Delivery area"
          className="w-full rounded-xl bg-white dark:bg-black/25 px-3.5 py-2.5 text-[13px] focus:outline-none"
        />
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Package value (₦)
          </label>
          <input
            type="number"
            value={itemValue}
            onChange={(e) => setItemValue(e.target.value)}
            className="w-full rounded-xl bg-white dark:bg-black/25 px-3.5 py-2.5 text-[13px] font-bold focus:outline-none"
          />
        </div>

        {exceedsCap && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-500/15 p-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Maximum package value for this driver is{" "}
              {formatNgn(verification.capNgn)}.
            </span>
          </div>
        )}

        <button
          type="button"
          disabled={exceedsCap}
          onClick={handleBookDriver}
          className="w-full rounded-full py-3.5 text-sm font-bold text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ backgroundColor: "var(--brand-accent)" }}
        >
          {exceedsCap
            ? `Limit: ${formatNgn(verification.capNgn)} max`
            : `Book ${tenant.name} · ₦2,500`}
        </button>
      </div>
    </div>
  );
}
