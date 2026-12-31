"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Phone,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { QrScannerModal } from "@/components/QrScannerModal";
import { RoleLoginModal } from "@/components/RoleLoginModal";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";

export default function RiderPorterPage() {
  const { waybills, updateWaybill, appendCustodyEvent } = useCumvi();

  const [selectedCode, setSelectedCode] = useState(
    waybills[0]?.code ?? "WB-408"
  );
  const [jobAccepted, setJobAccepted] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [pickupDone, setPickupDone] = useState(false);
  const [arrivalNotice, setArrivalNotice] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  const activeWaybill = useMemo(
    () => waybills.find((w) => w.code === selectedCode) ?? waybills[0],
    [waybills, selectedCode]
  );

  if (!activeWaybill) return null;

  const handleConfirmPickup = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() !== activeWaybill.handoffPin) {
      setPinError(
        `Wrong PIN. Ask seller for 4-digit PIN (Demo: ${activeWaybill.handoffPin}).`
      );
      return;
    }
    setPinError(null);
    setPickupDone(true);
    appendCustodyEvent(
      activeWaybill.code,
      {
        id: `ev-pk-${Date.now()}`,
        stage: "Picked up · In transit",
        actorName: activeWaybill.isOverflowJob
          ? "Cumvi Verified Partner Rider"
          : activeWaybill.assignedRider?.name ?? "Tunde A.",
        actorRole: activeWaybill.isOverflowJob ? "partner_rider" : "rider",
        timestamp: "Just now",
        gpsLabel: activeWaybill.pickupLocation,
        note: `Bag ${activeWaybill.bagQrCode} scanned & Seller PIN checked.`,
        completed: true,
      },
      "in_transit"
    );
    setPinInput("");
  };

  const handleArrive = () => {
    updateWaybill(activeWaybill.code, {
      distanceToDropoffMeters: 50,
      status: "arrived",
    });
    appendCustodyEvent(
      activeWaybill.code,
      {
        id: `ev-arr-${Date.now()}`,
        stage: "Arrived at drop-off",
        actorName: "Arrival Alert",
        actorRole: "system",
        timestamp: "Just now",
        gpsLabel: activeWaybill.dropoffLocation,
        note: `WhatsApp/SMS alert sent to ${activeWaybill.buyerPhone}.`,
        completed: true,
      },
      "arrived"
    );
    setArrivalNotice(
      `Alert sent to ${activeWaybill.buyerName} (${activeWaybill.buyerPhone}): "Your parcel #${activeWaybill.code.replace(
        "WB-",
        ""
      )} has arrived!"`
    );
  };

  return (
    <div className="min-h-dvh bg-[#EEF0F6] dark:bg-[#0A0D1A] text-[#12162A] dark:text-white flex justify-center">
      <div className="w-full max-w-md min-h-dvh bg-white dark:bg-[#12162A] flex flex-col pb-12 border-x border-[#D5D9E8] dark:border-[#2C3354] shadow-xl">
        {/* Midnight Header (Matches Brand Book Page 4 — Rider Job) */}
        <header className="bg-[#12162A] text-white px-4 pt-4 pb-12">
          <div className="flex items-center justify-between mb-4">
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-white/10 hover:bg-white/20 px-3 text-xs font-bold"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
              Home
            </Link>
            <div className="flex items-center gap-2">
              <ThemeToggleButton lightOnDark />
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="h-10 rounded-[12px] bg-white/10 px-3 text-xs font-bold"
              >
                Account
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold">
              {jobAccepted ? "Active job" : "New job"}
            </h1>
            <span className="rounded-full bg-[#F5B82E] px-3 py-1 text-xs font-bold text-[#12162A]">
              {activeWaybill.expiryTimeLabel}
            </span>
          </div>

          <div className="mt-2 text-xs text-[#9AA2C0]">You earn (sample)</div>
          <div className="text-[38px] leading-[1.1] font-display font-extrabold tabular-nums mt-0.5">
            {formatNgn(activeWaybill.deliveryFeeNgn)}
          </div>

          {/* Job Switcher */}
          <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar">
            {waybills.map((w) => (
              <button
                key={w.code}
                type="button"
                onClick={() => {
                  setSelectedCode(w.code);
                  setArrivalNotice(null);
                  setPinError(null);
                  setPickupDone(false);
                }}
                className={`shrink-0 rounded-[10px] px-3 py-1.5 text-xs font-mono font-bold transition ${
                  w.code === activeWaybill.code
                    ? "bg-[#F26522] text-[#12162A]"
                    : "bg-white/10 text-[#D5D9E8]"
                }`}
              >
                #{w.code.replace("WB-", "")}
              </button>
            ))}
          </div>
        </header>

        {/* Overlapping White/Dark Route Card */}
        <main className="px-4 -mt-7 space-y-4">
          <div className="rounded-[16px] bg-white dark:bg-[#2C3354] border border-[#D5D9E8] dark:border-[#434B6E] p-4 shadow-md space-y-4">
            {/* Route Timeline Box */}
            <div className="rounded-[12px] bg-[#EEF0F6]/70 dark:bg-[#12162A]/60 p-3.5 space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center mt-1">
                  <span className="h-3 w-3 rounded-full bg-[#12162A] dark:bg-white" />
                  <span className="w-0.5 h-7 bg-[#D5D9E8] dark:bg-[#434B6E] my-1" />
                  <span className="h-3 w-3 rounded-full bg-[#F26522]" />
                </div>
                <div className="space-y-3 flex-1 min-w-0">
                  <div>
                    <div className="text-sm font-bold truncate">
                      Pick up: {activeWaybill.pickupLocation}
                    </div>
                    <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                      {activeWaybill.sellerName}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-bold truncate">
                      Drop off: {activeWaybill.dropoffLocation}
                    </div>
                    <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                      Buyer release PIN needed
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Key-Value Rows */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5C6588] dark:text-[#9AA2C0]">
                  Distance
                </span>
                <span className="font-bold">24 km</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6588] dark:text-[#9AA2C0]">
                  Package
                </span>
                <span className="font-bold">1 sealed bag</span>
              </div>
            </div>

            {activeWaybill.isOverflowJob && (
              <div className="rounded-[12px] bg-[#E7F6F5] dark:bg-[#12805C]/20 p-3 text-xs text-[#053334] dark:text-[#C9E9DC] flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#12805C] shrink-0" strokeWidth={2} />
                <span>
                  Shown to buyer as:{" "}
                  <strong>Cumvi Verified Partner Rider</strong>
                </span>
              </div>
            )}

            {!jobAccepted ? (
              <div className="space-y-2 pt-2">
                {/* ONE Orange Primary Action with Midnight Text */}
                <button
                  type="button"
                  onClick={() => setJobAccepted(true)}
                  className="w-full min-h-[48px] rounded-[12px] bg-[#F26522] hover:brightness-105 text-sm font-bold text-[#12162A] transition"
                >
                  Accept job
                </button>
                <Link
                  href="/"
                  className="w-full min-h-[44px] flex items-center justify-center text-sm font-semibold text-[#5C6588] dark:text-[#D5D9E8]"
                >
                  Decline
                </Link>
              </div>
            ) : (
              <div className="space-y-3 pt-2 border-t border-[#EEF0F6] dark:border-[#434B6E]">
                {/* Step 1: Scan Bag & Seller PIN */}
                <form onSubmit={handleConfirmPickup} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">
                      Step 1: Scan bag &amp; enter Seller PIN
                    </span>
                    <button
                      type="button"
                      onClick={() => setScannerOpen(true)}
                      className="inline-flex items-center gap-1 rounded-[10px] bg-[#EEF0F6] dark:bg-[#12162A] px-2.5 py-1 text-xs font-bold"
                    >
                      <QrCode className="h-3.5 w-3.5 text-[#F26522]" strokeWidth={2} />
                      Scan QR
                    </button>
                  </div>
                  <p className="text-[11px] text-[#5C6588] dark:text-[#9AA2C0]">
                    Demo Seller PIN:{" "}
                    <strong className="font-mono text-[#12162A] dark:text-white">
                      {activeWaybill.handoffPin}
                    </strong>
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={4}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="• • • •"
                      className="flex-1 min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#12162A] border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-center text-base font-mono font-bold tracking-[0.35em]"
                    />
                    <button
                      type="submit"
                      className="min-h-[48px] rounded-[12px] bg-[#12162A] dark:bg-white text-white dark:text-[#12162A] px-4 text-xs font-bold"
                    >
                      Confirm
                    </button>
                  </div>
                  {pinError && (
                    <p className="text-xs text-[#C8232C] font-semibold">
                      {pinError}
                    </p>
                  )}
                  {pickupDone && (
                    <p className="text-xs text-[#12805C] dark:text-[#6CC4C3] font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
                      Pickup confirmed!
                    </p>
                  )}
                </form>

                {/* Step 2: ONE Orange Action */}
                <button
                  type="button"
                  onClick={handleArrive}
                  className="w-full min-h-[48px] rounded-[12px] bg-[#F26522] hover:brightness-105 text-sm font-bold text-[#12162A] flex items-center justify-center gap-2 transition"
                >
                  <MapPin className="h-4 w-4" strokeWidth={2} />
                  I Have Arrived
                </button>

                <a
                  href={`tel:${activeWaybill.buyerPhone.replace(/\s+/g, "")}`}
                  className="w-full min-h-[48px] rounded-[12px] border border-[#12162A] dark:border-[#D5D9E8] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Phone className="h-4 w-4 text-[#12805C]" strokeWidth={2} />
                  Call Buyer ({activeWaybill.buyerName})
                </a>

                {arrivalNotice && (
                  <div className="rounded-[12px] bg-[#E7F6F5] dark:bg-[#12805C]/20 p-3 text-xs text-[#053334] dark:text-[#C9E9DC] space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <MessageSquare className="h-3.5 w-3.5" strokeWidth={2} />
                      Buyer Alert Sent
                    </div>
                    <p>{arrivalNotice}</p>
                  </div>
                )}

                <Link
                  href={`/track/${activeWaybill.code}`}
                  className="block text-center text-xs font-bold text-[#F26522] pt-1"
                >
                  Open Buyer Payment QR →
                </Link>
              </div>
            )}
          </div>
        </main>

        <QrScannerModal
          open={scannerOpen}
          mode="package"
          onClose={() => setScannerOpen(false)}
          onDetected={() => setPinInput(activeWaybill.handoffPin)}
        />
        <RoleLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    </div>
  );
}
