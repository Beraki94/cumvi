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
    waybills[0]?.code ?? "CMV-TF-8492"
  );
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
        `Wrong PIN. Ask the seller for their 4-digit PIN (Demo: ${activeWaybill.handoffPin}).`
      );
      return;
    }
    setPinError(null);
    setPickupDone(true);
    appendCustodyEvent(
      activeWaybill.code,
      {
        id: `ev-pk-${Date.now()}`,
        stage: "On the Way with Rider",
        actorName: activeWaybill.isOverflowJob
          ? "Cumvi Verified Partner Rider"
          : activeWaybill.assignedRider?.name ?? "Dispatch Rider",
        actorRole: activeWaybill.isOverflowJob ? "partner_rider" : "rider",
        timestamp: "Just now",
        gpsLabel: activeWaybill.pickupLocation,
        note: `Bag ${activeWaybill.bagQrCode} scanned and Seller PIN verified.`,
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
        stage: "Rider Arrived at Drop-off",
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
      `WhatsApp & SMS sent to ${activeWaybill.buyerName} (${activeWaybill.buyerPhone}): "Your package ${activeWaybill.code} has arrived! Please scan to pay."`
    );
  };

  return (
    <div className="min-h-dvh bg-[#F1F5F9] dark:bg-[#070B14] text-[#0F172A] dark:text-white flex justify-center">
      <div className="w-full max-w-md min-h-dvh bg-white dark:bg-[#0F172A] flex flex-col pb-12 border-x border-slate-200 dark:border-white/10 shadow-xl">
        {/* Header */}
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
                Rider / Porter ▾
              </button>
            </div>
          </div>
          <h1 className="text-lg font-extrabold">Active Delivery Job</h1>

          {/* Switch Active Job */}
          <div className="mt-2.5 flex gap-2 overflow-x-auto no-scrollbar">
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
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-mono font-bold border transition ${
                  w.code === activeWaybill.code
                    ? "bg-[#FF5A1F] text-[#0F172A] border-[#FF5A1F]"
                    : "bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10"
                }`}
              >
                {w.code}
              </button>
            ))}
          </div>
        </header>

        {/* Single Clean Active Job Card */}
        <main className="p-4 space-y-4">
          <div className="rounded-3xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 space-y-4 shadow-sm">
            {/* Job Details */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#FF5A1F]">
                  {activeWaybill.code} • {activeWaybill.bagQrCode}
                </span>
                <span className="text-xs font-extrabold">
                  Collect {formatNgn(activeWaybill.itemValueNgn + activeWaybill.deliveryFeeNgn + activeWaybill.platformFeeNgn)}
                </span>
              </div>
              <div className="text-sm font-extrabold">
                {activeWaybill.pickupLocation} → {activeWaybill.dropoffLocation}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                {activeWaybill.itemSummary}
              </div>
            </div>

            {/* Partner Job Protection Notice */}
            {activeWaybill.isOverflowJob && (
              <div className="rounded-2xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 p-3 text-xs text-sky-900 dark:text-sky-200 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-sky-600 dark:text-sky-300 shrink-0" />
                <span>
                  Partner Job: Buyer sees you as{" "}
                  <strong>Cumvi Verified Partner Rider</strong>.
                </span>
              </div>
            )}

            {/* Step 1: Scan Package QR + Seller 4-Digit Pickup PIN */}
            <form
              onSubmit={handleConfirmPickup}
              className="rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold">
                  Step 1: Scan Bag &amp; Enter Seller PIN
                </span>
                <button
                  type="button"
                  onClick={() => setScannerOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-white/10 px-2.5 py-1 text-[11px] font-bold"
                >
                  <QrCode className="h-3.5 w-3.5 text-[#FF5A1F]" />
                  Scan QR
                </button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Ask seller for their 4-digit Pickup PIN (Demo PIN:{" "}
                <strong className="font-mono text-[#0F172A] dark:text-white">
                  {activeWaybill.handoffPin}
                </strong>
                )
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="4-digit PIN"
                  className="flex-1 rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 px-3 py-2 text-sm font-mono font-bold tracking-widest"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A] px-4 py-2 text-xs font-extrabold"
                >
                  Confirm
                </button>
              </div>
              {pinError && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">
                  {pinError}
                </p>
              )}
              {pickupDone && (
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Pickup confirmed! You are now on the way.
                </p>
              )}
            </form>

            {/* Step 2: I Have Arrived + 1-Tap Call */}
            <div className="rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 p-3.5 space-y-2.5">
              <div className="text-xs font-extrabold">
                Step 2: At Drop-off Location
              </div>
              <button
                type="button"
                onClick={handleArrive}
                className="w-full rounded-full bg-[#FF5A1F] py-3.5 text-xs font-extrabold text-[#0F172A] shadow hover:brightness-110 transition flex items-center justify-center gap-2"
              >
                <MapPin className="h-4 w-4" />
                I Have Arrived
              </button>

              <a
                href={`tel:${activeWaybill.buyerPhone.replace(/\s+/g, "")}`}
                className="w-full rounded-full bg-slate-100 dark:bg-white/10 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Call Buyer ({activeWaybill.buyerName})
              </a>

              {arrivalNotice && (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 p-3 text-[11px] text-emerald-900 dark:text-emerald-200 space-y-1">
                  <div className="font-extrabold flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5" />
                    Buyer Alert Sent
                  </div>
                  <p>{arrivalNotice}</p>
                </div>
              )}
            </div>

            <Link
              href={`/track/${activeWaybill.code}`}
              className="block text-center text-xs font-bold text-[#FF5A1F] hover:underline pt-1"
            >
              Show Buyer QR Payment Screen →
            </Link>
          </div>
        </main>

        <QrScannerModal
          open={scannerOpen}
          mode="package"
          onClose={() => setScannerOpen(false)}
          onDetected={() => {
            setPinInput(activeWaybill.handoffPin);
          }}
        />
        <RoleLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    </div>
  );
}
