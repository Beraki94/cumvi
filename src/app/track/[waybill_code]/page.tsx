"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  MapPin,
  Phone,
  QrCode,
  ShieldCheck,
  Volume2,
} from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";

function BuyerTrackContent() {
  const params = useParams<{ waybill_code: string }>();
  const codeParam = decodeURIComponent(params.waybill_code);
  const { waybills, updateWaybill, appendCustodyEvent } = useCumvi();

  const waybill = useMemo(
    () =>
      waybills.find(
        (w) =>
          w.code.toLowerCase() === codeParam.toLowerCase() ||
          w.bagQrCode.toLowerCase() === codeParam.toLowerCase()
      ) ?? waybills[0],
    [waybills, codeParam]
  );

  const [payMode, setPayMode] = useState<"scan_pod" | "remote_pin">("scan_pod");
  const [speakerAlert, setSpeakerAlert] = useState<string | null>(null);
  const [enteredPin, setEnteredPin] = useState("");
  const [pinVerified, setPinVerified] = useState(false);

  if (!waybill) return null;

  const totalPayable =
    waybill.itemValueNgn + waybill.deliveryFeeNgn + waybill.platformFeeNgn;
  const riderOverflowShare = waybill.isOverflowJob
    ? Math.round(waybill.deliveryFeeNgn * 0.85)
    : waybill.deliveryFeeNgn;
  const partnerOverflowShare = waybill.isOverflowJob
    ? waybill.deliveryFeeNgn - riderOverflowShare
    : 0;

  const trigger4GSpeakerVoice = (message: string) => {
    setSpeakerAlert(message);
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(
          `Cumvi payment confirmed. ${formatNgn(
            waybill.itemValueNgn
          )} settled to ${waybill.sellerName}.`
        );
        utter.rate = 1.02;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Ignore if speech synthesis is unavailable
    }
  };

  const handleSettlePod = () => {
    const isRemote = payMode === "remote_pin";
    updateWaybill(waybill.code, {
      paidRemotely: isRemote,
      paymentSettled: true,
      status: "delivered",
    });
    appendCustodyEvent(
      waybill.code,
      {
        id: `ev-pod-${Date.now()}`,
        stage: isRemote
          ? "5. Remote POD Paid — 4-Digit Gate Release PIN Unlocked"
          : "5. Sealed Bag Scanned & 3-Way POD Split Settled",
        actorName: waybill.buyerName,
        actorRole: "buyer",
        timestamp: "Just now",
        gpsLabel: waybill.dropoffLocation,
        note: `Paystack/Monnify 3-way split settled: ${formatNgn(
          waybill.itemValueNgn
        )} Seller, ${formatNgn(waybill.deliveryFeeNgn)} Logistics, ${formatNgn(
          waybill.platformFeeNgn
        )} Cumvi.`,
        completed: true,
      },
      "delivered"
    );

    trigger4GSpeakerVoice(
      `4G Cloud Speaker (Hub #02): Payment received! ${formatNgn(
        waybill.itemValueNgn
      )} settled to ${waybill.sellerName} (${
        waybill.sellerAccountLabel
      }) & ${formatNgn(waybill.deliveryFeeNgn)} to dispatch.`
    );
  };

  return (
    <div className="min-h-[calc(100dvh-3rem)] bg-[#E2E8F0] dark:bg-[#070B14] flex justify-center">
      <div className="w-full max-w-md min-h-[calc(100dvh-3rem)] bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white shadow-2xl flex flex-col pb-12 border-x border-slate-200 dark:border-white/10">
        {/* Top Navy Header */}
        <header className="bg-[#0F172A] text-white px-4 pt-3 pb-4">
          <div className="flex items-center justify-between mb-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              Drawer
            </Link>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/cumvi-logo-dark.png"
              alt="cumvi"
              className="h-5 w-auto object-contain"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-mono text-[#FF5A1F] font-bold">
                WAYBILL {waybill.code} • {waybill.bagQrCode}
              </div>
              <h1 className="text-base font-extrabold mt-0.5">
                {waybill.sellerName} → {waybill.buyerName}
              </h1>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase ${
                waybill.paymentSettled
                  ? "bg-emerald-500 text-[#0F172A]"
                  : "bg-[#FF5A1F] text-[#0F172A]"
              }`}
            >
              {waybill.status.replace("_", " ")}
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
              {waybill.dropoffLocation}
            </span>
            <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
              <Clock className="h-3.5 w-3.5" />
              {waybill.expiryTimeLabel}
            </span>
          </div>
        </header>

        <main className="p-4 space-y-4">
          {/* 4G Cloud Speaker Animated Alert */}
          {speakerAlert && (
            <div className="rounded-2xl bg-[#0F172A] text-white p-4 border-2 border-[#FF5A1F] shadow-xl space-y-1.5 animate-pulse">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#FF5A1F]">
                <Volume2 className="h-4 w-4" />
                4G CLOUD SPEAKER MQTT VOICE WEBHOOK
              </div>
              <p className="text-xs text-slate-100 leading-relaxed">
                {speakerAlert}
              </p>
            </div>
          )}

          {/* Open-Bag Packing Photo Proof */}
          <section className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden bg-[#F1F5F9] dark:bg-white/5">
            <div className="px-3.5 py-2.5 flex items-center justify-between bg-white dark:bg-[#0B1222] border-b border-slate-200 dark:border-white/10">
              <span className="text-xs font-extrabold flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Open-Bag Packing Photo Proof
              </span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                Pre-Seal R2 WebP
              </span>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={waybill.packingPhotoUrl}
              alt="Open-bag packing proof"
              className="w-full h-44 object-cover"
            />
            <div className="p-3 text-xs font-semibold text-[#0F172A] dark:text-white">
              {waybill.itemSummary}
            </div>
          </section>

          {/* Assigned / Masked Rider Card */}
          {waybill.assignedRider && (
            <div className="rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 p-3.5 flex items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {waybill.isOverflowJob
                    ? "Overflow Partner Dispatch"
                    : "Verified Rider"}
                </div>
                <div className="text-xs font-extrabold text-[#0F172A] dark:text-white mt-0.5">
                  {waybill.isOverflowJob
                    ? waybill.fulfillingCompanyMaskedName ??
                      "Cumvi Verified Partner Rider"
                    : waybill.assignedRider.name}
                </div>
                {waybill.assignedPorter?.busPlate && (
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    Bus Park Plate: {waybill.assignedPorter.busPlate}
                  </div>
                )}
              </div>
              <a
                href={`tel:${waybill.assignedRider.maskedProxyPhone.replace(
                  /\s+/g,
                  ""
                )}`}
                className="rounded-full bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A] px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Phone className="h-3.5 w-3.5 text-[#FF5A1F]" />
                Masked Call
              </a>
            </div>
          )}

          {/* 4-Point Live Chain-of-Custody Timeline */}
          <section className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] p-4 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              4-Point Chain-of-Custody Timeline
            </h2>
            <div className="space-y-3">
              {waybill.custodyTimeline.map((ev) => (
                <div key={ev.id} className="flex items-start gap-2.5">
                  <div
                    className={`mt-0.5 h-5 w-5 rounded-full flex items-center justify-center shrink-0 ${
                      ev.completed
                        ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                        : "bg-slate-100 dark:bg-white/10 text-slate-400"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                      {ev.stage}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {ev.actorName} • {ev.timestamp} • {ev.gpsLabel}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                      {ev.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Pay-on-Delivery (POD) 3-Way Split Checkout & Gate Release PIN */}
          <section className="rounded-3xl bg-[#0F172A] text-white p-4 space-y-3.5 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-[#FF5A1F]" />
                Pay-on-Delivery 3-Way Split Escrow
              </span>
              <span className="text-xs font-extrabold text-[#FF5A1F]">
                {formatNgn(totalPayable)}
              </span>
            </div>

            {/* 3-Way Split Breakdown */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">
                  1. Goods → {waybill.sellerName}
                </span>
                <span className="font-bold">
                  {formatNgn(waybill.itemValueNgn)}
                </span>
              </div>
              {waybill.isOverflowJob ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-slate-300">
                      2a. Fulfilling Rider (85% Overflow)
                    </span>
                    <span className="font-bold text-emerald-300">
                      {formatNgn(riderOverflowShare)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">
                      2b. Origin Partner (15% Overflow)
                    </span>
                    <span className="font-bold">
                      {formatNgn(partnerOverflowShare)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between">
                  <span className="text-slate-300">
                    2. Delivery → Logistics Account
                  </span>
                  <span className="font-bold">
                    {formatNgn(waybill.deliveryFeeNgn)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-white/10 pt-1.5">
                <span className="text-slate-400">
                  3. Cumvi Platform Escrow Fee
                </span>
                <span className="font-bold text-[#FF5A1F]">
                  {formatNgn(waybill.platformFeeNgn)}
                </span>
              </div>
            </div>

            {waybill.paymentSettled ? (
              <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/35 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  3-Way Split Settled • Funds Released!
                </div>
                <div className="rounded-xl bg-[#0F172A] p-3 flex items-center justify-between border border-white/10">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      4-Digit Gate Release PIN
                    </div>
                    <div className="text-2xl font-mono font-extrabold tracking-widest text-[#FF5A1F]">
                      {waybill.gateReleasePin}
                    </div>
                  </div>
                  <KeyRound className="h-7 w-7 text-[#FF5A1F]" />
                </div>

                {/* Rider verification check for Gate Release PIN */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={4}
                    value={enteredPin}
                    onChange={(e) => setEnteredPin(e.target.value)}
                    placeholder="Verify Gate PIN"
                    className="flex-1 rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-xs font-mono text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPinVerified(
                        enteredPin.trim() === waybill.gateReleasePin
                      )
                    }
                    className="rounded-xl bg-emerald-400 text-[#0F172A] px-3 py-2 text-xs font-extrabold"
                  >
                    Release Bag
                  </button>
                </div>
                {pinVerified && (
                  <p className="text-[11px] font-bold text-emerald-300">
                    Gate Release PIN matched! Sealed bag unlocked for handover.
                  </p>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayMode("scan_pod")}
                    className={`rounded-xl py-2 px-2.5 text-[11px] font-bold border transition flex items-center justify-center gap-1 ${
                      payMode === "scan_pod"
                        ? "bg-white text-[#0F172A] border-white"
                        : "bg-white/5 text-slate-300 border-white/10"
                    }`}
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    Physical Bag Scan
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayMode("remote_pin")}
                    className={`rounded-xl py-2 px-2.5 text-[11px] font-bold border transition flex items-center justify-center gap-1 ${
                      payMode === "remote_pin"
                        ? "bg-white text-[#0F172A] border-white"
                        : "bg-white/5 text-slate-300 border-white/10"
                    }`}
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    Remote Gate PIN
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSettlePod}
                  className="w-full rounded-full bg-[#FF5A1F] py-3.5 text-xs font-extrabold text-[#0F172A] shadow-lg hover:brightness-110 transition"
                >
                  {payMode === "remote_pin"
                    ? `Pay ${formatNgn(totalPayable)} & Unlock Gate PIN`
                    : `Scan Sealed Bag & Pay ${formatNgn(totalPayable)} Split`}
                </button>
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default function BuyerTrackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-[#0F172A] text-white flex items-center justify-center text-xs font-semibold">
          Loading waybill tracking...
        </div>
      }
    >
      <BuyerTrackContent />
    </Suspense>
  );
}
