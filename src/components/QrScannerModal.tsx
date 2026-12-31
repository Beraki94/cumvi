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
    // Match waybill or bag QR
    const matchedWaybill = waybills.find(
      (w) => w.code.toUpperCase() === upper || w.bagQrCode.toUpperCase() === upper
    );
    if (matchedWaybill) {
      onClose();
      router.push(`/track/${matchedWaybill.code}`);
      return;
    }

    // Match private seller QR unlock
    if (val.toLowerCase().startsWith("seller:")) {
      const slug = val.slice(7).trim();
      recordRecentSpot(slug);
      setScanNotice(`Unlocked private seller "${slug}" into Recently Used.`);
      setTimeout(() => {
        onClose();
        router.push(`/app/${slug}`);
      }, 650);
      return;
    }

    // Match porter badge
    const matchedPorter = porters.find(
      (p) => p.badgeCode.toUpperCase() === upper
    );
    if (matchedPorter) {
      setScanNotice(
        `Verified ${matchedPorter.name} (${matchedPorter.badgeCode}) — opening Rider/Porter handoff.`
      );
      setTimeout(() => {
        onClose();
        router.push("/rider/active");
      }, 650);
      return;
    }

    onClose();
    router.push(`/track/${encodeURIComponent(val)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-white/15 text-[#0F172A] dark:text-white p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#FF5A1F]/15 text-[#FF5A1F] flex items-center justify-center">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {mode === "porter"
                  ? "Scan Porter PVC Neck Badge"
                  : mode === "package"
                  ? "Scan Sealed Package QR"
                  : "Cumvi Smart QR Scanner"}
              </h3>
              <p className="text-xs text-slate-400">
                {mode === "porter"
                  ? "Zero-smartphone barrow custody transfer"
                  : "Waybills, sealed QR bags & private seller links"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 flex items-center justify-center"
            aria-label="Close scanner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Simulated camera viewfinder */}
        <div className="relative h-48 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 border border-white/10 overflow-hidden flex flex-col items-center justify-center mb-4">
          <div className="absolute inset-6 border-2 border-dashed border-[#FF5A1F]/70 rounded-xl pointer-events-none" />
          <div className="absolute left-6 right-6 top-1/2 h-0.5 bg-[#FF5A1F] shadow-[0_0_12px_#FF5A1F] animate-pulse" />
          <Camera className="h-8 w-8 text-slate-400 mb-2" />
          <p className="text-xs text-slate-300 font-medium">
            Camera preview ready • Tap a preset QR below to simulate
          </p>
        </div>

        {scanNotice && (
          <div className="mb-3 flex items-center gap-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3 py-2 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{scanNotice}</span>
          </div>
        )}

        {/* Quick simulate presets */}
        <div className="space-y-2 mb-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Instant Test Scans
          </p>
          <div className="grid grid-cols-1 gap-2">
            {mode === "porter" ? (
              porters.map((porter) => (
                <button
                  key={porter.id}
                  type="button"
                  onClick={() => handleScanValue(porter.badgeCode)}
                  className="flex items-center justify-between rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 px-3.5 py-2.5 text-left transition"
                >
                  <div>
                    <div className="text-xs font-bold text-[#0F172A] dark:text-white">
                      {porter.name} ({porter.badgeCode})
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {porter.marketHub}
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-[#FF5A1F]">
                    Tap to Scan
                  </span>
                </button>
              ))
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleScanValue("CMV-TF-8492")}
                  className="flex items-center justify-between rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 px-3.5 py-2.5 text-left transition"
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-[#FF5A1F]" />
                    <div>
                      <div className="text-xs font-bold">
                        Sealed Bag: BAG-TF-8492 (In Transit)
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Opens live buyer custody &amp; POD checkout
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-[#FF5A1F]">
                    Scan
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleScanValue("CMV-BL-3104")}
                  className="flex items-center justify-between rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 px-3.5 py-2.5 text-left transition"
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    <div>
                      <div className="text-xs font-bold">
                        Sealed Bag: BAG-BL-3104 (100m Geofence)
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Overflow job • Ready for 3-way split &amp; speaker
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-[#FF5A1F]">
                    Scan
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleScanValue("seller:mama-chika-wholesale")}
                  className="flex items-center justify-between rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 px-3.5 py-2.5 text-left transition"
                >
                  <div className="flex items-center gap-2.5">
                    <Lock className="h-4 w-4 text-amber-500" />
                    <div>
                      <div className="text-xs font-bold">
                        Private Seller QR: Mama Chika Wholesale
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Adds private merchant to your Recently Used drawer
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-[#FF5A1F]">
                    Unlock
                  </span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Manual entry */}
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
            placeholder="Enter waybill or badge code (e.g. CMV-TF-8492)"
            className="flex-1 rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 px-3 py-2.5 text-xs text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#FF5A1F]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#FF5A1F] px-4 py-2.5 text-xs font-bold text-[#0F172A] hover:brightness-110 transition"
          >
            Go
          </button>
        </form>
      </div>
    </div>
  );
}
