"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bike,
  CheckCircle2,
  Plus,
  Trash2,
  Truck,
  Volume2,
  Zap,
} from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";
import { RoleLoginModal } from "@/components/RoleLoginModal";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
import { formatNgn } from "@/lib/mock-data";
import type { WaybillStatus } from "@/lib/types";

const STATUS_DISPLAY: Record<WaybillStatus, string> = {
  pending_pickup: "Pending Pickup",
  with_porter: "With Porter",
  in_transit: "In Transit",
  arrived: "At Drop-off",
  delivered: "Delivered & Paid",
};

export default function LogisticsDashboardPage() {
  const {
    tenants,
    waybills,
    riders,
    overflowJobs,
    updateTenant,
    addRider,
    removeRider,
    toggleRiderOnline,
    claimOverflowJob,
  } = useCumvi();

  const company =
    tenants.find((t) => t.slug === "ericlogistics") ??
    tenants.find((t) => t.vertical_type === "logistics") ??
    tenants[0];

  const [tab, setTab] = useState<"deliveries" | "riders">("deliveries");
  const [statusFilter, setStatusFilter] = useState<"all" | WaybillStatus>("all");

  const [newRiderName, setNewRiderName] = useState("");
  const [newRiderPhone, setNewRiderPhone] = useState("");
  const [newRiderPlate, setNewRiderPlate] = useState("");
  const [speakerTestMsg, setSpeakerTestMsg] = useState<string | null>(null);
  const [claimedMsg, setClaimedMsg] = useState<string | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);

  const acceptExtraJobs = Boolean(company.accept_overflow_orders);

  const filteredWaybills = useMemo(() => {
    if (statusFilter === "all") return waybills;
    return waybills.filter((w) => w.status === statusFilter);
  }, [waybills, statusFilter]);

  const counts = useMemo(
    () => ({
      pending: waybills.filter((w) => w.status === "pending_pickup").length,
      porter: waybills.filter((w) => w.status === "with_porter").length,
      transit: waybills.filter(
        (w) => w.status === "in_transit" || w.status === "arrived"
      ).length,
      delivered: waybills.filter((w) => w.status === "delivered").length,
    }),
    [waybills]
  );

  const handleAddRider = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRiderName.trim()) return;
    addRider({
      id: `rd-${Date.now()}`,
      name: newRiderName.trim(),
      phone: newRiderPhone.trim() || "+234 800 000 0000",
      bikePlate: newRiderPlate.trim() || "LAG-101-AB",
      zone: "Trade Fair / Lagos",
      online: true,
    });
    setNewRiderName("");
    setNewRiderPhone("");
    setNewRiderPlate("");
  };

  const handleTestSpeaker = () => {
    setSpeakerTestMsg(
      "Counter Speaker announced: 'Payment received! ₦3,500 added to Eric Logistics.'"
    );
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const u = new SpeechSynthesisUtterance(
          "Payment received. Three thousand five hundred naira added to Eric Logistics."
        );
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-dvh bg-[#F1F5F9] dark:bg-[#070B14] text-[#0F172A] dark:text-white flex justify-center">
      <div className="w-full max-w-md min-h-dvh bg-white dark:bg-[#0F172A] flex flex-col pb-12 border-x border-slate-200 dark:border-white/10 shadow-xl">
        {/* Dispatch Hub Header */}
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
                Logistics Hub ▾
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-extrabold">{company.name}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {company.marketLocation}
              </p>
            </div>
            <Link
              href={`/app/${company.slug}`}
              className="rounded-full bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A] px-3 py-1.5 text-[11px] font-bold"
            >
              View Public Page
            </Link>
          </div>
        </header>

        <main className="p-4 space-y-4">
          {/* Payment Speaker Status (Plain English) */}
          <div className="rounded-2xl bg-[#0F172A] text-white p-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Volume2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-extrabold">
                  Counter Speaker: Connected
                </div>
                <div className="text-[11px] text-slate-400">
                  Announces every delivery payout out loud
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleTestSpeaker}
              className="rounded-full bg-[#FF5A1F] text-[#0F172A] px-3 py-1.5 text-[11px] font-extrabold shrink-0"
            >
              Test Sound
            </button>
          </div>

          {speakerTestMsg && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{speakerTestMsg}</span>
            </div>
          )}

          {/* Simple Tabs: Today's Deliveries | My Riders */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTab("deliveries")}
              className={`rounded-2xl py-2.5 text-xs font-extrabold transition ${
                tab === "deliveries"
                  ? "bg-[#FF5A1F] text-[#0F172A]"
                  : "bg-[#F1F5F9] dark:bg-white/10 text-slate-600 dark:text-slate-300"
              }`}
            >
              Today&apos;s Deliveries ({waybills.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("riders")}
              className={`rounded-2xl py-2.5 text-xs font-extrabold transition ${
                tab === "riders"
                  ? "bg-[#FF5A1F] text-[#0F172A]"
                  : "bg-[#F1F5F9] dark:bg-white/10 text-slate-600 dark:text-slate-300"
              }`}
            >
              My Riders ({riders.length})
            </button>
          </div>

          {tab === "deliveries" ? (
            <div className="space-y-3">
              {/* 4 Status Counters */}
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {(
                  [
                    { id: "pending_pickup", label: "Pending", count: counts.pending },
                    { id: "with_porter", label: "With Porter", count: counts.porter },
                    { id: "in_transit", label: "In Transit", count: counts.transit },
                    { id: "delivered", label: "Paid", count: counts.delivered },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() =>
                      setStatusFilter(statusFilter === s.id ? "all" : s.id)
                    }
                    className={`rounded-xl p-2 border transition ${
                      statusFilter === s.id
                        ? "border-[#FF5A1F] bg-[#FF5A1F]/10"
                        : "border-slate-200 dark:border-white/10 bg-[#F1F5F9] dark:bg-white/5"
                    }`}
                  >
                    <div className="text-sm font-extrabold">{s.count}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {s.label}
                    </div>
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                {filteredWaybills.map((w) => (
                  <Link
                    key={w.code}
                    href={`/track/${w.code}`}
                    className="block rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#FF5A1F] p-3.5 transition"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-extrabold flex items-center gap-1.5">
                        <Truck className="h-3.5 w-3.5 text-[#FF5A1F]" />
                        {w.code}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          w.status === "delivered"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {STATUS_DISPLAY[w.status]}
                      </span>
                    </div>
                    <div className="text-xs font-bold">
                      {w.pickupLocation} → {w.dropoffLocation}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Seller: {w.sellerName}</span>
                      <span className="font-bold text-[#0F172A] dark:text-white">
                        Fee {formatNgn(w.deliveryFeeNgn)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Closing-Hour Partner Jobs Toggle */}
              <div className="rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-extrabold">
                      Accept extra closing-hour jobs from partner companies
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Keep 85% of the delivery fee when your riders are free.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateTenant(company.slug, {
                        accept_overflow_orders: !acceptExtraJobs,
                      })
                    }
                    className={`relative h-7 w-12 rounded-full transition shrink-0 ${
                      acceptExtraJobs ? "bg-[#FF5A1F]" : "bg-slate-400"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                        acceptExtraJobs ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>

                {claimedMsg && (
                  <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 p-2.5 text-xs text-emerald-800 dark:text-emerald-200">
                    {claimedMsg}
                  </div>
                )}

                {acceptExtraJobs && overflowJobs.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {overflowJobs.map((job) => (
                      <div
                        key={job.id}
                        className="rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/10 p-3 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-bold">
                            {job.originMarket} → {job.dropoffZone}
                          </div>
                          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                            Your share: {formatNgn(job.riderShareNgn)} •{" "}
                            {job.expiresAtLabel}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const w = claimOverflowJob(job.id, company.name);
                            if (w) {
                              setClaimedMsg(
                                `Added ${w.code} to Today's Deliveries.`
                              );
                            }
                          }}
                          className="rounded-full bg-[#FF5A1F] text-[#0F172A] px-3 py-1.5 text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0"
                        >
                          <Zap className="h-3 w-3" />
                          Accept
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Rider Form */}
              <form
                onSubmit={handleAddRider}
                className="rounded-2xl border border-slate-200 dark:border-white/10 bg-[#F1F5F9] dark:bg-white/5 p-3.5 space-y-2.5"
              >
                <div className="text-xs font-extrabold">Add a New Rider</div>
                <input
                  type="text"
                  value={newRiderName}
                  onChange={(e) => setNewRiderName(e.target.value)}
                  placeholder="Rider full name"
                  className="w-full rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newRiderPhone}
                    onChange={(e) => setNewRiderPhone(e.target.value)}
                    placeholder="Phone number"
                    className="rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={newRiderPlate}
                    onChange={(e) => setNewRiderPlate(e.target.value)}
                    placeholder="Bike plate"
                    className="rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/15 px-3 py-2 text-xs font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A] py-2.5 text-xs font-extrabold inline-flex items-center justify-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Rider
                </button>
              </form>

              {/* My Riders List */}
              <div className="space-y-2">
                {riders.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-xl bg-[#F1F5F9] dark:bg-white/10 flex items-center justify-center">
                        <Bike className="h-4 w-4 text-[#FF5A1F]" />
                      </div>
                      <div>
                        <div className="text-xs font-extrabold">{r.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {r.bikePlate} • {r.phone}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleRiderOnline(r.id)}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          r.online
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {r.online ? "Online" : "Off"}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRider(r.id)}
                        className="h-7 w-7 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-600 flex items-center justify-center"
                        aria-label={`Remove ${r.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
        <RoleLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    </div>
  );
}
