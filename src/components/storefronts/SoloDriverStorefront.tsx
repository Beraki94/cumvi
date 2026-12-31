"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bike,
  CheckCircle2,
  Lock,
  Radio,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";
import type { Tenant } from "@/lib/types";

export function SoloDriverStorefront({ tenant }: { tenant: Tenant }) {
  const router = useRouter();
  const { overflowJobs, claimOverflowJob } = useCumvi();

  const verification = tenant.soloVerification ?? {
    ninVerified: true,
    licenseVerified: true,
    guarantorsVerifiedCount: 2,
    completedDeliveries: 18,
    capNgn: 20000,
    capThresholdDeliveries: 25,
  };

  const [simulateLocked, setSimulateLocked] = useState(false);
  const [itemValue, setItemValue] = useState("15000");
  const [claimedMsg, setClaimedMsg] = useState<string | null>(null);

  const isVerified =
    !simulateLocked &&
    verification.ninVerified &&
    verification.licenseVerified &&
    verification.guarantorsVerifiedCount >= 2;

  const numericValue = Number(itemValue) || 0;
  const underProbationCap =
    verification.completedDeliveries < verification.capThresholdDeliveries;
  const exceedsCap = underProbationCap && numericValue > verification.capNgn;

  return (
    <div className="space-y-4">
      {/* Verification Status & Demo Toggle */}
      <div
        className={`rounded-2xl p-4 border ${
          isVerified
            ? "bg-emerald-50 border-emerald-200"
            : "bg-rose-50 border-rose-200"
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            {isVerified ? (
              <ShieldCheck className="h-5 w-5 text-emerald-700" />
            ) : (
              <Lock className="h-5 w-5 text-rose-700" />
            )}
            <span className="text-xs font-extrabold text-[#0F172A]">
              {isVerified
                ? "Verified Solo Driver Active"
                : "Account Locked — Verification Incomplete"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSimulateLocked((v) => !v)}
            className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-slate-700 border border-slate-300"
          >
            {simulateLocked ? "Show Verified" : "Test Locked State"}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <div className="rounded-xl bg-white/80 p-2 flex items-center gap-1.5">
            <CheckCircle2
              className={`h-3.5 w-3.5 ${
                isVerified ? "text-emerald-600" : "text-slate-400"
              }`}
            />
            <span className="font-semibold text-[#0F172A]">NIN Match</span>
          </div>
          <div className="rounded-xl bg-white/80 p-2 flex items-center gap-1.5">
            <CheckCircle2
              className={`h-3.5 w-3.5 ${
                isVerified ? "text-emerald-600" : "text-slate-400"
              }`}
            />
            <span className="font-semibold text-[#0F172A]">Driver License</span>
          </div>
          <div className="rounded-xl bg-white/80 p-2 flex items-center gap-1.5">
            <UserCheck
              className={`h-3.5 w-3.5 ${
                isVerified ? "text-emerald-600" : "text-slate-400"
              }`}
            />
            <span className="font-semibold text-[#0F172A]">
              {isVerified ? "2/2 Guarantors" : "0/2 OTP"}
            </span>
          </div>
        </div>
      </div>

      {/* ₦20,000 Package Value Cap Progress (First 25 Deliveries) */}
      <div className="rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-extrabold text-[#0F172A] dark:text-white">
          <span>New Rider Probation Value Cap</span>
          <span className="text-[#FF5A1F]">
            {verification.completedDeliveries} /{" "}
            {verification.capThresholdDeliveries} deliveries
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
          Max package escrow value capped at{" "}
          <strong>{formatNgn(verification.capNgn)}</strong> until 25 verified
          deliveries are completed.
        </p>
      </div>

      {/* Personal Booking Form with Cap Guard */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A] dark:text-white">
          <Bike className="h-4 w-4 text-[#FF5A1F]" />
          Personal Booking Link (cumvi.com/app/{tenant.slug})
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Package Escrow Value (₦)
          </label>
          <input
            type="number"
            value={itemValue}
            onChange={(e) => setItemValue(e.target.value)}
            className="w-full rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-bold text-[#0F172A] dark:text-white focus:outline-none focus:border-[#FF5A1F]"
          />
        </div>

        {exceedsCap && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 p-2.5 text-[11px] text-amber-900 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Blocked: {formatNgn(numericValue)} exceeds the{" "}
              {formatNgn(verification.capNgn)} probation cap for solo drivers
              with fewer than 25 deliveries.
            </span>
          </div>
        )}

        <button
          type="button"
          disabled={!isVerified || exceedsCap}
          onClick={() => router.push("/merchant/dispatch")}
          className="w-full rounded-full py-3 text-xs font-extrabold text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ backgroundColor: "var(--brand-accent)" }}
        >
          {!isVerified
            ? "Locked Until NIN + License + 2 OTP Guarantors"
            : exceedsCap
            ? "Exceeds ₦20,000 Value Cap"
            : `Book ${tenant.name} (${formatNgn(numericValue)} Escrow)`}
        </button>
      </div>

      {/* Overflow Pool Access */}
      <div className="rounded-2xl bg-[#0F172A] text-white p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold flex items-center gap-1.5">
            <Radio className="h-4 w-4 text-[#FF5A1F]" />
            Overflow Pool Access
          </span>
          <span className="text-[10px] text-slate-400">
            {isVerified ? "Unlocked" : "Locked"}
          </span>
        </div>

        {claimedMsg && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-2.5 text-xs text-emerald-200 flex items-center justify-between">
            <span>{claimedMsg}</span>
            <Link
              href="/rider/active"
              className="rounded-lg bg-emerald-400 px-2.5 py-1 text-[10px] font-bold text-[#0F172A]"
            >
              Active
            </Link>
          </div>
        )}

        {overflowJobs.slice(0, 1).map((job) => (
          <div
            key={job.id}
            className="rounded-xl bg-white/5 border border-white/10 p-3 flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-xs font-bold">
                {job.originMarket} → {job.dropoffZone}
              </div>
              <div className="text-[11px] text-emerald-400 font-semibold">
                {formatNgn(job.riderShareNgn)} (85% share)
              </div>
            </div>
            <button
              type="button"
              disabled={!isVerified}
              onClick={() => {
                const w = claimOverflowJob(job.id, tenant.name);
                if (w) setClaimedMsg(`Claimed ${w.code} into Rider Active.`);
              }}
              className="rounded-xl bg-[#FF5A1F] disabled:opacity-40 px-3 py-2 text-[11px] font-extrabold text-[#0F172A]"
            >
              Claim
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
