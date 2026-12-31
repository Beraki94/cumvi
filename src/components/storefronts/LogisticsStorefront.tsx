"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bike,
  CheckCircle2,
  Clock,
  Flame,
  Phone,
  QrCode,
  Radio,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react";
import { QrScannerModal } from "@/components/QrScannerModal";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";
import type { Tenant, ZoneRate } from "@/lib/types";

export function LogisticsStorefront({ tenant }: { tenant: Tenant }) {
  const router = useRouter();
  const { updateTenant, overflowJobs, claimOverflowJob } = useCumvi();

  const [scannerOpen, setScannerOpen] = useState(false);
  const [rushBidding, setRushBidding] = useState(false);
  const [selectedZone, setSelectedZone] = useState<ZoneRate | null>(
    tenant.zoneRates?.[0] ?? null
  );
  const [claimedNotice, setClaimedNotice] = useState<string | null>(null);
  const [proxyCallNotice, setProxyCallNotice] = useState(false);

  const acceptOverflow = Boolean(tenant.accept_overflow_orders);
  const zones = tenant.zoneRates ?? [];

  const handleToggleOverflow = () => {
    updateTenant(tenant.slug, {
      accept_overflow_orders: !acceptOverflow,
    });
  };

  const handleClaimOverflow = (jobId: string) => {
    const created = claimOverflowJob(jobId, tenant.name);
    if (created) {
      setClaimedNotice(
        `Claimed ${created.code} as "Cumvi Verified Partner Rider" (85%/15% split).`
      );
    }
  };

  return (
    <div className="space-y-5">
      {/* Live Rider Status + Zone Header */}
      <div className="flex items-center justify-between rounded-2xl bg-slate-100 dark:bg-white/5 px-3.5 py-2.5 border border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="text-xs font-bold text-[#0F172A] dark:text-white">
            {tenant.onlineRiders ?? 12} Riders Online Now
          </span>
        </div>
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          {tenant.distanceLabel ?? tenant.marketLocation}
        </span>
      </div>

      {/* Split Hero Action Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/merchant/dispatch"
          className="rounded-2xl p-4 text-white shadow-md transition hover:brightness-110 flex flex-col justify-between min-h-[116px]"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <div className="h-9 w-9 rounded-xl bg-white/15 flex items-center justify-center">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold leading-tight">
              Book Instant Pickup
            </div>
            <div className="text-[11px] text-white/80 mt-0.5">
              15s escrow waybill
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="rounded-2xl p-4 text-left border border-slate-200 dark:border-white/10 bg-[#F1F5F9] dark:bg-white/5 hover:bg-slate-200/70 dark:hover:bg-white/10 transition flex flex-col justify-between min-h-[116px]"
        >
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center text-white"
            style={{ backgroundColor: "var(--brand-accent)" }}
          >
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-[#0F172A] dark:text-white leading-tight">
              Scan Waybill / Track
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
              Verify custody &amp; POD
            </div>
          </div>
        </button>
      </div>

      {/* Zone Rate Cards + Rush Bidding */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Zone Rate Cards
          </h2>
          <button
            type="button"
            onClick={() => setRushBidding((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold border transition ${
              rushBidding
                ? "bg-[#FF5A1F] text-[#0F172A] border-[#FF5A1F]"
                : "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/15"
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            {rushBidding ? "Rush Bid ON (+35%)" : "Enable Rush Bid"}
          </button>
        </div>

        <div className="space-y-2">
          {zones.map((zone) => {
            const fee = rushBidding
              ? Math.round((zone.baseFeeNgn * zone.rushMultiplier) / 100) * 100
              : zone.baseFeeNgn;
            const active = selectedZone?.id === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZone(zone)}
                className={`w-full rounded-2xl p-3.5 border text-left transition flex items-center justify-between ${
                  active
                    ? "border-[#FF5A1F] bg-[#F1F5F9] dark:bg-white/10"
                    : "border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:bg-slate-50 dark:hover:bg-white/10"
                }`}
              >
                <div>
                  <div className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                    {zone.from} → {zone.to}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> ~{zone.etaMinutes} mins
                    </span>
                    {rushBidding && (
                      <span className="text-[#FF5A1F] font-bold">
                        Priority Rider Dispatch
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-extrabold text-[#0F172A] dark:text-[#FF5A1F]">
                    {formatNgn(fee)}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">Escrow safe</div>
                </div>
              </button>
            );
          })}
        </div>

        {selectedZone && (
          <button
            type="button"
            onClick={() => router.push("/merchant/dispatch")}
            className="w-full rounded-full py-3 text-xs font-extrabold text-white shadow-md transition hover:brightness-110"
            style={{ backgroundColor: "var(--brand-accent)" }}
          >
            Book {selectedZone.to} Dispatch (
            {formatNgn(
              rushBidding
                ? Math.round(
                    (selectedZone.baseFeeNgn * selectedZone.rushMultiplier) / 100
                  ) * 100
                : selectedZone.baseFeeNgn
            )}
            )
          </button>
        )}
      </section>

      {/* Idle Fleet Sharing (Overflow Pool) */}
      <section className="rounded-2xl bg-[#0F172A] text-white p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-extrabold">
              <Radio className="h-4 w-4 text-[#FF5A1F]" />
              Idle Fleet Sharing (Overflow Pool)
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Claim closing-hour partner jobs (85% rider / 15% origin partner).
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggleOverflow}
            className={`relative h-7 w-12 rounded-full transition ${
              acceptOverflow ? "bg-[#FF5A1F]" : "bg-slate-700"
            }`}
            aria-label="Toggle accept_overflow_orders"
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                acceptOverflow ? "left-6" : "left-1"
              }`}
            />
          </button>
        </div>

        <div className="text-[10px] font-mono text-slate-400">
          accept_overflow_orders = {String(acceptOverflow)}
        </div>

        {claimedNotice && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-3 text-xs text-emerald-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>{claimedNotice}</span>
            </div>
            <Link
              href="/rider/active"
              className="shrink-0 rounded-lg bg-emerald-400 px-2.5 py-1 text-[11px] font-bold text-[#0F172A]"
            >
              Open
            </Link>
          </div>
        )}

        {acceptOverflow ? (
          <div className="space-y-2">
            {overflowJobs.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">
                All closing-hour overflow jobs claimed! Check Rider Active.
              </p>
            ) : (
              overflowJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FF5A1F]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {job.partnerCompanyMasked}
                    </span>
                    <span className="text-[10px] font-semibold text-amber-300">
                      {job.expiresAtLabel}
                    </span>
                  </div>
                  <div className="text-xs font-bold">
                    {job.originMarket} → {job.dropoffZone}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span>
                      Your 85% payout:{" "}
                      <strong className="text-emerald-400">
                        {formatNgn(job.riderShareNgn)}
                      </strong>
                    </span>
                    <span>Partner 15%: {formatNgn(job.partnerShareNgn)}</span>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleClaimOverflow(job.id)}
                      className="flex-1 rounded-xl bg-[#FF5A1F] py-2 text-xs font-extrabold text-[#0F172A] hover:brightness-110 transition flex items-center justify-center gap-1"
                    >
                      <Zap className="h-3.5 w-3.5" />
                      Claim Overflow Job
                    </button>
                    <button
                      type="button"
                      onClick={() => setProxyCallNotice(true)}
                      className="rounded-xl bg-white/10 hover:bg-white/15 px-3 py-2 text-xs font-semibold flex items-center gap-1"
                    >
                      <Phone className="h-3.5 w-3.5 text-emerald-400" />
                      Masked Call
                    </button>
                  </div>
                </div>
              ))
            )}
            {proxyCallNotice && (
              <div className="rounded-xl bg-sky-500/15 border border-sky-400/30 px-3 py-2 text-[11px] text-sky-200 flex items-center justify-between">
                <span>
                  Termii Masked Proxy Bridge ready: +234 700 882 4190 (hides
                  personal rider &amp; partner phone numbers).
                </span>
                <Bike className="h-4 w-4 text-sky-300 shrink-0" />
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            Overflow pool paused. Enable toggle above to claim closing-hour jobs
            from nearby verified dispatch partners.
          </p>
        )}
      </section>

      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
      />
    </div>
  );
}
