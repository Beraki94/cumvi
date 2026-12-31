"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function RouteLoader() {
  const pathname = usePathname();
  const prevPath = useRef(pathname);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (prevPath.current === pathname) return;

    const show = setTimeout(() => {
      prevPath.current = pathname;
      setLoading(true);
    }, 0);
    return () => clearTimeout(show);
  }, [pathname]);

  useEffect(() => {
    if (!loading) return;
    const hide = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(hide);
  }, [loading]);

  if (!loading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[90] h-0.5 bg-transparent pointer-events-none">
      <div className="h-full w-2/3 bg-[#FF5A1F] animate-pulse shadow-[0_0_8px_#FF5A1F]" />
    </div>
  );
}
