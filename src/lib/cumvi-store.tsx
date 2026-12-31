"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  INITIAL_DRAWER_STATE,
  INITIAL_OVERFLOW_JOBS,
  INITIAL_PORTERS,
  INITIAL_RIDERS,
  INITIAL_TENANTS,
  INITIAL_WAYBILLS,
} from "./mock-data";
import type {
  CatalogItem,
  LogisticsRider,
  MarketPorter,
  OverflowPoolJob,
  Tenant,
  UserDrawerState,
  Waybill,
  WaybillStatus,
} from "./types";

const STORAGE_KEY = "cumvi_app_v2";

export type UiMode = "light" | "dark";

interface PersistedState {
  tenants: Tenant[];
  waybills: Waybill[];
  porters: MarketPorter[];
  riders: LogisticsRider[];
  overflowJobs: OverflowPoolJob[];
  drawer: UserDrawerState;
  uiMode: UiMode;
}

interface CumviContextValue extends PersistedState {
  hydrated: boolean;
  setUiMode: (mode: UiMode) => void;
  toggleUiMode: () => void;
  addTenant: (tenant: Tenant) => void;
  updateTenant: (slug: string, patch: Partial<Tenant>) => void;
  addCatalogProduct: (slug: string, item: CatalogItem) => void;
  recordRecentSpot: (slug: string) => void;
  toggleSavedSpot: (slug: string) => void;
  addWaybill: (waybill: Waybill) => void;
  updateWaybill: (code: string, patch: Partial<Waybill>) => void;
  appendCustodyEvent: (
    code: string,
    event: Waybill["custodyTimeline"][number],
    nextStatus?: WaybillStatus
  ) => void;
  addRider: (rider: LogisticsRider) => void;
  removeRider: (id: string) => void;
  toggleRiderOnline: (id: string) => void;
  claimOverflowJob: (jobId: string, claimerName: string) => Waybill | null;
  resetDemoData: () => void;
}

const CumviContext = createContext<CumviContextValue | null>(null);

