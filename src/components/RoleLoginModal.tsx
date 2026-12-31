"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bike,
  CheckCircle2,
  ChevronRight,
  Phone,
  ShoppingBag,
  Store,
  Truck,
  X,
} from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";
import { createLogoBadgeSvg } from "@/lib/mock-photos";

interface RoleLoginModalProps {
  open: boolean;
  onClose: () => void;
}

type AccountType = "buyer" | "seller" | "logistics" | "rider";

const ACCOUNT_CHOICES: {
  id: AccountType;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  {
    id: "buyer",
    title: "Buyer",
    subtitle: "Order, track & pay on delivery",
    icon: ShoppingBag,
  },
  {
    id: "seller",
    title: "Market Seller",
    subtitle: "Send goods & receive instant pay",
    icon: Store,
  },
  {
    id: "logistics",
    title: "Delivery Company",
    subtitle: "Manage dispatch & riders",
    icon: Truck,
  },
  {
    id: "rider",
    title: "Rider / Driver",
    subtitle: "Pick up & deliver parcels",
    icon: Bike,
  },
];

export function RoleLoginModal({ open, onClose }: RoleLoginModalProps) {
  const router = useRouter();
  const { addTenant } = useCumvi();

  const [tab, setTab] = useState<"signin" | "register">("signin");

  const [phone, setPhone] = useState("+234 803 ");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [signInError, setSignInError] = useState<string | null>(null);

  const [regStep, setRegStep] = useState<1 | 2>(1);
  const [accountType, setAccountType] = useState<AccountType>("seller");
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [marketArea, setMarketArea] = useState("Trade Fair, Lagos");
  const [payoutAccount, setPayoutAccount] = useState("");
  const [bikePlate, setBikePlate] = useState("");
  const [guarantorPhone, setGuarantorPhone] = useState("");

  if (!open) return null;

  const routeForRole = (role: AccountType) => {
    onClose();
    if (role === "seller") router.push("/seller");
    else if (role === "logistics") router.push("/logistics");
    else if (role === "rider") router.push("/rider");
    else router.push("/");
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.replace(/\D/g, "").length < 8) {
      setSignInError("Please enter a valid Nigerian phone number.");
      return;
    }
    setSignInError(null);
    setOtpSent(true);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length < 4) {
      setSignInError("Enter the 4-digit code (Demo: 1234).");
      return;
    }
    setSignInError(null);
    routeForRole("buyer");
  };

  const handleCompleteRegistration = (e: React.FormEvent) => {
    e.preventDefault();

    if (accountType === "seller" || accountType === "logistics") {
      const name = businessName.trim() || fullName.trim() || "My Business";
      const slug =
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || `spot-${Date.now()}`;

      const initials = name
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

      addTenant({
        id: `ten-${Date.now()}`,
        slug,
        name,
        vertical_type:
          accountType === "seller" ? "market_merchant" : "logistics",
        tagline:
          accountType === "seller"
            ? `${marketArea} Seller`
            : `${marketArea} Dispatch`,
        logoUrl: createLogoBadgeSvg(initials || "CV", "#12162A", "#F26522"),
        iconBg: "#12162A",
        theme: {
          primary: "#12162A",
          accent: "#F26522",
          surface: "#EEF0F6",
          text: "#12162A",
          contrastRatio: 17.8,
        },
        marketLocation: marketArea,
        areaTags: [marketArea, "Lagos"],
        onlineRiders: accountType === "logistics" ? 4 : undefined,
        can_dispatch_goods: accountType === "seller",
        has_public_storefront: false,
        isVerified: true,
        statusBadge: accountType === "seller" ? "Store" : "Online",
      });
    }

    routeForRole(accountType);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-[20px] sm:rounded-[16px] bg-white dark:bg-[#12162A] text-[#12162A] dark:text-white border border-[#D5D9E8] dark:border-[#2C3354] p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">
              {tab === "signin" ? "Sign In to Cumvi" : "Create Account"}
            </h2>
            <p className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
              {tab === "signin"
                ? "Enter your phone number to continue"
                : regStep === 1
                ? "Select your account type"
                : "Enter your details to get started"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-10 w-10 rounded-[12px] bg-[#EEF0F6] dark:bg-[#2C3354] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-[12px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 p-1">
          <button
            type="button"
            onClick={() => {
              setTab("signin");
              setSignInError(null);
            }}
            className={`rounded-[10px] py-2.5 text-xs font-bold transition ${
              tab === "signin"
                ? "bg-white dark:bg-[#12162A] text-[#12162A] dark:text-white shadow-sm"
                : "text-[#5C6588] dark:text-[#9AA2C0]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setRegStep(1);
            }}
            className={`rounded-[10px] py-2.5 text-xs font-bold transition ${
              tab === "register"
                ? "bg-white dark:bg-[#12162A] text-[#12162A] dark:text-white shadow-sm"
                : "text-[#5C6588] dark:text-[#9AA2C0]"
            }`}
          >
            Get a Spot
          </button>
        </div>

        {tab === "signin" ? (
          <div className="space-y-4">
            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#434B6E] dark:text-[#D5D9E8] mb-1.5">
                    Phone number
                  </label>
                  <div className="relative">
                    <Phone
                      className="h-4 w-4 text-[#5C6588] absolute left-3.5 top-1/2 -translate-y-1/2"
                      strokeWidth={2}
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0800 000 0000"
                      className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] pl-10 pr-3 text-sm font-medium focus:outline-none focus:border-[#F26522]"
                    />
                  </div>
                </div>
                {signInError && (
                  <p className="text-xs text-[#C8232C] font-semibold">
                    {signInError}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-[12px] bg-[#F26522] text-sm font-bold text-[#12162A] hover:brightness-105 transition"
                >
                  Continue
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                <div className="rounded-[12px] bg-[#E7F6F5] dark:bg-[#12805C]/20 px-3.5 py-2.5 text-xs text-[#053334] dark:text-[#C9E9DC] flex items-center gap-2">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#12805C]"
                    strokeWidth={2}
                  />
                  <span>Code sent to {phone} (Demo: 1234)</span>
                </div>
                <input
                  type="text"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="• • • •"
                  className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-center text-base font-mono font-bold tracking-[0.4em] focus:outline-none focus:border-[#F26522]"
                />
                {signInError && (
                  <p className="text-xs text-[#C8232C] font-semibold">
                    {signInError}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="min-h-[48px] rounded-[12px] border border-[#12162A] dark:border-[#D5D9E8] px-4 text-xs font-bold"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[48px] rounded-[12px] bg-[#F26522] text-sm font-bold text-[#12162A]"
                  >
                    Verify &amp; Sign In
                  </button>
                </div>
              </form>
            )}

            <div className="pt-3 border-t border-[#EEF0F6] dark:border-[#2C3354]">
              <div className="text-[11px] font-medium text-[#5C6588] dark:text-[#9AA2C0] mb-2 text-center">
                Preview account view
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {ACCOUNT_CHOICES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => routeForRole(c.id)}
                    className="min-h-[40px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 hover:border-[#F26522] border border-transparent py-2 px-1 text-xs font-bold transition"
                  >
                    {c.title.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : regStep === 1 ? (
          <div className="space-y-2">
            {ACCOUNT_CHOICES.map((choice) => {
              const Icon = choice.icon;
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => {
                    setAccountType(choice.id);
                    setRegStep(2);
                  }}
                  className="w-full min-h-[56px] flex items-center justify-between gap-3 rounded-[16px] border border-[#D5D9E8] dark:border-[#2C3354] bg-[#EEF0F6]/60 dark:bg-[#2C3354]/40 hover:border-[#F26522] p-3.5 text-left transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-[12px] bg-[#12162A] text-white flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5 text-[#F26522]" strokeWidth={2} />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{choice.title}</div>
                      <div className="text-xs text-[#5C6588] dark:text-[#9AA2C0]">
                        {choice.subtitle}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#5C6588]" strokeWidth={2} />
                </button>
              );
            })}
          </div>
        ) : (
          <form onSubmit={handleCompleteRegistration} className="space-y-3">
            <button
              type="button"
              onClick={() => setRegStep(1)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#5C6588] dark:text-[#9AA2C0] hover:text-[#F26522]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
              Change account type
            </button>

            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3.5 text-sm"
            />

            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone number (+234...)"
              className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3.5 text-sm"
            />

            {(accountType === "seller" || accountType === "logistics") && (
              <>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder={
                    accountType === "seller"
                      ? "Shop / business name"
                      : "Logistics company name"
                  }
                  className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3.5 text-sm"
                />
                <input
                  type="text"
                  value={payoutAccount}
                  onChange={(e) => setPayoutAccount(e.target.value)}
                  placeholder="Bank / OPay payout account"
                  className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3.5 text-sm"
                />
              </>
            )}

            {accountType === "rider" && (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={bikePlate}
                  onChange={(e) => setBikePlate(e.target.value)}
                  placeholder="Bike plate"
                  className="min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm font-mono"
                />
                <input
                  type="tel"
                  required
                  value={guarantorPhone}
                  onChange={(e) => setGuarantorPhone(e.target.value)}
                  placeholder="Guarantor phone"
                  className="min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3 text-sm"
                />
              </div>
            )}

            <input
              type="text"
              value={marketArea}
              onChange={(e) => setMarketArea(e.target.value)}
              placeholder="Market or city (e.g. Trade Fair, Lagos)"
              className="w-full min-h-[48px] rounded-[10px] bg-[#EEF0F6] dark:bg-[#2C3354]/60 border border-[#D5D9E8] dark:border-[#434B6E] px-3.5 text-sm"
            />

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-[12px] bg-[#F26522] text-sm font-bold text-[#12162A] hover:brightness-105 transition"
            >
              {accountType === "buyer"
                ? "Start Using Cumvi"
                : "Create My Spot & Continue"}
            </button>

            {(accountType === "seller" || accountType === "logistics") && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  router.push("/onboarding/brand");
                }}
                className="w-full text-xs font-semibold text-[#5C6588] dark:text-[#9AA2C0] hover:text-[#F26522] pt-1"
              >
                Upload logo &amp; customize colors →
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
