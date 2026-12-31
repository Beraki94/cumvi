"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Coins,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Truck,
  Users,
} from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";
import type { Tenant } from "@/lib/types";

export function RestaurantStorefront({ tenant }: { tenant: Tenant }) {
  const router = useRouter();
  const { addWaybill } = useCumvi();

  const categories = useMemo(
    () => tenant.menuCategories ?? [],
    [tenant.menuCategories]
  );
  const [activeCatId, setActiveCatId] = useState(categories[0]?.id ?? "");
  const [orderMode, setOrderMode] = useState<"pickup" | "delivery">("pickup");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [groupOrderOpen, setGroupOrderOpen] = useState(false);

  const allItems = useMemo(
    () => categories.flatMap((c) => c.items),
    [categories]
  );

  const activeCategory =
    categories.find((c) => c.id === activeCatId) ?? categories[0];

  const cartSummary = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const [id, qty] of Object.entries(cart)) {
      const item = allItems.find((i) => i.id === id);
      if (item && qty > 0) {
        count += qty;
        total += item.priceNgn * qty;
      }
    }
    return { count, total };
  }, [cart, allItems]);

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleCheckout = () => {
    const code = `CMV-FD-${Math.floor(1000 + Math.random() * 9000)}`;
    const deliveryFee = orderMode === "delivery" ? 1200 : 0;
    addWaybill({
      code,
      bagQrCode: `BAG-${code.slice(-4)}`,
      tenantSlug: tenant.slug,
      sellerName: tenant.name,
      sellerPhone: "+234 805 112 3400",
      sellerAccountLabel: "GTBank •• 2201 (Zobo & Suya)",
      buyerName: "Walk-In / Mobile Buyer",
      buyerPhone: "+234 812 001 9920",
      pickupLocation: tenant.marketLocation,
      dropoffLocation:
        orderMode === "pickup" ? "Skip-the-Line Counter" : "Trade Fair Plaza",
      itemSummary: `${cartSummary.count}x Food & Drinks (${
        orderMode === "pickup" ? "Skip-the-Line" : "Delivery"
      })`,
      itemValueNgn: cartSummary.total,
      deliveryFeeNgn: deliveryFee,
      porterFeeNgn: 0,
      platformFeeNgn: 50,
      isOverflowJob: false,
      handoffPin: "2468",
      gateReleasePin: "5182",
      expiryTimeLabel: "30 mins fresh",
      expiryMinutesLeft: 30,
      packingPhotoUrl: allItems[0]?.imageUrl ?? "",
      status: "funds_held",
      distanceToDropoffMeters: tenant.distanceMeters ?? 124,
      paidRemotely: false,
      paymentSettled: false,
      createdAt: "Just now",
      custodyTimeline: [
        {
          id: `fd-ev-${Date.now()}`,
          stage: "1. Escrow Held — Kitchen Preparing Order",
          actorName: tenant.name,
          actorRole: "merchant",
          timestamp: "Just now",
          gpsLabel: tenant.distanceLabel ?? "124m away",
          note: `${orderMode.toUpperCase()} order placed via Cumvi Food template.`,
          completed: true,
        },
      ],
    });
    router.push(`/track/${code}`);
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Top GPS Branch Distance Header */}
      <div className="rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 px-3.5 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A] dark:text-white">
          <MapPin className="h-4 w-4 text-[#FF5A1F]" />
          <span>{tenant.distanceLabel ?? "Straight-line distance: 124m"}</span>
        </div>
        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
          Open Now
        </span>
      </div>

      {/* Skip-the-Line Pickup vs Delivery Split Hero Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setOrderMode("pickup")}
          className={`rounded-2xl p-3.5 text-left border transition ${
            orderMode === "pickup"
              ? "text-white shadow-md border-transparent"
              : "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-[#0F172A] dark:text-white"
          }`}
          style={
            orderMode === "pickup"
              ? { backgroundColor: "var(--brand-primary)" }
              : undefined
          }
        >
          <ShoppingBag className="h-5 w-5 mb-1.5" />
          <div className="text-xs font-extrabold">Skip-the-Line Pickup</div>
          <div
            className={`text-[10px] mt-0.5 ${
              orderMode === "pickup" ? "text-white/80" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            Ready in 8 mins • ₦0 delivery
          </div>
        </button>

        <button
          type="button"
          onClick={() => setOrderMode("delivery")}
          className={`rounded-2xl p-3.5 text-left border transition ${
            orderMode === "delivery"
              ? "text-white shadow-md border-transparent"
              : "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-[#0F172A] dark:text-white"
          }`}
          style={
            orderMode === "delivery"
              ? { backgroundColor: "var(--brand-accent)" }
              : undefined
          }
        >
          <Truck className="h-5 w-5 mb-1.5" />
          <div className="text-xs font-extrabold">Shop Floor Delivery</div>
          <div
            className={`text-[10px] mt-0.5 ${
              orderMode === "delivery" ? "text-white/85" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            Market rider • ₦1,200 flat
          </div>
        </button>
      </div>

      {/* Group Order (拼单) + Loyalty Coins Bar */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setGroupOrderOpen((v) => !v)}
          className="rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-400/25 px-3 py-2 flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4 text-amber-700 dark:text-amber-400" />
            <span className="text-[11px] font-extrabold text-amber-950 dark:text-amber-200">
              Group Order (拼单)
            </span>
          </div>
          <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300">Invite</span>
        </button>

        <div className="rounded-xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 px-3 py-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Coins className="h-4 w-4 text-[#FF5A1F]" />
            <span className="text-[11px] font-extrabold text-[#0F172A] dark:text-white">
              {tenant.loyaltyCoins ?? 180} Coins
            </span>
          </div>
          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            Free Drink @ 250
          </span>
        </div>
      </div>

      {groupOrderOpen && (
        <div className="rounded-2xl bg-[#0F172A] text-white p-3.5 text-xs flex items-center justify-between gap-2">
          <div>
            <div className="font-bold flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#FF5A1F]" />
              Group Cart Link Ready (Split with Shop Neighbours)
            </div>
            <div className="text-[11px] text-slate-400 font-mono mt-0.5">
              cumvi.com/app/{tenant.slug}?group=TF-882
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 text-emerald-300 px-2.5 py-1 text-[10px] font-bold">
            <CheckCircle2 className="h-3 w-3" />
            Active
          </span>
        </div>
      )}

      {/* Mixue / Luckin / Tastien Layout: Sticky Left Category Sidebar + Right + Quick-Add Menu */}
      <div className="grid grid-cols-12 gap-2.5 items-start">
        {/* Left Category Sidebar */}
        <aside className="col-span-4 sticky top-14 rounded-2xl bg-[#F1F5F9] dark:bg-white/5 p-1.5 space-y-1 border border-slate-200 dark:border-white/10">
          {categories.map((cat) => {
            const active = cat.id === activeCategory?.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCatId(cat.id)}
                className={`w-full rounded-xl px-2.5 py-2.5 text-left text-[11px] font-bold transition ${
                  active
                    ? "bg-white dark:bg-white/15 text-[#0F172A] dark:text-white shadow-sm border-l-4"
                    : "text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10"
                }`}
                style={
                  active ? { borderLeftColor: "var(--brand-accent)" } : undefined
                }
              >
                {cat.name}
              </button>
            );
          })}
        </aside>

        {/* Right Quick-Add Menu */}
        <div className="col-span-8 space-y-2.5">
          {activeCategory?.items.map((item) => {
            const qty = cart[item.id] ?? 0;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-2.5 flex gap-2.5 items-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-16 w-16 rounded-xl object-cover shrink-0 bg-slate-100"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold text-[#0F172A] dark:text-white truncate">
                      {item.name}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                    {item.description}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#0F172A] dark:text-[#FF5A1F]">
                      {formatNgn(item.priceNgn)}
                    </span>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="h-7 w-7 rounded-full text-white flex items-center justify-center shadow-sm hover:brightness-110 transition"
                        style={{ backgroundColor: "var(--brand-accent)" }}
                        aria-label={`Add ${item.name}`}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          className="h-6 w-6 rounded-full bg-slate-100 dark:bg-white/10 text-[#0F172A] dark:text-white flex items-center justify-center"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-extrabold text-[#0F172A] dark:text-white w-4 text-center">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          className="h-6 w-6 rounded-full text-white flex items-center justify-center"
                          style={{ backgroundColor: "var(--brand-accent)" }}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Persistent Checkout Bar */}
      {cartSummary.count > 0 && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-[#0F172A] text-white px-4 py-3 flex items-center justify-between border-t border-white/10 shadow-2xl">
          <div>
            <div className="text-xs font-extrabold">
              {cartSummary.count} items • {formatNgn(cartSummary.total)}
            </div>
            <div className="text-[10px] text-slate-400">
              Held in Cumvi Escrow until handed over
            </div>
          </div>
          <button
            type="button"
            onClick={handleCheckout}
            className="rounded-full bg-[#FF5A1F] px-5 py-2.5 text-xs font-extrabold text-[#0F172A] hover:brightness-110 transition"
          >
            Pay &amp; Track
          </button>
        </div>
      )}
    </div>
  );
}
