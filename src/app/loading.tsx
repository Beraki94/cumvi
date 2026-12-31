import React from "react";
import { Loader2 } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="min-h-dvh bg-[#0F172A] text-white flex flex-col items-center justify-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/cumvi-logo-dark.png"
        alt="cumvi"
        className="h-8 w-auto object-contain"
      />
      <Loader2 className="h-5 w-5 animate-spin text-[#FF5A1F]" />
    </div>
  );
}
