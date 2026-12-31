"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2, Lock, QrCode, ShieldCheck, X } from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";

interface QrScannerModalProps {
  open: boolean;
  onClose: () => void;
  mode?: "global" | "porter" | "package";
  onDetected?: (value: string) => void;
}

export function QrScannerModal({
  open,
  onClose,
  mode = "global",
  onDetected,
}: QrScannerModalProps) {
  const router = useRouter();
  const { recordRecentSpot, porters, waybills } = useCumvi();
  const [manualCode, setManualCode] = useState("");
  const [scanNotice, setScanNotice] = useState<string | null>(null);

  if (!open) return null;

  const handleScanValue = (raw: string) => {
    const val = raw.trim();
    if (!val) return;

    if (onDetected) {
      onDetected(val);
      onClose();
      return;
    }

    const upper = val.toUpperCase();
    const matchedWaybill = waybills.find(
      (w) => w.code.toUpperCase() === upper || w.bagQrCode.toUpperCase() === upper
    );
    if (matchedWaybill) {
      onClose();
      router.push(`/track/${matchedWaybill.code}`);
      return;
    }

    if (val.toLowerCase().startsWith("seller:")) {
      const slug = val.slice(7).trim();
      recordRecentSpot(slug);
      setScanNotice(`Added private seller store to your Recent spots.`);
      setTimeout(() => {
        onClose();
        router.push(`/app/${slug}`);
      }, 650);
      return;
    }

    const matchedPorter = porters.find(
      (p) => p.badgeCode.toUpperCase() === upper
    );
    if (matchedPorter) {
      setScanNotice(`Verified ${matchedPorter.name} (${matchedPorter.badgeCode}).`);
      setTimeout(() => {
        onClose();
        router.push("/rider");
      }, 650);
      return;
    }

    onClose();
    router.push(`/track/${encodeURIComponent(val)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-[20px] sm:rounded-[16px] bg-white dark:bg-[#12162A] border border-[#D5D9E8] dark:border-[#2C3354] text-[#12162A] dark:text-white p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-[12px] bg-[#FEF1EC] dark:bg-[#F26522]/15 text-[#F26522] flex items-center justify-center">
              <QrCode className="h-5 w-5" strokeWidth={2} />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {mode === "porter"
                  ? "Scan Porter Neck Badge"
                  : mode === "package"
                  ? "Scan Sealed Bag QR"
                  : "Scan Cumvi QR"}
              </h3>
              <p className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                {mode === "porter"
                  ? "Assign parcel to market porter"
                  : "Track parcel, pay on delivery, or open private store"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-10 w-10 rounded-[12px] bg-[#EEF0F6] dark:bg-[#2C3354] flex items-center justify-center"
            aria-label="Close scanner"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Camera viewfinder */}
        <div className="relative h-44 rounded-[16px] bg-[#12162A] border border-[#2C3354] overflow-hidden flex flex-col items-center justify-center mb-4">
          <div className="absolute inset-6 border-2 border-dashed border-[#F26522]/70 rounded-[12px] pointer-events-none" />
          <div className="absolute left-6 right-6 top-1/2 h-0.5 bg-[#F26522] shadow-[0_0_12px_#F26522] animate-pulse" />
          <Camera className="h-8 w-8 text-[#9AA2C0] mb-2" strokeWidth={2} />
          <p className="text-xs text-[#D5D9E8] font-medium">
            Point camera at QR bag or pick a sample below
          </p>
        </div>

        {scanNotice && (
          <div className="mb-3 flex items-center gap-2 rounded-[12px] bg-[#E7F6F5] dark:bg-[#12805C]/20 px-3 py-2.5 text-xs text-[#053334] dark:text-[#C9E9DC]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#12805C]" strokeWidth={2} />
            <span>{scanNotice}</span>
          </div>
        )}

        <div className="space-y-2 mb-4">
          <p className="text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0]">
            Quick sample scans
          </p>
          <div className="grid grid-cols-1 gap-2">
            {mode === "porter" ? (
              porters.map((porter) => (
                <button
                  key={porter.id}
                  type="button"
                  onClick={() => handleScanValue(porter.badgeCode)}
                  className="min-h-[48px] flex items-center justify-between rounded-[16px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 px-3.5 py-2.5 text-left transition"
                >
                  <div>
                    <div className="text-xs font-bold">
                      {porter.name} ({porter.badgeCode})
                    </div>
                    <div className="text-[11px] text-[#5C6588] dark:text-[#9AA2C0]">
                      {porter.marketHub}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#F26522]">
                    Select
                  </span>
                </button>
              ))
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleScanValue("WB-408")}
                  className="min-h-[48px] flex items-center justify-between rounded-[16px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 px-3.5 py-2.5 text-left transition"
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-[#F26522]" strokeWidth={2} />
                    <div>
                      <div className="text-xs font-bold">
                        Waybill #408 (In transit · ₦28,000)
                      </div>
                      <div className="text-[11px] text-[#5C6588] dark:text-[#9AA2C0]">
                        View packing photo &amp; pay on delivery
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#F26522]">Open</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleScanValue("WB-406")}
                  className="min-h-[48px] flex items-center justify-between rounded-[16px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 px-3.5 py-2.5 text-left transition"
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-[#12805C]" strokeWidth={2} />
                    <div>
                      <div className="text-xs font-bold">
                        Waybill #406 (Waiting · ₦9,800)
                      </div>
                      <div className="text-[11px] text-[#5C6588] dark:text-[#9AA2C0]">
                        Check parcel status
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#F26522]">Open</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleScanValue("seller:mamachika")}
                  className="min-h-[48px] flex items-center justify-between rounded-[16px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 px-3.5 py-2.5 text-left transition"
                >
                  <div className="flex items-center gap-2.5">
                    <Lock className="h-4 w-4 text-[#F5B82E]" strokeWidth={2} />
                    <div>
                      <div className="text-xs font-bold">
                        Mama Chika Private Store QR
                      </div>
                      <div className="text-[11px] text-[#5C6588] dark:text-[#9AA2C0]">
                        Open store &amp; save to your Recent list
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#F26522]">Open</span>
                </button>
              </>
            )}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleScanValue(manualCode);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Enter waybill code (e.g. WB-408)"
            className="flex-1 min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm text-[#12162A] dark:text-white placeholder:text-[#5C6588] focus:outline-none focus:border-[#F26522]"
          />
          <button
            type="submit"
            className="min-h-[48px] rounded-[12px] bg-[#F26522] px-5 text-sm font-bold text-[#12162A] hover:brightness-105 transition"
          >
            Go
          </button>
        </form>
      </div>
    </div>
  );
}
