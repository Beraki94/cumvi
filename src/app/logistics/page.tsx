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
import { CumviLogo } from "@/components/CumviLogo";
import { RoleLoginModal } from "@/components/RoleLoginModal";
import { StatusPill } from "@/components/StatusPill";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";
import type { WaybillStatus } from "@/lib/types";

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
    <div className="min-h-dvh bg-[#EEF0F6] dark:bg-[#0A0D1A] text-[#12162A] dark:text-white flex justify-center">
      <div className="w-full max-w-md min-h-dvh bg-white dark:bg-[#12162A] flex flex-col pb-12 border-x border-[#D5D9E8] dark:border-[#2C3354] shadow-xl">
        {/* Midnight Header */}
        <header className="bg-[#12162A] text-white px-4 pt-4 pb-5">
          <div className="flex items-center justify-between mb-4">
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-white/10 hover:bg-white/20 px-3 text-xs font-bold"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
              Home
            </Link>
            <div className="flex items-center gap-2">
              <ThemeToggleButton lightOnDark />
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="h-10 rounded-[12px] bg-white/10 px-3 text-xs font-bold"
              >
                Account
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <CumviLogo variant="dark" height={22} />
              <h1 className="text-lg font-bold mt-2">{company.name}</h1>
              <p className="text-xs text-[#9AA2C0]">{company.marketLocation}</p>
            </div>
            <Link
              href={`/app/${company.slug}`}
              className="rounded-[12px] bg-white text-[#12162A] px-3.5 py-2.5 text-xs font-bold shrink-0"
            >
              Public page
            </Link>
          </div>
        </header>

        <main className="p-4 space-y-4">
          {/* Payment Speaker Status (ONE Orange Button on Screen) */}
          <div className="rounded-[16px] bg-[#12162A] dark:bg-[#2C3354] text-white p-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-[12px] bg-[#12805C]/25 text-[#6CC4C3] flex items-center justify-center">
                <Volume2 className="h-5 w-5" strokeWidth={2} />
              </div>
              <div>
                <div className="text-sm font-bold">
                  Counter Speaker: Connected
                </div>
                <div className="text-xs text-[#9AA2C0]">
                  Announces delivery payouts out loud
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleTestSpeaker}
              className="min-h-[44px] rounded-[12px] bg-[#F26522] text-[#12162A] px-3.5 text-xs font-bold shrink-0"
            >
              Test Sound
            </button>
          </div>

          {speakerTestMsg && (
            <div className="rounded-[12px] bg-[#E7F6F5] dark:bg-[#12805C]/20 px-3.5 py-2.5 text-xs text-[#053334] dark:text-[#C9E9DC] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#12805C]" strokeWidth={2} />
              <span>{speakerTestMsg}</span>
            </div>
          )}

          {/* Tabs */}
          <div className="grid grid-cols-2 gap-1.5 rounded-[12px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 p-1">
            <button
              type="button"
              onClick={() => setTab("deliveries")}
              className={`min-h-[44px] rounded-[10px] text-xs font-bold transition ${
                tab === "deliveries"
                  ? "bg-white dark:bg-[#12162A] shadow-sm"
                  : "text-[#5C6588] dark:text-[#9AA2C0]"
              }`}
            >
              Today&apos;s Deliveries ({waybills.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("riders")}
              className={`min-h-[44px] rounded-[10px] text-xs font-bold transition ${
                tab === "riders"
                  ? "bg-white dark:bg-[#12162A] shadow-sm"
                  : "text-[#5C6588] dark:text-[#9AA2C0]"
              }`}
            >
              My Riders ({riders.length})
            </button>
          </div>

          {tab === "deliveries" ? (
            <div className="space-y-3">
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {(
                  [
                    { id: "pending_pickup", label: "Waiting", count: counts.pending },
                    { id: "with_porter", label: "Porter", count: counts.porter },
                    { id: "in_transit", label: "Transit", count: counts.transit },
                    { id: "delivered", label: "Paid", count: counts.delivered },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() =>
                      setStatusFilter(statusFilter === s.id ? "all" : s.id)
                    }
                    className={`rounded-[12px] p-2.5 border transition ${
                      statusFilter === s.id
                        ? "border-[#F26522] bg-[#FEF1EC] dark:bg-[#F26522]/15"
                        : "border-[#D5D9E8] dark:border-[#2C3354] bg-[#EEF0F6]/50 dark:bg-[#2C3354]/30"
                    }`}
                  >
                    <div className="text-base font-bold">{s.count}</div>
                    <div className="text-[11px] text-[#5C6588] dark:text-[#9AA2C0]">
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
                    className="block rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] hover:border-[#F26522] p-4 transition"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-bold flex items-center gap-1.5">
                        <Truck className="h-4 w-4 text-[#F26522]" strokeWidth={2} />
                        Waybill #{w.code.replace("WB-", "")}
                      </span>
                      <StatusPill status={w.status} />
                    </div>
                    <div className="text-xs font-semibold">
                      {w.pickupLocation} → {w.dropoffLocation}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                      <span>{w.sellerName}</span>
                      <span className="font-bold text-[#12162A] dark:text-white">
                        Fee {formatNgn(w.deliveryFeeNgn)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold">
                      Accept extra closing-hour jobs from partner companies
                    </div>
                    <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0] mt-0.5">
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
                      acceptExtraJobs ? "bg-[#F26522]" : "bg-[#D5D9E8]"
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
                  <div className="rounded-[12px] bg-[#E7F6F5] dark:bg-[#12805C]/20 p-2.5 text-xs text-[#053334] dark:text-[#C9E9DC]">
                    {claimedMsg}
                  </div>
                )}

                {acceptExtraJobs && overflowJobs.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {overflowJobs.map((job) => (
                      <div
                        key={job.id}
                        className="rounded-[12px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 p-3 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-bold">
                            {job.originMarket} → {job.dropoffZone}
                          </div>
                          <div className="text-xs text-[#12805C] dark:text-[#6CC4C3] font-bold">
                            Your share: {formatNgn(job.riderShareNgn)} ·{" "}
                            {job.expiresAtLabel}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const w = claimOverflowJob(job.id, company.name);
                            if (w) setClaimedMsg(`Added #${w.code.replace("WB-", "")} to Deliveries.`);
                          }}
                          className="min-h-[40px] rounded-[10px] bg-[#12162A] text-white px-3 text-xs font-bold inline-flex items-center gap-1 shrink-0"
                        >
                          <Zap className="h-3.5 w-3.5 text-[#F26522]" strokeWidth={2} />
                          Accept
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form
                onSubmit={handleAddRider}
                className="rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] p-4 space-y-2.5"
              >
                <div className="text-sm font-bold">Add a New Rider</div>
                <input
                  type="text"
                  value={newRiderName}
                  onChange={(e) => setNewRiderName(e.target.value)}
                  placeholder="Rider full name"
                  className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newRiderPhone}
                    onChange={(e) => setNewRiderPhone(e.target.value)}
                    placeholder="Phone number"
                    className="min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={newRiderPlate}
                    onChange={(e) => setNewRiderPlate(e.target.value)}
                    placeholder="Bike plate"
                    className="min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-[12px] bg-[#12162A] dark:bg-white text-white dark:text-[#12162A] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  Add Rider
                </button>
              </form>

              <div className="space-y-2">
                {riders.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] p-3.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354] flex items-center justify-center">
                        <Bike className="h-5 w-5 text-[#F26522]" strokeWidth={2} />
                      </div>
                      <div>
                        <div className="text-sm font-bold">{r.name}</div>
                        <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                          {r.bikePlate} · {r.phone}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleRiderOnline(r.id)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          r.online
                            ? "bg-[#12805C] text-white"
                            : "bg-[#D5D9E8] text-[#434B6E]"
                        }`}
                      >
                        {r.online ? "Online" : "Off"}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRider(r.id)}
                        className="h-9 w-9 rounded-[10px] bg-[#C8232C]/10 text-[#C8232C] flex items-center justify-center"
                        aria-label={`Remove ${r.name}`}
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2} />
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
