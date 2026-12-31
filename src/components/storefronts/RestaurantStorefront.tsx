"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Coins,
  MapPin,
  Minus,
  Plus,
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
      sellerAccountLabel: `GTBank •• 2201 (${tenant.name})`,
      buyerName: "Walk-In / Mobile Buyer",
      buyerPhone: "+234 812 001 9920",
      pickupLocation: tenant.marketLocation,
      dropoffLocation:
        orderMode === "pickup" ? "Pickup Counter" : "Trade Fair Plaza",
      itemSummary: `${cartSummary.count}x Food & Drinks (${
        orderMode === "pickup" ? "Pickup" : "Delivery"
      })`,
      itemValueNgn: cartSummary.total,
      deliveryFeeNgn: deliveryFee,
      porterFeeNgn: 0,
      platformFeeNgn: 50,
      isOverflowJob: false,
      handoffPin: "2468",
      gateReleasePin: "5182",
      expiryTimeLabel: "Ready in 10 mins",
      expiryMinutesLeft: 30,
      packingPhotoUrl: allItems[0]?.imageUrl ?? "",
      status: "pending_pickup",
      distanceToDropoffMeters: tenant.distanceMeters ?? 124,
      paidRemotely: false,
      paymentSettled: false,
      createdAt: "Just now",
      custodyTimeline: [
        {
          id: `fd-ev-${Date.now()}`,
          stage: "Order Sent to Kitchen",
          actorName: tenant.name,
          actorRole: "merchant",
          timestamp: "Just now",
          gpsLabel: tenant.distanceLabel ?? "124m away",
          note: "Preparing your order now.",
          completed: true,
        },
      ],
    });
    router.push(`/track/${code}`);
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Distance & Pickup/Delivery Switch */}
      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <MapPin className="h-3.5 w-3.5 text-[#F26522]" />
          {tenant.distanceLabel ?? "124m away"}
        </span>
        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
          Open now
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 rounded-[12px] bg-[#EEF0F6] dark:bg-white/10 p-1">
        <button
          type="button"
          onClick={() => setOrderMode("pickup")}
          className={`rounded-[10px] py-2.5 text-xs font-bold transition ${
            orderMode === "pickup"
              ? "bg-white dark:bg-[#12162A] text-[#12162A] dark:text-white shadow-sm"
              : "text-[#5C6588] dark:text-[#9AA2C0]"
          }`}
        >
          Skip-the-Line Pickup
        </button>
        <button
          type="button"
          onClick={() => setOrderMode("delivery")}
          className={`rounded-[10px] py-2.5 text-xs font-bold transition ${
            orderMode === "delivery"
              ? "bg-white dark:bg-[#12162A] text-[#12162A] dark:text-white shadow-sm"
              : "text-[#5C6588] dark:text-[#9AA2C0]"
          }`}
        >
          Shop Delivery (₦1,200)
        </button>
      </div>

      {/* Group Order + Points Row */}
      <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#F8FAFC] dark:bg-[#161F33] px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setGroupOrderOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#12162A] dark:text-white hover:text-[#F26522]"
        >
          <Users className="h-4 w-4 text-[#F26522]" />
          <span>Group Order</span>
        </button>

        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <Coins className="h-4 w-4 text-amber-500" />
          <span>{tenant.loyaltyCoins ?? 180} pts</span>
        </div>
      </div>

      {groupOrderOpen && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
          <span>Share link: cumvi.com/app/{tenant.slug}?group=882</span>
          <CheckCircle2 className="h-4 w-4 shrink-0" />
        </div>
      )}

      {/* Clean Left Sidebar + Right Food Menu */}
      <div className="grid grid-cols-12 gap-3 items-start">
        <aside className="col-span-4 sticky top-14 rounded-2xl bg-[#F8FAFC] dark:bg-[#161F33] p-1.5 space-y-1">
          {categories.map((cat) => {
            const active = cat.id === activeCategory?.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCatId(cat.id)}
                className={`w-full rounded-xl px-2.5 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? "bg-white dark:bg-[#12162A] text-[#12162A] dark:text-white shadow-sm"
                    : "text-[#5C6588] dark:text-[#9AA2C0]"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </aside>

        <div className="col-span-8 space-y-2.5">
          {activeCategory?.items.map((item) => {
            const qty = cart[item.id] ?? 0;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#F8FAFC] dark:bg-[#161F33] p-3 flex gap-3 items-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-16 w-16 rounded-xl object-cover shrink-0 bg-white dark:bg-white/10"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-bold truncate">
                    {item.name}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                    {item.description}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[13px] font-bold tabular-nums">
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
                          className="h-6 w-6 rounded-full bg-white dark:bg-white/15 flex items-center justify-center"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-bold w-4 text-center">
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

      {cartSummary.count > 0 && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-[#12162A] text-white px-5 py-3.5 flex items-center justify-between shadow-2xl">
          <div>
            <div className="text-sm font-bold tabular-nums">
              {cartSummary.count} items · {formatNgn(cartSummary.total)}
            </div>
            <div className="text-[11px] text-[#9AA2C0]">
              Instant pay on delivery or pickup
            </div>
          </div>
          <button
            type="button"
            onClick={handleCheckout}
            className="min-h-[44px] rounded-[12px] bg-[#F26522] px-5 text-xs font-bold text-[#12162A] hover:brightness-105 transition"
          >
            Order Now
          </button>
        </div>
      )}
    </div>
  );
}
