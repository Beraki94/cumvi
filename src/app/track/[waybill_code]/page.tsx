"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  KeyRound,
  Loader2,
  Phone,
  Volume2,
} from "lucide-react";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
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

  const [viewMode, setViewMode] = useState<"check" | "map">("check");
  const [payMode, setPayMode] = useState<"seal" | "remote">("seal");
  const [speakerAlert, setSpeakerAlert] = useState<string | null>(null);
  const [problemReported, setProblemReported] = useState(false);
  const [sharedToast, setSharedToast] = useState(false);
  const [enteredPin, setEnteredPin] = useState("");
  const [pinVerified, setPinVerified] = useState(false);

  if (!waybill) return null;

  const totalPayable = waybill.itemValueNgn + waybill.deliveryFeeNgn;
  const progressSteps =
    waybill.status === "delivered"
      ? 4
      : waybill.status === "arrived"
      ? 3
      : waybill.status === "in_transit"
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
    const isRemote = payMode === "remote";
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
        note: `Paid ${formatNgn(totalPayable)}: ${formatNgn(
          waybill.itemValueNgn
        )} to ${waybill.sellerName} & ${formatNgn(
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

  const riderInitials = (waybill.assignedRider?.name ?? "TA")
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-dvh bg-[#EEF0F6] dark:bg-[#0A0D1A] flex justify-center">
      <div className="w-full max-w-md min-h-dvh bg-white dark:bg-[#12162A] text-[#12162A] dark:text-white shadow-xl flex flex-col pb-10 border-x border-[#D5D9E8] dark:border-[#2C3354]">
        {/* Header */}
        <header className="px-4 pt-3.5 pb-3 border-b border-[#EEF0F6] dark:border-[#2C3354] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="h-10 w-10 rounded-[12px] bg-[#EEF0F6] dark:bg-[#2C3354] flex items-center justify-center"
              aria-label="Back Home"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            </Link>
            <h1 className="text-base font-bold">
              {viewMode === "check" ? "Check your parcel" : "Live tracking"}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354] p-0.5 flex text-xs font-bold">
              <button
                type="button"
                onClick={() => setViewMode("check")}
                className={`rounded-[8px] px-2.5 py-1.5 transition ${
                  viewMode === "check"
                    ? "bg-white dark:bg-[#12162A] shadow-sm"
                    : "text-[#5C6588] dark:text-[#9AA2C0]"
                }`}
              >
                Parcel
              </button>
              <button
                type="button"
                onClick={() => setViewMode("map")}
                className={`rounded-[8px] px-2.5 py-1.5 transition ${
                  viewMode === "map"
                    ? "bg-white dark:bg-[#12162A] shadow-sm"
                    : "text-[#5C6588] dark:text-[#9AA2C0]"
                }`}
              >
                Map
              </button>
            </div>
            <ThemeToggleButton />
          </div>
        </header>

        {viewMode === "check" ? (
          /* PHONE 3: Check your parcel & Pay */
          <main className="p-4 space-y-4">
            {speakerAlert && (
              <div className="rounded-[16px] bg-[#12162A] dark:bg-[#2C3354] text-white p-4 border-2 border-[#F26522] space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-[#F26522]">
                  <Volume2 className="h-4 w-4" strokeWidth={2} />
                  Hub Speaker Announcement
                </div>
                <p className="text-xs text-[#EEF0F6]">{speakerAlert}</p>
              </div>
            )}

            {/* Parcel Photo */}
            <div className="space-y-2">
              <div className="rounded-[16px] overflow-hidden bg-[#D5D9E8] dark:bg-[#2C3354] border border-[#D5D9E8] dark:border-[#2C3354]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={waybill.packingPhotoUrl}
                  alt="Parcel photo"
                  className="w-full h-48 object-cover"
                />
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#12805C] dark:text-[#6CC4C3]">
                <Check className="h-4 w-4" strokeWidth={2.5} />
                <span>Photo taken at packing, {waybill.createdAt}</span>
              </div>
            </div>

            {/* Goods / Delivery / Total Breakdown (Matches Page 4 Phone 3) */}
            <div className="rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5C6588] dark:text-[#9AA2C0]">
                  Goods
                </span>
                <span className="font-semibold tabular-nums">
                  {formatNgn(waybill.itemValueNgn)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6588] dark:text-[#9AA2C0]">
                  Delivery
                </span>
                <span className="font-semibold tabular-nums">
                  {formatNgn(waybill.deliveryFeeNgn)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EEF0F6] dark:border-[#2C3354] pt-2.5 text-base font-bold">
                <span>Total</span>
                <span className="tabular-nums">{formatNgn(totalPayable)}</span>
              </div>
            </div>

            {/* Calm Inspection Notice */}
            <div className="rounded-[16px] bg-[#EEF0F6] dark:bg-[#2C3354]/50 p-3.5 text-xs text-[#434B6E] dark:text-[#D5D9E8] leading-relaxed">
              Open the bag only if our inspection rule allows it. Check the
              seal first.
            </div>

            {waybill.paymentSettled ? (
              <div className="rounded-[16px] bg-[#E7F6F5] dark:bg-[#12805C]/20 border border-[#C9E9DC] dark:border-[#12805C]/40 p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#12805C] dark:text-[#6CC4C3]">
                  <CheckCircle2 className="h-5 w-5" strokeWidth={2} />
                  Paid! Money split directly to Seller &amp; Dispatch
                </div>
                <div className="rounded-[12px] bg-[#12162A] text-white p-3.5 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-[#9AA2C0]">
                      4-digit release PIN
                    </div>
                    <div className="text-2xl font-mono font-extrabold tracking-widest text-[#F26522]">
                      {waybill.gateReleasePin}
                    </div>
                  </div>
                  <KeyRound className="h-7 w-7 text-[#F26522]" strokeWidth={2} />
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={4}
                    value={enteredPin}
                    onChange={(e) => setEnteredPin(e.target.value)}
                    placeholder="Verify PIN"
                    className="flex-1 min-h-[48px] rounded-[10px] bg-white dark:bg-[#12162A] border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPinVerified(
                        enteredPin.trim() === waybill.gateReleasePin
                      )
                    }
                    className="min-h-[48px] rounded-[12px] bg-[#12805C] text-white px-4 text-xs font-bold"
                  >
                    Confirm
                  </button>
                </div>
                {pinVerified && (
                  <p className="text-xs font-bold text-[#12805C] dark:text-[#6CC4C3]">
                    PIN matched! Handover complete.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayMode("seal")}
                    className={`min-h-[44px] rounded-[10px] text-xs font-bold border transition ${
                      payMode === "seal"
                        ? "bg-[#12162A] dark:bg-white text-white dark:text-[#12162A] border-transparent"
                        : "bg-white dark:bg-[#2C3354]/40 border-[#D5D9E8] dark:border-[#434B6E]"
                    }`}
                  >
                    Pay at Handover
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayMode("remote")}
                    className={`min-h-[44px] rounded-[10px] text-xs font-bold border transition ${
                      payMode === "remote"
                        ? "bg-[#12162A] dark:bg-white text-white dark:text-[#12162A] border-transparent"
                        : "bg-white dark:bg-[#2C3354]/40 border-[#D5D9E8] dark:border-[#434B6E]"
                    }`}
                  >
                    Pay Remotely (PIN)
                  </button>
                </div>

                {/* ONE Orange Button with Midnight Text */}
                <button
                  type="button"
                  onClick={handlePaySplit}
                  className="w-full min-h-[48px] rounded-[12px] bg-[#F26522] hover:brightness-105 text-sm font-bold text-[#12162A] transition"
                >
                  {payMode === "remote"
                    ? `Pay ${formatNgn(totalPayable)} · Get 4-Digit PIN`
                    : `Seal is intact · Pay ${formatNgn(totalPayable)}`}
                </button>

                <button
                  type="button"
                  onClick={() => setProblemReported(true)}
                  className="w-full min-h-[40px] text-xs font-bold text-[#C8232C]"
                >
                  {problemReported
                    ? "Issue noted — payment paused, contact support"
                    : "Report a problem"}
                </button>
              </div>
            )}
          </main>
        ) : (
          /* PHONE 2: Live Tracking & Route Map (Matches Page 4 Phone 2) */
          <main className="flex-1 flex flex-col justify-between">
            {/* Stylized Route Map */}
            <div className="relative flex-1 min-h-[280px] bg-[#EEF0F6] dark:bg-[#1B223C] overflow-hidden">
              <svg
                viewBox="0 0 400 320"
                className="w-full h-full object-cover"
                aria-label="Live route map"
              >
                <rect width="400" height="320" fill="currentColor" className="text-[#EEF0F6] dark:text-[#1B223C]" />
                <path
                  d="M0 70 H400 M0 150 H400 M0 230 H400 M90 0 V320 M190 0 V320 M295 0 V320"
                  stroke="#FFFFFF"
                  strokeOpacity="0.65"
                  strokeWidth="10"
                />
                <path
                  d="M120 265 L120 190 L265 160 L275 55"
                  stroke="#12162A"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <circle cx="120" cy="265" r="8" fill="#FFFFFF" stroke="#12162A" strokeWidth="4" />
                <circle cx="275" cy="55" r="14" fill="#F26522" />
              </svg>
            </div>

            {/* Bottom Tracking Card */}
            <div className="rounded-t-[20px] bg-white dark:bg-[#12162A] border-t border-[#D5D9E8] dark:border-[#2C3354] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[20px] font-bold">
                  {waybill.status === "delivered"
                    ? "Delivered"
                    : "Arriving in 12 min"}
                </h2>
                <span className="text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0]">
                  #{waybill.code.replace("WB-", "")}
                </span>
              </div>

              {/* 4-segment progress bar */}
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((seg) => (
                  <div
                    key={seg}
                    className={`h-1.5 rounded-full ${
                      progressSteps >= seg
                        ? "bg-[#F26522]"
                        : "bg-[#D5D9E8] dark:bg-[#2C3354]"
                    }`}
                  />
                ))}
              </div>

              <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                Picked up at {waybill.pickupLocation} · {waybill.createdAt}
              </div>

              {/* Rider Row */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-[#12162A] text-white font-bold text-sm flex items-center justify-center">
                    {riderInitials}
                  </div>
                  <div>
                    <div className="text-sm font-bold">
                      {waybill.isOverflowJob
                        ? "Cumvi Verified Partner Rider"
                        : waybill.assignedRider?.name ?? "Tunde A."}
                    </div>
                    <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                      Verified rider · LAG-000
                    </div>
                  </div>
                </div>
                <a
                  href={`tel:${
                    waybill.assignedRider?.maskedProxyPhone.replace(/\s+/g, "") ??
                    "+2347008824190"
                  }`}
                  className="h-12 w-12 rounded-full bg-[#F26522] text-[#12162A] flex items-center justify-center shadow-sm"
                  aria-label="Call rider"
                >
                  <Phone className="h-5 w-5" strokeWidth={2} />
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  try {
                    void navigator.clipboard.writeText(window.location.href);
                  } catch {
                    // ignore
                  }
                  setSharedToast(true);
                  setTimeout(() => setSharedToast(false), 2000);
                }}
                className="w-full min-h-[48px] rounded-[12px] border border-[#12162A] dark:border-[#D5D9E8] text-sm font-bold"
              >
                {sharedToast ? "Tracking link copied!" : "Share tracking link"}
              </button>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}

export default function BuyerTrackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-[#12162A] text-white flex flex-col items-center justify-center gap-3 text-xs font-medium">
          <Loader2 className="h-6 w-6 animate-spin text-[#F26522]" />
          <span>Loading parcel...</span>
        </div>
      }
    >
      <BuyerTrackContent />
    </Suspense>
  );
}
