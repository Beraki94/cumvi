"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  KeyRound,
  Loader2,
  MapPin,
  Phone,
  QrCode,
  ShieldCheck,
  Volume2,
} from "lucide-react";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";

function BuyerTrackContent() {
  const params = useParams<{ waybill_code: string }>();
  const codeParam = decodeURIComponent(params.waybill_code);
  const { waybills, updateWaybill, appendCustodyEvent, uiMode } = useCumvi();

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

  const stepIndex =
    waybill.status === "delivered"
      ? 3
      : waybill.status === "in_transit" || waybill.status === "arrived"
      ? 2
      : 1;

  const triggerSpeakerVoice = (message: string) => {
    setSpeakerAlert(message);
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(
          `Payment confirmed. ${formatNgn(waybill.itemValueNgn)} paid to ${
            waybill.sellerName
          }.`
        );
        utter.rate = 1.02;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // ignore
    }
  };

  const handlePaySplit = () => {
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
        stage: "Delivered & Paid",
        actorName: waybill.buyerName,
        actorRole: "buyer",
        timestamp: "Just now",
        gpsLabel: waybill.dropoffLocation,
        note: `Instant payout sent: ${formatNgn(
          waybill.itemValueNgn
        )} to ${waybill.sellerName} and ${formatNgn(
          waybill.deliveryFeeNgn
        )} to dispatch.`,
        completed: true,
      },
      "delivered"
    );

    triggerSpeakerVoice(
      `Counter Speaker Announced: Payment received! ${formatNgn(
        waybill.itemValueNgn
      )} sent to ${waybill.sellerName} & ${formatNgn(
        waybill.deliveryFeeNgn
      )} to dispatch.`
    );
  };

  return (
    <div className="min-h-dvh bg-[#E2E8F0] dark:bg-[#070B14] flex justify-center">
      <div className="w-full max-w-md min-h-dvh bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white shadow-2xl flex flex-col pb-12 border-x border-slate-200 dark:border-white/10">
        {/* Clean Header */}
        <header className="bg-slate-50 dark:bg-[#0B1222] px-4 pt-3 pb-4 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center justify-between mb-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-transparent px-3 py-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  uiMode === "dark"
                    ? "/brand/cumvi-logo-dark.png"
                    : "/brand/cumvi-logo-light.png"
                }
                alt="cumvi"
                className="h-5 w-auto object-contain"
              />
              <ThemeToggleButton />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono font-bold text-[#FF5A1F]">
                Package {waybill.code}
              </div>
              <h1 className="text-base font-extrabold mt-0.5">
                {waybill.sellerName} → {waybill.buyerName}
              </h1>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
              {waybill.dropoffLocation}
            </span>
            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold">
              <Clock className="h-3.5 w-3.5" />
              {waybill.expiryTimeLabel}
            </span>
          </div>
        </header>

        <main className="p-4 space-y-4">
          {/* Simple 3-Step Visual Progress Bar: Packed -> On the Way -> Delivered */}
          <section className="rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4">
            <div className="grid grid-cols-3 gap-2 text-center relative">
              {[
                { num: 1, label: "Packed" },
                { num: 2, label: "On the Way" },
                { num: 3, label: "Delivered" },
              ].map((step) => {
                const done = stepIndex >= step.num;
                return (
                  <div
                    key={step.num}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-extrabold border-2 transition ${
                        done
                          ? "bg-[#FF5A1F] border-[#FF5A1F] text-[#0F172A]"
                          : "bg-white dark:bg-white/10 border-slate-300 dark:border-white/20 text-slate-400"
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : step.num}
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        done
                          ? "text-[#0F172A] dark:text-white"
                          : "text-slate-400"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Out-loud Counter Speaker Announcement */}
          {speakerAlert && (
            <div className="rounded-2xl bg-[#0F172A] text-white p-4 border-2 border-[#FF5A1F] shadow-xl space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#FF5A1F]">
                <Volume2 className="h-4 w-4" />
                Hub Speaker Announcement
              </div>
              <p className="text-xs text-slate-100 leading-relaxed">
                {speakerAlert}
              </p>
            </div>
          )}

          {/* Seller's Open-Bag Packing Photo */}
          <section className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden bg-[#F1F5F9] dark:bg-white/5">
            <div className="px-3.5 py-2.5 flex items-center justify-between bg-white dark:bg-[#0B1222] border-b border-slate-200 dark:border-white/10">
              <span className="text-xs font-extrabold flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Seller&apos;s Open-Bag Photo
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Taken before sealing
              </span>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={waybill.packingPhotoUrl}
              alt="Seller open-bag photo"
              className="w-full h-44 object-cover"
            />
            <div className="p-3 text-xs font-semibold text-[#0F172A] dark:text-white">
              {waybill.itemSummary}
            </div>
          </section>

          {/* Rider Contact Card */}
          {waybill.assignedRider && (
            <div className="rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 p-3.5 flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                  Your Delivery Rider
                </div>
                <div className="text-xs font-extrabold mt-0.5">
                  {waybill.isOverflowJob
                    ? "Cumvi Verified Partner Rider"
                    : waybill.assignedRider.name}
                </div>
                {waybill.assignedPorter?.busPlate && (
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    Bus Plate: {waybill.assignedPorter.busPlate}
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
                Call Rider
              </a>
            </div>
          )}

          {/* Pay-on-Delivery Instant Split Card */}
          <section className="rounded-3xl bg-[#0F172A] text-white p-4 space-y-3.5 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold">
                Instant Pay on Delivery
              </span>
              <span className="text-sm font-extrabold text-[#FF5A1F]">
                {formatNgn(totalPayable)}
              </span>
            </div>

            {/* Clear Payout Breakdown */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">
                  Goods → {waybill.sellerName}
                </span>
                <span className="font-bold">
                  {formatNgn(waybill.itemValueNgn)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Delivery → Dispatch</span>
                <span className="font-bold">
                  {formatNgn(waybill.deliveryFeeNgn)}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-1.5">
                <span className="text-slate-400">Cumvi Service Fee</span>
                <span className="font-bold text-[#FF5A1F]">
                  {formatNgn(waybill.platformFeeNgn)}
                </span>
              </div>
            </div>

            {waybill.paymentSettled ? (
              <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/35 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Paid! Seller &amp; Dispatch Credited Instantly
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

                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={4}
                    value={enteredPin}
                    onChange={(e) => setEnteredPin(e.target.value)}
                    placeholder="Confirm Gate PIN"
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
                    Verify
                  </button>
                </div>
                {pinVerified && (
                  <p className="text-[11px] font-bold text-emerald-300">
                    PIN verified! Package handed over cleanly.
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
                    Scan &amp; Pay Now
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
                    Pay Remotely
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handlePaySplit}
                  className="w-full rounded-full bg-[#FF5A1F] py-3.5 text-xs font-extrabold text-[#0F172A] shadow-lg hover:brightness-110 transition"
                >
                  {payMode === "remote_pin"
                    ? `Pay ${formatNgn(totalPayable)} & Get 4-Digit Gate PIN`
                    : `Scan & Pay ${formatNgn(totalPayable)} Now`}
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
        <div className="min-h-dvh bg-[#0F172A] text-white flex flex-col items-center justify-center gap-3 text-xs font-medium">
          <Loader2 className="h-6 w-6 animate-spin text-[#FF5A1F]" />
          <span>Loading package...</span>
        </div>
      }
    >
      <BuyerTrackContent />
    </Suspense>
  );
}
