"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  Eye,
  Lock,
  MessageCircle,
  PackagePlus,
  Play,
  QrCode,
  Send,
  ShoppingBag,
  Users,
} from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";
import type { Tenant } from "@/lib/types";

type CatalogTab = "All" | "New Arrivals" | "Video/Photo" | "Batch Order";

export function MarketMerchantStorefront({ tenant }: { tenant: Tenant }) {
  const router = useRouter();
  const { updateTenant } = useCumvi();
  const [activeTab, setActiveTab] = useState<CatalogTab>("All");
  const [batchIds, setBatchIds] = useState<string[]>([]);
  const [whatsappNotice, setWhatsappNotice] = useState(false);

  const hasCatalog = Boolean(tenant.has_public_storefront);
  const filteredItems = useMemo(() => {
    const list = tenant.catalogItems ?? [];
    if (activeTab === "All") return list;
    return list.filter((item) => item.category === activeTab);
  }, [tenant.catalogItems, activeTab]);

  const toggleBatchItem = (id: string) => {
    setBatchIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Strict Privacy Banner */}
      <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-400/25 p-3 flex items-start gap-2.5">
        <Lock className="h-4 w-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-[11px] text-amber-900 dark:text-amber-200 leading-snug">
          <strong>Private Seller Link Only:</strong> Market sellers are hidden
          from Cumvi public search. Only buyers with this link or QR bag can
          access your spot.
        </div>
      </div>

      {/* Storefront Mode Switch (Defaults to Quick-Send, optional 1688 Catalog) */}
      <div className="rounded-2xl bg-[#F1F5F9] dark:bg-white/5 border border-slate-200 dark:border-white/10 p-3.5 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold text-[#0F172A] dark:text-white flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5 text-[#FF5A1F]" />
            Visual Wholesale Catalog (XSY / 1688)
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
            {hasCatalog
              ? "has_public_storefront = true (2-Column Grid)"
              : "has_public_storefront = false (15s Quick-Send Default)"}
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            updateTenant(tenant.slug, { has_public_storefront: !hasCatalog })
          }
          className={`relative h-7 w-12 rounded-full transition shrink-0 ${
            hasCatalog ? "bg-[#FF5A1F]" : "bg-slate-400"
          }`}
          aria-label="Toggle visual wholesale catalog"
        >
          <span
            className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
              hasCatalog ? "left-6" : "left-1"
            }`}
          />
        </button>
      </div>

      {!hasCatalog ? (
        /* Default 15-Second Quick-Send Waybill Mode */
        <div className="rounded-3xl bg-[#0F172A] text-white p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5A1F]/20 text-[#FF5A1F] px-3 py-1 text-[11px] font-bold">
              <Clock className="h-3.5 w-3.5" />
              15-Second Quick-Send Mode
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              can_dispatch_goods = true
            </span>
          </div>

          <div>
            <h2 className="text-lg font-extrabold">
              Seal Bag, Snap Proof &amp; Summon Porter
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              No catalog setup needed. Scan a Cumvi QR bag, snap the open-bag
              photo before sealing, set market closing-hour expiry, and send.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
              <QrCode className="h-5 w-5 text-[#FF5A1F] mx-auto mb-1" />
              <div className="text-[11px] font-bold">1. QR Bag</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
              <PackagePlus className="h-5 w-5 text-emerald-400 mx-auto mb-1" />
              <div className="text-[11px] font-bold">2. Open Photo</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
              <Users className="h-5 w-5 text-sky-400 mx-auto mb-1" />
              <div className="text-[11px] font-bold">3. Porter/Rider</div>
            </div>
          </div>

          <Link
            href="/merchant/dispatch"
            className="w-full rounded-full bg-[#FF5A1F] py-3.5 text-xs font-extrabold text-[#0F172A] hover:brightness-110 transition flex items-center justify-center gap-2 shadow-lg"
          >
            <Send className="h-4 w-4" />
            Launch 15-Second Quick-Send Waybill
          </Link>
        </div>
      ) : (
        /* Optional 2-Column Visual Wholesale Catalog (XSY Phone / 1688 mobile layout) */
        <div className="space-y-3">
          {/* Tabs: All | New Arrivals | Video/Photo | Batch Order */}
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

          {/* 2-Column Wholesale Grid */}
          <div className="grid grid-cols-2 gap-3">
            {filteredItems.map((item) => {
              const selected = batchIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border overflow-hidden bg-white dark:bg-white/5 flex flex-col justify-between transition ${
                    selected
                      ? "border-[#FF5A1F] ring-2 ring-[#FF5A1F]/20"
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
                    <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#0F172A]">
                      MOQ {item.moq}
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
                        onClick={() => toggleBatchItem(item.id)}
                        className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                          selected
                            ? "bg-[#FF5A1F] text-[#0F172A]"
                            : "bg-slate-100 dark:bg-white/10 text-[#0F172A] dark:text-white hover:bg-slate-200 dark:hover:bg-white/20"
                        }`}
                      >
                        {selected ? "Added" : "+ Batch"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {whatsappNotice && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
              WhatsApp Seller Bridge opened for {tenant.name} (private market
              negotiation + escrow link).
            </div>
          )}

          {/* Persistent Bottom Bar: WhatsApp Chat & Batch Forwarding */}
          <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-200 dark:border-white/10 px-4 py-3 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setWhatsappNotice(true)}
              className="flex-1 rounded-full bg-emerald-600 hover:bg-emerald-700 py-2.5 px-4 text-xs font-extrabold text-white flex items-center justify-center gap-1.5 transition"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Chat
            </button>
            <button
              type="button"
              onClick={() => router.push("/merchant/dispatch")}
              className="flex-1 rounded-full py-2.5 px-4 text-xs font-extrabold text-white flex items-center justify-center gap-1.5 shadow transition hover:brightness-110"
              style={{ backgroundColor: "var(--brand-accent)" }}
            >
              <ShoppingBag className="h-4 w-4" />
              Batch Forwarding ({batchIds.length || 1})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