export function CumviProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>({
    tenants: INITIAL_TENANTS,
    waybills: INITIAL_WAYBILLS,
    porters: INITIAL_PORTERS,
    riders: INITIAL_RIDERS,
    overflowJobs: INITIAL_OVERFLOW_JOBS,
    drawer: INITIAL_DRAWER_STATE,
    uiMode: "dark",
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (state.uiMode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [state.uiMode]);

  useEffect(() => {
    let mounted = true;
    Promise.resolve().then(() => {
      if (!mounted) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState((prev) => ({
            tenants: parsed.tenants?.length ? parsed.tenants : prev.tenants,
            waybills: parsed.waybills?.length ? parsed.waybills : prev.waybills,
            porters: parsed.porters?.length ? parsed.porters : prev.porters,
            riders: parsed.riders?.length ? parsed.riders : prev.riders,
            overflowJobs: parsed.overflowJobs ?? prev.overflowJobs,
            drawer: parsed.drawer ?? prev.drawer,
            uiMode:
              parsed.uiMode === "light" || parsed.uiMode === "dark"
                ? parsed.uiMode
                : prev.uiMode,
          }));
        }
      } catch {
        // Ignore malformed storage
      }
      setHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const setUiMode = useCallback((mode: UiMode) => {
    setState((prev) => ({ ...prev, uiMode: mode }));
  }, []);

  const toggleUiMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      uiMode: prev.uiMode === "dark" ? "light" : "dark",
    }));
  }, []);

  const addTenant = useCallback((tenant: Tenant) => {
    setState((prev) => {
      const exists = prev.tenants.some((t) => t.slug === tenant.slug);
      const tenants = exists
        ? prev.tenants.map((t) => (t.slug === tenant.slug ? tenant : t))
        : [tenant, ...prev.tenants];
      return {
        ...prev,
        tenants,
        drawer: {
          recentSlugs: [
            tenant.slug,
            ...prev.drawer.recentSlugs.filter((s) => s !== tenant.slug),
          ].slice(0, 8),
          savedSlugs: [
            tenant.slug,
            ...prev.drawer.savedSlugs.filter((s) => s !== tenant.slug),
          ],
        },
      };
    });
  }, []);

  const updateTenant = useCallback((slug: string, patch: Partial<Tenant>) => {
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) =>
        t.slug === slug || t.aliases?.includes(slug) ? { ...t, ...patch } : t
      ),
    }));
  }, []);

  const addCatalogProduct = useCallback((slug: string, item: CatalogItem) => {
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) => {
        if (t.slug !== slug && !t.aliases?.includes(slug)) return t;
        return {
          ...t,
          has_public_storefront: true,
          catalogItems: [item, ...(t.catalogItems ?? [])],
        };
      }),
    }));
  }, []);

  const recordRecentSpot = useCallback((slug: string) => {
    setState((prev) => {
      const matched = prev.tenants.find(
        (t) => t.slug === slug || t.aliases?.includes(slug)
      );
      const canonical = matched?.slug ?? slug;
      return {
        ...prev,
        drawer: {
          ...prev.drawer,
          recentSlugs: [
            canonical,
            ...prev.drawer.recentSlugs.filter((s) => s !== canonical),
          ].slice(0, 8),
        },
      };
    });
  }, []);

  const toggleSavedSpot = useCallback((slug: string) => {
    setState((prev) => {
      const matched = prev.tenants.find(
        (t) => t.slug === slug || t.aliases?.includes(slug)
      );
      const canonical = matched?.slug ?? slug;
      const exists = prev.drawer.savedSlugs.includes(canonical);
      return {
        ...prev,
        drawer: {
          ...prev.drawer,
          savedSlugs: exists
            ? prev.drawer.savedSlugs.filter((s) => s !== canonical)
            : [canonical, ...prev.drawer.savedSlugs],
        },
      };
    });
  }, []);

  const addWaybill = useCallback((waybill: Waybill) => {
    setState((prev) => ({
      ...prev,
      waybills: [waybill, ...prev.waybills],
    }));
  }, []);

  const updateWaybill = useCallback((code: string, patch: Partial<Waybill>) => {
    setState((prev) => ({
      ...prev,
      waybills: prev.waybills.map((w) =>
        w.code === code ? { ...w, ...patch } : w
      ),
    }));
  }, []);

  const appendCustodyEvent = useCallback(
    (
      code: string,
      event: Waybill["custodyTimeline"][number],
      nextStatus?: WaybillStatus
    ) => {
      setState((prev) => ({
        ...prev,
        waybills: prev.waybills.map((w) => {
          if (w.code !== code) return w;
          return {
            ...w,
            status: nextStatus ?? w.status,
            custodyTimeline: [...w.custodyTimeline, event],
          };
        }),
      }));
    },
    []
  );

  const addRider = useCallback((rider: LogisticsRider) => {
    setState((prev) => ({
      ...prev,
      riders: [rider, ...prev.riders],
    }));
  }, []);

  const removeRider = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      riders: prev.riders.filter((r) => r.id !== id),
    }));
  }, []);

  const toggleRiderOnline = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      riders: prev.riders.map((r) =>
        r.id === id ? { ...r, online: !r.online } : r
      ),
    }));
  }, []);

  const claimOverflowJob = useCallback(
    (jobId: string, claimerName: string): Waybill | null => {
      let created: Waybill | null = null;
      setState((prev) => {
        const job = prev.overflowJobs.find((j) => j.id === jobId);
        if (!job) return prev;
        created = {
          code: job.waybillCode,
          bagQrCode: `BAG-${job.waybillCode.slice(-4)}`,
          tenantSlug: "ericlogistics",
          sellerName: "Partner Market Seller",
          sellerPhone: "+234 803 111 4020",
          sellerAccountLabel: "Access Bank •• 3319",
          buyerName: "Verified Trade Buyer",
          buyerPhone: "+234 809 551 2201",
          pickupLocation: job.originMarket,
          dropoffLocation: job.dropoffZone,
          itemSummary: "Closing-Hour Partner Dispatch",
          itemValueNgn: 18500,
          deliveryFeeNgn: job.deliveryFeeNgn,
          porterFeeNgn: 0,
          platformFeeNgn: 100,
          isOverflowJob: true,
          fulfillingCompanyMaskedName: "Cumvi Verified Partner Rider",
          handoffPin: "3529",
          gateReleasePin: "8841",
          expiryTimeLabel: job.expiresAtLabel,
          expiryMinutesLeft: 42,
          packingPhotoUrl: prev.waybills[0]?.packingPhotoUrl ?? "",
          status: "in_transit",
          distanceToDropoffMeters: 310,
          assignedRider: {
            name: "Cumvi Verified Partner Rider",
            phone: "+234 700 882 5500",
            maskedProxyPhone: "+234 700 882 5500",
            isOverflowPartner: true,
          },
          paidRemotely: false,
          paymentSettled: false,
          createdAt: "Just now",
          custodyTimeline: [
            {
              id: `ov-ev-1-${Date.now()}`,
              stage: "Picked Up by Partner Rider",
              actorName: "Cumvi Verified Partner Rider",
              actorRole: "partner_rider",
              timestamp: "Just now",
              gpsLabel: job.originMarket,
              note: `Picked up by ${claimerName} as Cumvi Verified Partner Rider.`,
              completed: true,
            },
          ],
        };
        return {
          ...prev,
          overflowJobs: prev.overflowJobs.filter((j) => j.id !== jobId),
          waybills: [created, ...prev.waybills],
        };
      });
      return created;
    },
    []
  );

  const resetDemoData = useCallback(() => {
    const fresh: PersistedState = {
      tenants: INITIAL_TENANTS,
      waybills: INITIAL_WAYBILLS,
      porters: INITIAL_PORTERS,
      riders: INITIAL_RIDERS,
      overflowJobs: INITIAL_OVERFLOW_JOBS,
      drawer: INITIAL_DRAWER_STATE,
      uiMode: state.uiMode,
    };
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [state.uiMode]);

  return (
    <CumviContext.Provider
      value={{
        ...state,
        hydrated,
        setUiMode,
        toggleUiMode,
        addTenant,
        updateTenant,
        addCatalogProduct,
        recordRecentSpot,
        toggleSavedSpot,
        addWaybill,
        updateWaybill,
        appendCustodyEvent,
        addRider,
        removeRider,
        toggleRiderOnline,
        claimOverflowJob,
        resetDemoData,
      }}
    >
      {children}
    </CumviContext.Provider>
  );
}

export function useCumvi() {
  const ctx = useContext(CumviContext);
  if (!ctx) {
    throw new Error("useCumvi must be used inside CumviProvider");
  }
  return ctx;
}
