import React, { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { CumviGlobalBar } from "@/components/CumviGlobalBar";
import { CumviProvider } from "@/lib/cumvi-store";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const schibstedGrotesk = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Cumvi — Held until delivered.",
  description:
    "Multi-tenant B2B escrow logistics, 4-point chain-of-custody, and instant Pay-on-Delivery PWA for Nigeria.",
  applicationName: "Cumvi",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/brand/cumvi-icon.png",
    apple: "/brand/cumvi-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "cumvi",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F172A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${schibstedGrotesk.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#F1F5F9] dark:bg-[#070B14] text-[#0F172A] dark:text-white font-sans selection:bg-[#FF5A1F] selection:text-white transition-colors duration-200">
        <CumviProvider>
          <Suspense fallback={<div className="h-12 border-b border-slate-200 dark:border-white/10" />}>
            <CumviGlobalBar />
          </Suspense>
          {children}
        </CumviProvider>
      </body>
    </html>
  );
}
