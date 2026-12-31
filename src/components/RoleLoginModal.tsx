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
  icon: React.ComponentType<{ className?: string }>;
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
    subtitle: "Pick up & deliver packages",
    icon: Bike,
  },
];

export function RoleLoginModal({ open, onClose }: RoleLoginModalProps) {
  const router = useRouter();
  const { addTenant } = useCumvi();

  const [tab, setTab] = useState<"signin" | "register">("signin");

  // Sign In (Phone + OTP)
  const [phone, setPhone] = useState("+234 803 ");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [signInError, setSignInError] = useState<string | null>(null);

  // Register / Claim a Spot (2-step progressive form)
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
      setSignInError("Enter the 4-digit code sent to your phone (Demo: 1234).");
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
        logoUrl: createLogoBadgeSvg(initials || "CV", "#0F172A", "#FF5A1F"),
        iconBg: "#0F172A",
        theme: {
          primary: "#0F172A",
          accent: "#FF5A1F",
          surface: "#F1F5F9",
          text: "#0F172A",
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
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white border border-slate-200 dark:border-white/15 p-5 shadow-2xl space-y-4">
        {/* Clean Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold">
              {tab === "signin" ? "Sign In to Cumvi" : "Create Account"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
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
            className="h-9 w-9 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 flex items-center justify-center"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sign In / Create Account Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F1F5F9] dark:bg-white/5 p-1">
          <button
            type="button"
            onClick={() => {
              setTab("signin");
              setSignInError(null);
            }}
            className={`rounded-xl py-2 text-xs font-extrabold transition ${
              tab === "signin"
                ? "bg-white dark:bg-white/15 text-[#0F172A] dark:text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400"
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
            className={`rounded-xl py-2 text-xs font-extrabold transition ${
              tab === "register"
                ? "bg-white dark:bg-white/15 text-[#0F172A] dark:text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400"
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
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 803 123 4567"
                      className="w-full rounded-xl bg-[#F1F5F9] dark:bg-white/10 border border-slate-200 dark:border-white/15 pl-10 pr-3 py-3 text-xs font-semibold"
                    />
                  </div>
                </div>
                {signInError && (
                  <p className="text-[11px] text-rose-500 font-semibold">
                    {signInError}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#FF5A1F] py-3 text-xs font-extrabold text-[#0F172A] shadow hover:brightness-110 transition"
                >
                  Continue
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 px-3 py-2 text-[11px] text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Code sent to {phone} (Demo code: 1234)</span>
                </div>
                <input
                  type="text"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 4-digit code"
                  className="w-full rounded-xl bg-[#F1F5F9] dark:bg-white/10 border border-slate-200 dark:border-white/15 px-3 py-3 text-center text-sm font-mono font-bold tracking-widest"
                />
                {signInError && (
                  <p className="text-[11px] text-rose-500 font-semibold">
                    {signInError}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="rounded-full border border-slate-200 dark:border-white/15 px-4 py-2.5 text-xs font-bold"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-full bg-[#FF5A1F] py-2.5 text-xs font-extrabold text-[#0F172A]"
                  >
                    Verify &amp; Sign In
                  </button>
                </div>
              </form>
            )}

            {/* Discreet Account Switcher for Preview */}
            <div className="pt-3 border-t border-slate-200 dark:border-white/10">
              <div className="text-[10px] font-semibold text-slate-400 mb-2 text-center">
                Preview account view
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {ACCOUNT_CHOICES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => routeForRole(c.id)}
                    className="rounded-xl bg-[#F1F5F9] dark:bg-white/5 hover:border-[#FF5A1F] border border-slate-200 dark:border-white/10 py-2 px-1 text-[11px] font-bold transition"
                  >
                    {c.title.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : regStep === 1 ? (
          /* Step 1: Choose Who You Are (Clean, zero feature-dump) */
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
                  className="w-full flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-[#F1F5F9] dark:bg-white/5 hover:border-[#FF5A1F] p-3.5 text-left transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#0F172A] dark:bg-white/10 text-white flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5 text-[#FF5A1F]" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold">
                        {choice.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {choice.subtitle}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>
              );
            })}
          </div>
        ) : (
          /* Step 2: Collect ONLY Information Relevant to Their Account Type */
          <form onSubmit={handleCompleteRegistration} className="space-y-3">
            <button
              type="button"
              onClick={() => setRegStep(1)}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-[#FF5A1F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Change account type
            </button>

            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full rounded-xl bg-[#F1F5F9] dark:bg-white/10 border border-slate-200 dark:border-white/15 px-3 py-2.5 text-xs"
            />

            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone number (+234...)"
              className="w-full rounded-xl bg-[#F1F5F9] dark:bg-white/10 border border-slate-200 dark:border-white/15 px-3 py-2.5 text-xs"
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
                  className="w-full rounded-xl bg-[#F1F5F9] dark:bg-white/10 border border-slate-200 dark:border-white/15 px-3 py-2.5 text-xs"
                />
                <input
                  type="text"
                  value={payoutAccount}
                  onChange={(e) => setPayoutAccount(e.target.value)}
                  placeholder="Bank / OPay payout account (e.g. OPay 803...)"
                  className="w-full rounded-xl bg-[#F1F5F9] dark:bg-white/10 border border-slate-200 dark:border-white/15 px-3 py-2.5 text-xs"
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
                  placeholder="Bike / vehicle plate"
                  className="rounded-xl bg-[#F1F5F9] dark:bg-white/10 border border-slate-200 dark:border-white/15 px-3 py-2.5 text-xs font-mono"
                />
                <input
                  type="tel"
                  required
                  value={guarantorPhone}
                  onChange={(e) => setGuarantorPhone(e.target.value)}
                  placeholder="Guarantor phone"
                  className="rounded-xl bg-[#F1F5F9] dark:bg-white/10 border border-slate-200 dark:border-white/15 px-3 py-2.5 text-xs"
                />
              </div>
            )}

            <input
              type="text"
              value={marketArea}
              onChange={(e) => setMarketArea(e.target.value)}
              placeholder="Market or city (e.g. Trade Fair, Lagos)"
              className="w-full rounded-xl bg-[#F1F5F9] dark:bg-white/10 border border-slate-200 dark:border-white/15 px-3 py-2.5 text-xs"
            />

            <button
              type="submit"
              className="w-full rounded-full bg-[#FF5A1F] py-3 text-xs font-extrabold text-[#0F172A] shadow hover:brightness-110 transition"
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
                className="w-full text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-[#FF5A1F] pt-1"
              >
                Want to upload your logo and customize colors? →
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
