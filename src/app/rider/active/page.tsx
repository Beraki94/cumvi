"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bike,
  Bus,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  QrCode,
  Radio,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { QrScannerModal } from "@/components/QrScannerModal";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";

export default function RiderActivePage() {
  const { waybills, updateWaybill, appendCustodyEvent } = useCumvi();

  const [selectedCode, setSelectedCode] = useState(
    waybills[0]?.code ?? "CMV-TF-8492"
  );
  const [roleView, setRoleView] = useState<
    "rider" | "porter_gate" | "overflow_partner"
  >("rider");
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [busDriverPhone, setBusDriverPhone] = useState("+234 803 998 1204");
  const [busPlate, setBusPlate] = useState("ABJ-419-XJ");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [arrivalNotice, setArrivalNotice] = useState<string | null>(null);

  const activeWaybill = useMemo(
    () => waybills.find((w) => w.code === selectedCode) ?? waybills[0],
    [waybills, selectedCode]
  );

  if (!activeWaybill) return null;

  const insideGeofence = activeWaybill.distanceToDropoffMeters <= 100;

  const handlePorterGateHandoff = () => {
    updateWaybill(activeWaybill.code, {
      status: "in_transit",
      assignedPorter: {
        badgeCode: activeWaybill.assignedPorter?.badgeCode ?? "PORTER-TF-04",
        name: activeWaybill.assignedPorter?.name ?? "Alhaji Musa",
        parkOrGate: "Interstate Bus Park / Gate Bike",
        busDriverPhone,
        busPlate,
        porterPaid: true,
      },
    });
    appendCustodyEvent(
      activeWaybill.code,
      {
        id: `ev-gate-${Date.now()}`,
        stage: "2b. Gate Bike / Interstate Park Custody Transfer",
        actorName: activeWaybill.assignedPorter?.name ?? "Market Porter",
        actorRole: "market_porter",
        timestamp: "Just now",
        gpsLabel: `Park Gate • Bus ${busPlate}`,
        note: `Bus driver ${busDriverPhone} logged. Instant porter payout ${formatNgn(
          activeWaybill.porterFeeNgn || 1000
        )} settled.`,
        completed: true,
      },
      "in_transit"
    );
  };

  const handleDoubleQrPickup = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() !== activeWaybill.handoffPin) {
      setPinError(
        `PIN mismatch. Seller Handoff PIN for ${activeWaybill.code} is ${activeWaybill.handoffPin}.`
      );
      return;
    }
    setPinError(null);
    appendCustodyEvent(
      activeWaybill.code,
      {
        id: `ev-pickup-${Date.now()}`,
        stage: "3. Double-QR Rider Pickup + 4-Digit Handoff PIN Verified",
        actorName:
          roleView === "overflow_partner"
            ? "Cumvi Verified Partner Rider"
            : activeWaybill.assignedRider?.name ?? "Eric Logistics Rider",
        actorRole:
          roleView === "overflow_partner" ? "partner_rider" : "rider",
        timestamp: "Just now",
        gpsLabel: "6.4628° N, 3.2414° E",
        note: `Package QR (${activeWaybill.bagQrCode}) + Seller PIN ${pinInput} verified.`,
        completed: true,
      },
      "in_transit"
    );
    setPinInput("");
  };

  const handleDistanceChange = (meters: number) => {
    updateWaybill(activeWaybill.code, {
      distanceToDropoffMeters: meters,
    });
  };

  const handleArriveTrigger = () => {
    const dist = Math.min(activeWaybill.distanceToDropoffMeters, 82);
    updateWaybill(activeWaybill.code, {
      distanceToDropoffMeters: dist,
      status: "arrived_geofence",
    });
    appendCustodyEvent(
      activeWaybill.code,
      {
        id: `ev-arrive-${Date.now()}`,
        stage: `4. 100m Geofence Arrival Triggered (${dist}m)`,
        actorName: "Cumvi PostGIS Geofence + Termii",
        actorRole: "system",
        timestamp: "Just now",
        gpsLabel: `${activeWaybill.dropoffLocation} (${dist}m)`,
        note: `Automated WhatsApp/SMS arrival alert sent to ${activeWaybill.buyerPhone}.`,
        completed: true,
      },
      "arrived_geofence"
    );
    setArrivalNotice(
      `Termii WhatsApp & SMS dispatched to ${activeWaybill.buyerName} (${activeWaybill.buyerPhone}): "Your Cumvi package ${activeWaybill.code} is ${dist}m away! Scan QR or tap link to settle POD."`
    );
  };

  return (
    <div className="min-h-[calc(100dvh-3rem)] bg-[#F1F5F9] dark:bg-[#070B14] text-[#0F172A] dark:text-white flex justify-center">
      <div className="w-full max-w-md min-h-[calc(100dvh-3rem)] bg-white dark:bg-[#0F172A] flex flex-col pb-12 border-x border-slate-200 dark:border-white/5 shadow-xl">
        {/* Top Bar */}
        <header className="px-4 pt-4 pb-3 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B1222]">
          <div className="flex items-center justify-between mb-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-white/10 hover:bg-slate-100 dark:hover:bg-white/15 border border-slate-200 dark:border-transparent px-3 py-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              Drawer
            </Link>
            <Link
              href={`/track/${activeWaybill.code}`}
              className="rounded-full bg-[#FF5A1F] text-[#0F172A] px-3 py-1.5 text-xs font-extrabold"
            >
              Buyer View →
            </Link>
          </div>

          <h1 className="text-lg font-extrabold">
            Active Custody &amp; 100m Geofence
          </h1>

          {/* Waybill selector */}
          <div className="mt-2.5 flex gap-2 overflow-x-auto no-scrollbar">
            {waybills.map((w) => (
              <button
                key={w.code}
                type="button"
                onClick={() => {
                  setSelectedCode(w.code);
                  setArrivalNotice(null);
                  setPinError(null);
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

          {/* Role Mode Switcher */}
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "rider", label: "Dispatch Rider", icon: Bike },
                { id: "porter_gate", label: "Porter / Park", icon: UserCheck },
                {
                  id: "overflow_partner",
                  label: "Overflow Mask",
                  icon: Radio,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = roleView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRoleView(tab.id)}
                  className={`rounded-xl py-2 px-2 text-[11px] font-bold flex items-center justify-center gap-1 border transition ${
                    active
                      ? "bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A] border-[#0F172A] dark:border-white"
                      : "bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        <main className="p-4 space-y-4">
          {/* Active Waybill Summary Card */}
          <div className="rounded-2xl bg-[#F1F5F9] dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-[#FF5A1F]">
                {activeWaybill.code} • {activeWaybill.bagQrCode}
              </span>
              <span className="rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-transparent px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                {activeWaybill.status.replace("_", " ")}
              </span>
            </div>
            <div className="text-sm font-extrabold">
              {activeWaybill.pickupLocation} → {activeWaybill.dropoffLocation}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {activeWaybill.itemSummary} ({formatNgn(activeWaybill.itemValueNgn)})
            </div>

            {roleView === "overflow_partner" && (
              <div className="rounded-xl bg-sky-500/15 border border-sky-400/30 px-3 py-2 text-[11px] text-sky-200 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-sky-300 shrink-0" />
                <span>
                  Identity Masked: Buyer sees{" "}
                  <strong>&ldquo;Cumvi Verified Partner Rider&rdquo;</strong>{" "}
                  with Termii masked proxy calls.
                </span>
              </div>
            )}
          </div>

          {/* Porter Gate / Interstate Park Custody Flow */}
          {roleView === "porter_gate" && (
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-white border border-slate-200 dark:border-white/10 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold">
                <Bus className="h-4 w-4 text-[#FF5A1F]" />
                Gate Bike / Interstate Bus Park Handoff
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Scan the package at the market gate bike bay or interstate bus
                park to transfer custody and trigger instant porter payout.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={busDriverPhone}
                  onChange={(e) => setBusDriverPhone(e.target.value)}
                  placeholder="Bus driver phone"
                  className="rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-white"
                />
                <input
                  type="text"
                  value={busPlate}
                  onChange={(e) => setBusPlate(e.target.value)}
                  placeholder="Bus plate number"
                  className="rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-mono font-bold text-[#0F172A] dark:text-white"
                />
              </div>
              <button
                type="button"
                onClick={handlePorterGateHandoff}
                className="w-full rounded-full bg-[#FF5A1F] py-3 text-xs font-extrabold text-[#0F172A] hover:brightness-110 transition"
              >
                Scan at Park Gate &amp; Settle Porter Payout (
                {formatNgn(activeWaybill.porterFeeNgn || 1000)})
              </button>
            </div>
          )}

          {/* Double-QR Pickup + Seller 4-Digit Handoff PIN */}
          <form
            onSubmit={handleDoubleQrPickup}
            className="rounded-2xl bg-[#F1F5F9] dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold">
                Double-QR Pickup Verification
              </span>
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-transparent px-2.5 py-1 text-[11px] font-bold"
              >
                <QrCode className="h-3.5 w-3.5 text-[#FF5A1F]" />
                Scan Bag QR
              </button>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              Seller enters 4-digit Handoff PIN (Demo PIN:{" "}
              <strong className="text-[#0F172A] dark:text-white font-mono">
                {activeWaybill.handoffPin}
              </strong>
              ) to log GPS pickup custody.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="4-digit PIN"
                className="flex-1 rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2.5 text-sm font-mono font-bold tracking-widest text-[#0F172A] dark:text-white focus:outline-none focus:border-[#FF5A1F]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A] px-4 py-2.5 text-xs font-extrabold hover:opacity-90 transition"
              >
                Verify Pickup
              </button>
            </div>
            {pinError && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">
                {pinError}
              </p>
            )}
          </form>

          {/* 100m Geofence Simulator & "I Have Arrived" Trigger */}
          <div className="rounded-2xl bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-white border border-slate-200 dark:border-white/10 p-4 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-extrabold">
                <Navigation className="h-4 w-4 text-[#FF5A1F]" />
                100m Drop-Off Geofence Monitor
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                  insideGeofence
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {activeWaybill.distanceToDropoffMeters}m away
              </span>
            </div>

            <div>
              <input
                type="range"
                min={20}
                max={500}
                step={10}
                value={activeWaybill.distanceToDropoffMeters}
                onChange={(e) => handleDistanceChange(Number(e.target.value))}
                className="w-full accent-[#FF5A1F]"
              />
              <div className="flex justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                <span>20m (At Gate)</span>
                <span className="text-[#FF5A1F] font-bold">
                  100m Geofence Threshold
                </span>
                <span>500m (En route)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleArriveTrigger}
              className="w-full rounded-full bg-[#FF5A1F] py-3.5 text-xs font-extrabold text-[#0F172A] shadow-md hover:brightness-110 transition flex items-center justify-center gap-2"
            >
              <MapPin className="h-4 w-4" />
              I Have Arrived (Trigger 100m WhatsApp/SMS Alert)
            </button>

            {arrivalNotice && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-[11px] text-emerald-900 space-y-1.5">
                <div className="font-extrabold flex items-center gap-1.5 text-emerald-800">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Termii Arrival Alert Sent
                </div>
                <p>{arrivalNotice}</p>
              </div>
            )}

            {/* 1-Tap Native GSM Call & Masked Proxy Call */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href={`tel:${activeWaybill.buyerPhone.replace(/\s+/g, "")}`}
                className="rounded-xl bg-[#0F172A] text-white py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-400" />
                1-Tap GSM Call
              </a>
              <a
                href={`tel:${
                  activeWaybill.assignedRider?.maskedProxyPhone.replace(
                    /\s+/g,
                    ""
                  ) ?? "+2347008824190"
                }`}
                className="rounded-xl bg-slate-100 text-[#0F172A] border border-slate-200 py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#FF5A1F]" />
                Masked Proxy
              </a>
            </div>
          </div>

          {/* Live Custody Log */}
          <div className="rounded-2xl bg-[#F1F5F9] dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 p-4 space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Custody Log ({activeWaybill.custodyTimeline.length} events)
            </h2>
            {activeWaybill.custodyTimeline.map((ev) => (
              <div
                key={ev.id}
                className="flex items-start gap-2.5 text-xs border-b border-slate-200 dark:border-white/5 pb-2 last:border-0 last:pb-0"
              >
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 mt-0.5 ${
                    ev.completed ? "text-emerald-500 dark:text-emerald-400" : "text-slate-400 dark:text-slate-500"
                  }`}
                />
                <div>
                  <div className="font-bold text-[#0F172A] dark:text-white">{ev.stage}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {ev.actorName} • {ev.timestamp} • {ev.gpsLabel}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>

        <QrScannerModal
          open={scannerOpen}
          mode="package"
          onClose={() => setScannerOpen(false)}
          onDetected={(val) => {
            setPinInput(activeWaybill.handoffPin);
            setArrivalNotice(`Scanned bag ${val} — Seller PIN prefilled for demo.`);
          }}
        />
      </div>
    </div>
  );
}
