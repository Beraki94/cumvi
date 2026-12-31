"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Camera,
  CheckCircle2,
  Copy,
  CreditCard,
  Home,
  Package,
  Plus,
  QrCode,
  Store,
  User,
  UserCheck,
  X,
} from "lucide-react";
import { CumviLogo } from "@/components/CumviLogo";
import { QrScannerModal } from "@/components/QrScannerModal";
import { RoleLoginModal } from "@/components/RoleLoginModal";
import { StatusPill } from "@/components/StatusPill";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";
import { useCumvi } from "@/lib/cumvi-store";
import { formatNgn } from "@/lib/mock-data";
import { createProductThumbSvg, MOCK_PACKING_PHOTOS } from "@/lib/mock-photos";
import type { Waybill } from "@/lib/types";

const PHOTO_PRESETS = [
  { label: "Lace / Ankara", url: MOCK_PACKING_PHOTOS.baleFashion },
  { label: "Auto Spares", url: MOCK_PACKING_PHOTOS.autoSpares },
  { label: "Accessories", url: MOCK_PACKING_PHOTOS.phoneAccessories },
];

export default function SellerDashboardPage() {
  const {
    tenants,
    porters,
    waybills,
    addWaybill,
    updateTenant,
    addCatalogProduct,
  } = useCumvi();

  const sellerTenant =
    tenants.find((t) => t.slug === "mamachika") ??
    tenants.find((t) => t.vertical_type === "market_merchant") ??
    tenants[0];

  const [navTab, setNavTab] = useState<"home" | "parcels" | "payments" | "account">("home");
  const [sendOpen, setSendOpen] = useState(false);

  // Send a parcel (15s) state
  const [bagQrCode, setBagQrCode] = useState("BAG-409");
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [dropoffLocation, setDropoffLocation] = useState("");
  const [itemSummary, setItemSummary] = useState("");
  const [podAmount, setPodAmount] = useState("24500");
  const [deliveryFee, setDeliveryFee] = useState("3500");
  const [expiryClose, setExpiryClose] = useState("5:00 PM Today");
  const [packingPhotoUrl, setPackingPhotoUrl] = useState(PHOTO_PRESETS[0].url);
  const [pickupHelper, setPickupHelper] = useState<"porter" | "rider">("rider");
  const [selectedPorterBadge, setSelectedPorterBadge] = useState(
    porters[0]?.badgeCode ?? "PORTER-TF-04"
  );
  const [porterFee, setPorterFee] = useState("1000");
  const [scannerMode, setScannerMode] = useState<"package" | "porter" | null>(null);
  const [createdWaybill, setCreatedWaybill] = useState<Waybill | null>(null);

  // My Online Store (Optional) state
  const [prodTitle, setProdTitle] = useState("");
  const [prodPrice, setProdPrice] = useState("35000");
  const [prodUnit, setProdUnit] = useState("bundle");
  const [copiedLink, setCopiedLink] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  const storeEnabled = Boolean(sellerTenant.has_public_storefront);
  const privateLink = `cumvi.com/app/${sellerTenant.slug}`;

  const paidToday = useMemo(() => {
    const settled = waybills
      .filter((w) => w.paymentSettled)
      .reduce((s, w) => s + w.itemValueNgn, 0);
    return 86500 + (settled > 11200 ? settled - 11200 : 0);
  }, [waybills]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPackingPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSendPackage = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Math.floor(409 + Math.random() * 500);
    const code = `WB-${num}`;
    const handoffPin = String(Math.floor(1000 + Math.random() * 9000));
    const gateReleasePin = String(Math.floor(1000 + Math.random() * 9000));
    const porter = porters.find((p) => p.badgeCode === selectedPorterBadge);

    const newWaybill: Waybill = {
      code,
      bagQrCode: bagQrCode.trim() || `BAG-${num}`,
      tenantSlug: sellerTenant.slug,
      sellerName: sellerTenant.name,
      sellerPhone: "+234 805 612 9082",
      sellerAccountLabel: `GTBank •• 8821 (${sellerTenant.name})`,
      buyerName: buyerName.trim() || "Customer",
      buyerPhone: buyerPhone.trim() || "+234 806 310 5542",
      pickupLocation: sellerTenant.marketLocation,
      dropoffLocation: dropoffLocation.trim() || "Lekki Phase 1",
      itemSummary: itemSummary.trim() || "1 sealed parcel",
      itemValueNgn: Number(podAmount) || 0,
      deliveryFeeNgn: Number(deliveryFee) || 0,
      porterFeeNgn: pickupHelper === "porter" ? Number(porterFee) || 0 : 0,
      platformFeeNgn: 100,
      isOverflowJob: false,
      handoffPin,
      gateReleasePin,
      expiryTimeLabel: expiryClose,
      expiryMinutesLeft: 90,
      packingPhotoUrl,
      status: pickupHelper === "porter" ? "with_porter" : "pending_pickup",
      distanceToDropoffMeters: 400,
      assignedPorter:
        pickupHelper === "porter" && porter
          ? {
              badgeCode: porter.badgeCode,
              name: porter.name,
              parkOrGate: "Market Gate Bike Bay",
              porterPaid: false,
            }
          : undefined,
      assignedRider: {
        name: "Tunde A.",
        phone: "+234 802 334 9001",
        maskedProxyPhone: "+234 700 882 4190",
        isOverflowPartner: false,
      },
      paidRemotely: false,
      paymentSettled: false,
      createdAt: "Just now",
      custodyTimeline: [
        {
          id: `sl-${Date.now()}`,
          stage: "Photo taken at packing",
          actorName: sellerTenant.name,
          actorRole: "merchant",
          timestamp: "Just now",
          gpsLabel: sellerTenant.marketLocation,
          note: `Sealed in ${bagQrCode}. Cutoff: ${expiryClose}.`,
          completed: true,
        },
      ],
    };

    addWaybill(newWaybill);
    setCreatedWaybill(newWaybill);
    setSendOpen(false);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodTitle.trim()) return;
    addCatalogProduct(sellerTenant.slug, {
      id: `cat-${Date.now()}`,
      title: prodTitle.trim(),
      category: "New Arrivals",
      wholesalePriceNgn: Number(prodPrice) || 10000,
      unitLabel: prodUnit.trim() || "piece",
      moq: 1,
      stockLabel: "Ready today",
      imageUrl: createProductThumbSvg(
        prodTitle.trim().slice(0, 12),
        sellerTenant.theme.primary,
        sellerTenant.theme.accent
      ),
    });
    setProdTitle("");
  };

  const handleCopyLink = () => {
    try {
      void navigator.clipboard.writeText(`https://${privateLink}`);
    } catch {
      // ignore
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="min-h-dvh bg-[#EEF0F6] dark:bg-[#0A0D1A] text-[#12162A] dark:text-white flex justify-center">
      <div className="w-full max-w-md min-h-dvh bg-white dark:bg-[#12162A] flex flex-col pb-24 border-x border-[#D5D9E8] dark:border-[#2C3354] shadow-xl">
        {/* Midnight Seller Top Header (Matches Brand Book Page 4) */}
        <header className="bg-[#12162A] text-white px-4 pt-4 pb-12">
          <div className="flex items-center justify-between mb-5">
            <Link href="/" aria-label="Cumvi Home">
              <CumviLogo variant="dark" height={24} />
            </Link>
            <div className="flex items-center gap-2">
              <ThemeToggleButton lightOnDark />
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="h-10 w-10 rounded-[12px] border border-white/20 bg-white/10 flex items-center justify-center"
                aria-label="Notifications & Account"
              >
                <Bell className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="text-xs font-medium text-[#9AA2C0]">
            Paid today (sample)
          </div>
          <div className="text-[36px] leading-[1.1] font-display font-extrabold tabular-nums mt-1">
            {formatNgn(paidToday)}
          </div>
        </header>

        {/* Overlapping Floating Send a Parcel Card */}
        <div className="px-4 -mt-7">
          <div className="rounded-[16px] bg-white dark:bg-[#2C3354] border border-[#D5D9E8] dark:border-[#434B6E] p-4 shadow-md flex items-center justify-between gap-3">
            <div>
              <div className="text-[16px] font-bold">Send a parcel</div>
              <div className="text-xs text-[#5C6588] dark:text-[#D5D9E8] mt-0.5">
                Rider pickup from your shop
              </div>
            </div>
            {/* ONE Orange Button on Screen with Midnight Text */}
            <button
              type="button"
              onClick={() => {
                setCreatedWaybill(null);
                setSendOpen(true);
              }}
              className="min-h-[48px] rounded-[12px] bg-[#F26522] hover:brightness-105 px-6 text-sm font-bold text-[#12162A] shrink-0 transition"
            >
              Start
            </button>
          </div>
        </div>

        <main className="px-4 pt-6 space-y-5">
          {createdWaybill && (
            <div className="rounded-[16px] bg-[#E7F6F5] dark:bg-[#12805C]/20 border border-[#C9E9DC] dark:border-[#12805C]/40 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#053334] dark:text-[#C9E9DC]">
                <CheckCircle2 className="h-4 w-4 text-[#12805C]" strokeWidth={2} />
                Waybill #{createdWaybill.code.replace("WB-", "")} ready for pickup
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#0A585A] dark:text-[#C9E9DC]">
                  Seller Pickup PIN
                </span>
                <span className="text-base font-mono font-extrabold text-[#12162A] dark:text-white">
                  {createdWaybill.handoffPin}
                </span>
              </div>
              <Link
                href={`/track/${createdWaybill.code}`}
                className="block w-full min-h-[44px] leading-[44px] rounded-[12px] bg-[#12162A] text-white text-center text-xs font-bold"
              >
                Open Buyer Link
              </Link>
            </div>
          )}

          {navTab === "home" || navTab === "parcels" ? (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-bold">
                  {navTab === "home" ? "Today" : "All Parcels"}
                </h2>
                {navTab === "home" && (
                  <button
                    type="button"
                    onClick={() => setNavTab("parcels")}
                    className="text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0] hover:text-[#F26522]"
                  >
                    See all
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {(navTab === "home" ? waybills.slice(0, 3) : waybills).map(
                  (w) => (
                    <Link
                      key={w.code}
                      href={`/track/${w.code}`}
                      className="flex items-center justify-between gap-3 rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] bg-white dark:bg-[#2C3354]/30 hover:border-[#F26522] p-3.5 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-10 w-10 rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354] flex items-center justify-center shrink-0">
                          <Package className="h-5 w-5 text-[#12162A] dark:text-white" strokeWidth={2} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold">
                            Waybill #{w.code.replace("WB-", "")}
                          </div>
                          <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0] truncate">
                            {w.dropoffLocation} ·{" "}
                            {formatNgn(w.itemValueNgn + w.deliveryFeeNgn)}
                          </div>
                        </div>
                      </div>
                      <StatusPill status={w.status} />
                    </Link>
                  )
                )}
              </div>
            </section>
          ) : navTab === "payments" ? (
            <section className="space-y-3">
              <h2 className="text-[16px] font-bold">Instant Payouts</h2>
              <div className="rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] divide-y divide-[#EEF0F6] dark:divide-[#2C3354] overflow-hidden">
                {waybills.map((w) => (
                  <div
                    key={w.code}
                    className="flex items-center justify-between px-4 py-3.5"
                  >
                    <div>
                      <div className="text-sm font-bold">
                        Waybill #{w.code.replace("WB-", "")}
                      </div>
                      <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                        {w.sellerAccountLabel}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold tabular-nums text-[#12805C] dark:text-[#6CC4C3]">
                        {formatNgn(w.itemValueNgn)}
                      </div>
                      <div className="text-[11px] text-[#5C6588] dark:text-[#9AA2C0]">
                        {w.paymentSettled ? "Credited" : "Pending delivery"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            /* Account + Optional Private Online Store */
            <section className="space-y-4">
              <div className="rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold">
                      My Online Store (Optional)
                    </div>
                    <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                      Hidden from public search. Share link with your buyers.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateTenant(sellerTenant.slug, {
                        has_public_storefront: !storeEnabled,
                      })
                    }
                    className={`relative h-7 w-12 rounded-full transition shrink-0 ${
                      storeEnabled ? "bg-[#F26522]" : "bg-[#D5D9E8]"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                        storeEnabled ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="rounded-[12px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#5C6588] dark:text-[#9AA2C0]">
                      Private Store Link
                    </div>
                    <div className="text-xs font-bold truncate">
                      {privateLink}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="h-9 rounded-[10px] bg-white dark:bg-[#12162A] px-2.5 text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Copy className="h-3 w-3" strokeWidth={2} />
                      {copiedLink ? "Copied" : "Copy"}
                    </button>
                    <Link
                      href={`/app/${sellerTenant.slug}`}
                      className="h-9 inline-flex items-center rounded-[10px] bg-[#12162A] dark:bg-white text-white dark:text-[#12162A] px-3 text-xs font-bold"
                    >
                      Open
                    </Link>
                  </div>
                </div>

                <form onSubmit={handleAddProduct} className="space-y-2.5 pt-2">
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <Store className="h-4 w-4 text-[#F26522]" strokeWidth={2} />
                    Add a product to your store
                  </div>
                  <input
                    type="text"
                    value={prodTitle}
                    onChange={(e) => setProdTitle(e.target.value)}
                    placeholder="Product name"
                    className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      placeholder="Price (₦)"
                      className="min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm font-bold"
                    />
                    <input
                      type="text"
                      value={prodUnit}
                      onChange={(e) => setProdUnit(e.target.value)}
                      placeholder="Unit (bundle)"
                      className="min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-[12px] bg-[#12162A] dark:bg-white text-white dark:text-[#12162A] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} />
                    Add Product
                  </button>
                </form>
              </div>
            </section>
          )}
        </main>

        {/* Bottom Tab Bar (Matches Brand Book Page 4: Home | Parcels | Payments | Account) */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-20 bg-white/95 dark:bg-[#12162A]/95 backdrop-blur-xl border-t border-[#D5D9E8] dark:border-[#2C3354] px-4 py-2">
          <div className="grid grid-cols-4 gap-1">
            {(
              [
                { id: "home", label: "Home", icon: Home },
                { id: "parcels", label: "Parcels", icon: Package },
                { id: "payments", label: "Payments", icon: CreditCard },
                { id: "account", label: "Account", icon: User },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = navTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setNavTab(t.id)}
                  className={`min-h-[44px] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition ${
                    active
                      ? "text-[#F26522]"
                      : "text-[#5C6588] dark:text-[#9AA2C0]"
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* 15-Second Send a Parcel Modal */}
        {sendOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-t-[20px] sm:rounded-[16px] bg-white dark:bg-[#12162A] text-[#12162A] dark:text-white border border-[#D5D9E8] dark:border-[#2C3354] p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold">Send a parcel (15s)</h2>
                  <p className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                    Snap open-bag photo before sealing
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSendOpen(false)}
                  className="h-9 w-9 rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354] flex items-center justify-center"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>

              <form onSubmit={handleSendPackage} className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={bagQrCode}
                    onChange={(e) => setBagQrCode(e.target.value)}
                    placeholder="Bag QR ID"
                    className="flex-1 min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm font-mono font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => setScannerMode("package")}
                    className="min-h-[48px] rounded-[12px] bg-[#12162A] dark:bg-[#2C3354] text-white px-3.5 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <QrCode className="h-4 w-4 text-[#F26522]" strokeWidth={2} />
                    Scan
                  </button>
                </div>

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={packingPhotoUrl}
                  alt="Open bag photo"
                  className="w-full h-32 object-cover rounded-[12px] border border-[#D5D9E8] dark:border-[#2C3354]"
                />

                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                    {PHOTO_PRESETS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setPackingPhotoUrl(p.url)}
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold border ${
                          packingPhotoUrl === p.url
                            ? "bg-[#12162A] text-white border-[#12162A]"
                            : "bg-[#EEF0F6] dark:bg-[#2C3354] text-[#434B6E] dark:text-[#D5D9E8] border-transparent"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <label className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#EEF0F6] dark:bg-[#2C3354] px-3 py-1 text-xs font-bold cursor-pointer">
                    <Camera className="h-3.5 w-3.5 text-[#F26522]" strokeWidth={2} />
                    Camera
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Buyer name"
                    className="min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="Buyer phone"
                    className="min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm"
                  />
                </div>

                <input
                  type="text"
                  value={itemSummary}
                  onChange={(e) => setItemSummary(e.target.value)}
                  placeholder="Items inside bag"
                  className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm"
                />

                <input
                  type="text"
                  value={dropoffLocation}
                  onChange={(e) => setDropoffLocation(e.target.value)}
                  placeholder="Delivery destination (e.g. Lekki Phase 1)"
                  className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm"
                />

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5C6588] mb-1">
                      Goods (₦)
                    </label>
                    <input
                      type="number"
                      value={podAmount}
                      onChange={(e) => setPodAmount(e.target.value)}
                      className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-2.5 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5C6588] mb-1">
                      Delivery (₦)
                    </label>
                    <input
                      type="number"
                      value={deliveryFee}
                      onChange={(e) => setDeliveryFee(e.target.value)}
                      className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-2.5 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5C6588] mb-1">
                      Pickup cutoff
                    </label>
                    <select
                      value={expiryClose}
                      onChange={(e) => setExpiryClose(e.target.value)}
                      className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354] border border-[#D5D9E8] dark:border-[#434B6E] px-2 text-xs font-bold"
                    >
                      <option>5:00 PM Today</option>
                      <option>5:30 PM Today</option>
                      <option>6:00 PM Today</option>
                    </select>
                  </div>
                </div>

                {/* Summon Porter or Rider */}
                <div className="rounded-[12px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <UserCheck className="h-4 w-4 text-[#F26522]" strokeWidth={2} />
                      Pickup runner
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setPickupHelper("porter")}
                        className={`rounded-[10px] px-3 py-1 text-xs font-bold ${
                          pickupHelper === "porter"
                            ? "bg-[#12162A] text-white"
                            : "bg-white dark:bg-[#12162A]/40"
                        }`}
                      >
                        Porter
                      </button>
                      <button
                        type="button"
                        onClick={() => setPickupHelper("rider")}
                        className={`rounded-[10px] px-3 py-1 text-xs font-bold ${
                          pickupHelper === "rider"
                            ? "bg-[#12162A] text-white"
                            : "bg-white dark:bg-[#12162A]/40"
                        }`}
                      >
                        Rider
                      </button>
                    </div>
                  </div>

                  {pickupHelper === "porter" && (
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedPorterBadge}
                        onChange={(e) => setSelectedPorterBadge(e.target.value)}
                        className="flex-1 min-h-[44px] rounded-[10px] bg-white dark:bg-[#12162A] px-2.5 text-xs font-bold"
                      >
                        {porters.map((p) => (
                          <option key={p.id} value={p.badgeCode}>
                            {p.name} ({p.badgeCode})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={porterFee}
                        onChange={(e) => setPorterFee(e.target.value)}
                        className="w-20 min-h-[44px] rounded-[10px] bg-white dark:bg-[#12162A] px-2 text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => setScannerMode("porter")}
                        className="h-[44px] w-[44px] rounded-[10px] bg-[#12162A] text-white flex items-center justify-center"
                        title="Scan Porter Neck Badge"
                      >
                        <QrCode className="h-4 w-4 text-[#F26522]" strokeWidth={2} />
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-[12px] bg-[#F26522] text-sm font-bold text-[#12162A]"
                >
                  Confirm &amp; Send Parcel
                </button>
              </form>
            </div>
          </div>
        )}

        <QrScannerModal
          open={scannerMode !== null}
          mode={scannerMode ?? "global"}
          onClose={() => setScannerMode(null)}
          onDetected={(val) => {
            if (scannerMode === "porter") setSelectedPorterBadge(val);
            else setBagQrCode(val);
          }}
        />
        <RoleLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    </div>
  );
}
