"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";
import { resolveTenantByHostOrSlug } from "@/lib/mock-data";

export function SplashScreen() {
  const pathname = usePathname();
  const { tenants } = useCumvi();

  const appSlugMatch = pathname?.match(/^\/app\/([^/]+)/);
  const tenantSlug = appSlugMatch?.[1] ?? null;
  const tenant = tenantSlug
    ? resolveTenantByHostOrSlug(tenants, tenantSlug)
    : undefined;

  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const lastShownMiniApp = useRef<string | null>(tenantSlug);

  // Trigger a fresh splash whenever the user opens a different mini-app (/app/[slug])
  useEffect(() => {
    if (!tenantSlug) {
      lastShownMiniApp.current = null;
      return;
    }
    if (lastShownMiniApp.current !== tenantSlug) {
      const openTimer = setTimeout(() => {
        lastShownMiniApp.current = tenantSlug;
        setFading(false);
        setVisible(true);
      }, 0);
      return () => clearTimeout(openTimer);
    }
  }, [tenantSlug]);

  // Whenever visible is true, ALWAYS guarantee fade + hide timers run
  useEffect(() => {
    if (!visible) return;
    const showMs = tenantSlug ? 650 : 850;
    const fadeTimer = setTimeout(() => setFading(true), showMs);
    const hideTimer = setTimeout(() => setVisible(false), showMs + 300);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [visible, tenantSlug]);

  if (!visible) return null;

  const dismissNow = () => {
    setFading(true);
    setTimeout(() => setVisible(false), 180);
  };

  return (
    <div
      onClick={dismissNow}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") dismissNow();
      }}
      aria-label="Opening app"
      style={
        tenant
          ? { backgroundColor: tenant.theme.primary }
          : { backgroundColor: "#0F172A" }
      }
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between px-6 py-14 text-white transition-opacity duration-300 cursor-pointer select-none ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div />

      <div className="flex flex-col items-center text-center">
        {tenant ? (
          <>
            <div className="h-20 w-20 rounded-full overflow-hidden border-2 border-white/30 shadow-2xl mb-5 bg-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={tenant.logoUrl}
                alt={tenant.name}
                className="h-full w-full object-cover"
              />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              {tenant.name}
            </h1>
            <p className="mt-1 text-xs text-white/75 max-w-[240px]">
              {tenant.tagline}
            </p>
          </>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/cumvi-logo-dark.png"
              alt="cumvi"
              className="h-10 w-auto object-contain"
            />
            <p className="mt-3 text-[13px] font-medium text-slate-300">
              Scan. Track. Paid Instantly.
            </p>
          </>
        )}

        <div className="mt-8 flex items-center gap-2 text-xs text-white/70">
          <Loader2
            className="h-5 w-5 animate-spin"
            style={{ color: tenant ? "#FFFFFF" : "#FF5A1F" }}
          />
        </div>
      </div>

      <div className="flex flex-col items-center gap-1.5 text-[11px] text-white/50">
        {tenant && (
          <div className="flex items-center gap-1.5">
            <span>Powered by</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/cumvi-logo-dark.png"
              alt="cumvi"
              className="h-3.5 w-auto object-contain opacity-80"
            />
          </div>
        )}
      </div>
    </div>
  );
}
