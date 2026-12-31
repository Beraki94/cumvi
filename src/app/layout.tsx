import React, { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { RouteLoader } from "@/components/RouteLoader";
import { SplashScreen } from "@/components/SplashScreen";
import { CumviProvider } from "@/lib/cumvi-store";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Cumvi — Scan. Track. Paid Instantly.",
  description:
    "Safe market dispatch, QR parcel tracking, and instant Pay-on-Delivery split.",
  applicationName: "Cumvi",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/brand/cumvi-icon.png",
    apple: "/brand/cumvi-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Cumvi",
  },
};

export const viewport: Viewport = {
  themeColor: "#12162A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#EEF0F6] dark:bg-[#0A0D1A] text-[#12162A] dark:text-white font-sans selection:bg-[#F26522] selection:text-[#12162A] transition-colors duration-200">
        <CumviProvider>
          <Suspense fallback={null}>
            <RouteLoader />
            <SplashScreen />
          </Suspense>
          {children}
        </CumviProvider>
      </body>
    </html>
  );
}
