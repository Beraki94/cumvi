"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  MessageCircle,
  Play,
  ShoppingBag,
} from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";
import { MOCK_PACKING_PHOTOS } from "@/lib/mock-photos";
import type { Tenant } from "@/lib/types";

type CatalogTab = "All" | "New Arrivals" | "Video/Photo" | "Batch Order";

export function MarketMerchantStorefront({ tenant }: { tenant: Tenant }) {
  const router = useRouter();
  const { addWaybill } = useCumvi();

  const [activeTab, setActiveTab] = useState<CatalogTab>("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [whatsappSent, setWhatsappSent] = useState(false);

  const items = useMemo(() => tenant.catalogItems ?? [], [tenant.catalogItems]);

  const filteredItems = useMemo(() => {
    if (activeTab === "All") return items;
    return items.filter((item) => item.category === activeTab);
  }, [items, activeTab]);

  const selectedTotal = useMemo(() => {
    return items
      .filter((i) => selectedIds.includes(i.id))
      .reduce((sum, i) => sum + i.wholesalePriceNgn, 0);
  }, [items, selectedIds]);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handlePayNow = () => {
    const picked = items.filter((i) => selectedIds.includes(i.id));
    const chosen = picked.length ? picked : items.slice(0, 1);
    const total = chosen.reduce((sum, i) => sum + i.wholesalePriceNgn, 0) || 48500;
    const summary = chosen.map((i) => i.title).join(", ");
    const code = `CMV-ST-${Math.floor(1000 + Math.random() * 9000)}`;

    addWaybill({
      code,
      bagQrCode: `BAG-${code.slice(-4)}`,
      tenantSlug: tenant.slug,
      sellerName: tenant.name,
      sellerPhone: "+234 805 612 9082",
      sellerAccountLabel: `GTBank •• 8821 (${tenant.name})`,
      buyerName: "Store Customer",
      buyerPhone: "+234 806 310 5542",
      pickupLocation: tenant.marketLocation,
      dropoffLocation: "Lagos Delivery Address",
      itemSummary: summary,
      itemValueNgn: total,
      deliveryFeeNgn: 3000,
      porterFeeNgn: 0,
      platformFeeNgn: 100,
      isOverflowJob: false,
      handoffPin: String(Math.floor(1000 + Math.random() * 9000)),
      gateReleasePin: String(Math.floor(1000 + Math.random() * 9000)),
      expiryTimeLabel: "5:30 PM Today",
      expiryMinutesLeft: 90,
      packingPhotoUrl: MOCK_PACKING_PHOTOS.baleFashion,
      status: "pending_pickup",
      distanceToDropoffMeters: 350,
      paidRemotely: false,
      paymentSettled: false,
      createdAt: "Just now",
      custodyTimeline: [
        {
          id: `st-${Date.now()}`,
          stage: "Order Placed with Seller",
          actorName: tenant.name,
          actorRole: "merchant",
          timestamp: "Just now",
          gpsLabel: tenant.marketLocation,
          note: `${summary} ordered from ${tenant.name}.`,
          completed: true,
        },
      ],
    });
    router.push(`/track/${code}`);
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {(["All", "New Arrivals", "Video/Photo", "Batch Order"] as CatalogTab[]).map(
          (tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeTab === tab
                  ? "text-white shadow-sm"
                  : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/20"
              }`}
              style={
                activeTab === tab
                  ? { backgroundColor: "var(--brand-primary)" }
                  : undefined
              }
            >
              {tab}
            </button>
          )
        )}
      </div>

      {/* Clean 2-Column Product Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl bg-[#F1F5F9] dark:bg-white/5 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
          No products in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filteredItems.map((item) => {
            const selected = selectedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`rounded-2xl border overflow-hidden bg-white dark:bg-white/5 flex flex-col justify-between transition ${
                  selected
                    ? "border-[#FF5A1F] ring-2 ring-[#FF5A1F]/25"
                    : "border-slate-200 dark:border-white/10"
                }`}
              >
                <div className="relative bg-slate-50 dark:bg-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-28 object-cover"
                  />
                  {item.hasVideo && (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-white">
                      <Play className="h-2.5 w-2.5 fill-white" />
                      Video
                    </span>
                  )}
                  <span className="absolute bottom-2 right-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#0F172A]">
                    Min {item.moq}
                  </span>
                </div>

                <div className="p-2.5 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-bold text-[#0F172A] dark:text-white line-clamp-2 leading-snug">
                      {item.title}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.stockLabel}
                    </div>
                  </div>

                  <div className="pt-1 flex items-center justify-between gap-1">
                    <div>
                      <div
                        className="text-sm font-extrabold"
                        style={{ color: "var(--brand-accent)" }}
                      >
                        {formatNgn(item.wholesalePriceNgn)}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        /{item.unitLabel}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                        selected
                          ? "bg-[#FF5A1F] text-[#0F172A]"
                          : "bg-slate-100 dark:bg-white/10 text-[#0F172A] dark:text-white hover:bg-slate-200 dark:hover:bg-white/20"
                      }`}
                    >
                      {selected ? "Selected" : "+ Add"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {whatsappSent && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            WhatsApp chat opened with {tenant.name} ({tenant.marketLocation}).
          </span>
        </div>
      )}

      {/* Persistent Buyer Bar: Order on WhatsApp | Pay Now */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-200 dark:border-white/10 px-4 py-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setWhatsappSent(true)}
          className="flex-1 rounded-full bg-emerald-600 hover:bg-emerald-700 py-2.5 px-3 text-xs font-extrabold text-white flex items-center justify-center gap-1.5 transition"
        >
          <MessageCircle className="h-4 w-4" />
          Order on WhatsApp
        </button>
        <button
          type="button"
          onClick={handlePayNow}
          className="flex-1 rounded-full py-2.5 px-3 text-xs font-extrabold text-white flex items-center justify-center gap-1.5 shadow transition hover:brightness-110"
          style={{ backgroundColor: "var(--brand-accent)" }}
        >
          <ShoppingBag className="h-4 w-4" />
          {selectedTotal > 0 ? `Pay ${formatNgn(selectedTotal)}` : "Pay Now"}
        </button>
      </div>
    </div>
  );
}
