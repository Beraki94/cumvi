"use client";

import React from "react";
import { ArrowRight, Check, Clock, X } from "lucide-react";
import type { WaybillStatus } from "@/lib/types";

export function StatusPill({ status }: { status: WaybillStatus | "failed" | "draft" }) {
  if (status === "delivered") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#12805C] px-2.5 py-1 text-[11px] font-semibold text-white">
        <Check className="h-3 w-3 stroke-[2.5]" />
        Delivered
      </span>
    );
  }
  if (status === "pending_pickup" || status === "with_porter") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#F5B82E] px-2.5 py-1 text-[11px] font-semibold text-[#12162A]">
        <Clock className="h-3 w-3 stroke-[2.2]" />
        {status === "with_porter" ? "With porter" : "Waiting"}
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#C8232C] px-2.5 py-1 text-[11px] font-semibold text-white">
        <X className="h-3 w-3 stroke-[2.5]" />
        Failed
      </span>
    );
  }
  if (status === "draft") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#D5D9E8] px-2.5 py-1 text-[11px] font-semibold text-[#434B6E]">
        Draft
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#12162A] dark:bg-[#2C3354] px-2.5 py-1 text-[11px] font-semibold text-white">
      <ArrowRight className="h-3 w-3 stroke-[2.2]" />
      {status === "arrived" ? "Arrived" : "In transit"}
    </span>
  );
}
