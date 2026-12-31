import React from "react";
import { Loader2 } from "lucide-react";
import { CumviLogo } from "@/components/CumviLogo";

export default function GlobalLoading() {
  return (
    <div className="min-h-dvh bg-[#12162A] text-white flex flex-col items-center justify-center gap-4">
      <CumviLogo variant="dark" height={34} />
      <Loader2 className="h-5 w-5 animate-spin text-[#F26522]" />
    </div>
  );
}
