"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bike,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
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
    <div className="space-y-4">
      <div className="rounded-2xl p-4 border bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-400/25">
        <div className="flex items-center gap-2 mb-2.5">
          <ShieldCheck className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
          <span className="text-xs font-extrabold text-[#0F172A] dark:text-white">
            Verified Solo Driver
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <div className="rounded-xl bg-white/80 dark:bg-white/10 p-2 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span className="font-semibold text-[#0F172A] dark:text-white">
              NIN Checked
            </span>
          </div>
          <div className="rounded-xl bg-white/80 dark:bg-white/10 p-2 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span className="font-semibold text-[#0F172A] dark:text-white">
              License
            </span>
          </div>
          <div className="rounded-xl bg-white/80 dark:bg-white/10 p-2 flex items-center gap-1.5">
            <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span className="font-semibold text-[#0F172A] dark:text-white">
              2 Guarantors
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 space-y-2">
        <div className="flex items-center justify-between text-xs font-extrabold text-[#0F172A] dark:text-white">
          <span>Verified Trips Completed</span>
          <span className="text-[#FF5A1F]">
            {verification.completedDeliveries} /{" "}
            {verification.capThresholdDeliveries}
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#FF5A1F]"
            style={{
              width: `${Math.min(
                100,
                (verification.completedDeliveries /
                  verification.capThresholdDeliveries) *
                  100
              )}%`,
            }}
          />
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-300">
          For buyer safety, new solo drivers carry goods up to{" "}
          <strong>{formatNgn(verification.capNgn)}</strong> for their first 25
          deliveries.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A] dark:text-white">
          <Bike className="h-4 w-4 text-[#FF5A1F]" />
          Book {tenant.name}
        </div>
        <input
          type="text"
          value={dropoff}
          onChange={(e) => setDropoff(e.target.value)}
          placeholder="Delivery area"
          className="w-full rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
        />
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Package Value (₦)
          </label>
          <input
            type="number"
            value={itemValue}
            onChange={(e) => setItemValue(e.target.value)}
            className="w-full rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-bold text-[#0F172A] dark:text-white"
          />
        </div>

        {exceedsCap && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-400/30 p-2.5 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Maximum package value for this driver is{" "}
              {formatNgn(verification.capNgn)} until 25 deliveries are
              completed.
            </span>
          </div>
        )}

        <button
          type="button"
          disabled={exceedsCap}
          onClick={handleBookDriver}
          className="w-full rounded-full py-3 text-xs font-extrabold text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ backgroundColor: "var(--brand-accent)" }}
        >
          {exceedsCap
            ? `Limit: ${formatNgn(verification.capNgn)} max`
            : `Book ${tenant.name} (₦2,500 Delivery)`}
        </button>
      </div>
    </div>
  );
}
