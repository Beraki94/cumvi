"use client";

import React, { useId } from "react";

export type CumviLogoVariant =
  | "light"
  | "dark"
  | "orange"
  | "mono-dark"
  | "mono-light";

function getLogoColors(variant: CumviLogoVariant) {
  const topColor =
    variant === "light" || variant === "orange" || variant === "mono-dark"
      ? "#12162A"
      : "#FFFFFF";
  const bottomColor =
    variant === "dark" || variant === "light"
      ? "#F26522"
      : variant === "orange"
      ? "#FFFFFF"
      : variant === "mono-dark"
      ? "#12162A"
      : "#FFFFFF";
  const textColor =
    variant === "light" || variant === "orange" || variant === "mono-dark"
      ? "#12162A"
      : "#FFFFFF";
  const dotColor =
    variant === "dark" || variant === "light"
      ? "#F26522"
      : variant === "orange"
      ? "#FFFFFF"
      : variant === "mono-dark"
      ? "#12162A"
      : "#FFFFFF";

  return { topColor, bottomColor, textColor, dotColor };
}

/**
 * Standalone C mark for icons and sizes below 80px width.
 */
export function CumviMark({
  variant = "dark",
  size = 28,
  className = "",
}: {
  variant?: CumviLogoVariant;
  size?: number;
  className?: string;
}) {
  const uid = useId();
  const { topColor, bottomColor } = getLogoColors(variant);
  const maskId = `cumvi-mark-mask-${uid}`;
  const topClipId = `cumvi-mark-top-${uid}`;
  const botClipId = `cumvi-mark-bot-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 46 46"
      fill="none"
      className={className}
      aria-label="Cumvi"
    >
      <defs>
        <mask id={maskId}>
          <rect width="46" height="46" fill="white" />
          <polygon
            points="0,20.5 14,20.5 10.5,14 21.5,23 10.5,32 14,25.5 0,25.5"
            fill="black"
          />
        </mask>
        <clipPath id={topClipId}>
          <rect x="0" y="0" width="46" height="23" />
        </clipPath>
        <clipPath id={botClipId}>
          <rect x="0" y="23" width="46" height="23" />
        </clipPath>
      </defs>
      <g mask={`url(#${maskId})`}>
        <path
          d="M39.5 10.5C35.8 6.4 30.3 3.5 23.5 3.5C12.4 3.5 4 12.1 4 23C4 33.9 12.4 42.5 23.5 42.5C30.3 42.5 35.8 39.6 39.5 35.5L32.4 29.2C30.2 31.8 27.1 33.3 23.6 33.3C17.6 33.3 13.4 28.9 13.4 23C13.4 17.1 17.6 12.7 23.6 12.7C27.1 12.7 30.2 14.2 32.4 16.8L39.5 10.5Z"
          fill={topColor}
          clipPath={`url(#${topClipId})`}
        />
        <path
          d="M39.5 10.5C35.8 6.4 30.3 3.5 23.5 3.5C12.4 3.5 4 12.1 4 23C4 33.9 12.4 42.5 23.5 42.5C30.3 42.5 35.8 39.6 39.5 35.5L32.4 29.2C30.2 31.8 27.1 33.3 23.6 33.3C17.6 33.3 13.4 28.9 13.4 23C13.4 17.1 17.6 12.7 23.6 12.7C27.1 12.7 30.2 14.2 32.4 16.8L39.5 10.5Z"
          fill={bottomColor}
          clipPath={`url(#${botClipId})`}
        />
      </g>
    </svg>
  );
}

/**
 * Full unified Cumvi wordmark SVG — C mark integrated directly as the capital C of "Cumvi".
 */
export function CumviLogo({
  variant = "dark",
  height = 28,
  className = "",
}: {
  variant?: CumviLogoVariant;
  height?: number;
  className?: string;
}) {
  const uid = useId();
  const { topColor, bottomColor, textColor, dotColor } = getLogoColors(variant);

  const maskId = `cumvi-logo-mask-${uid}`;
  const topClipId = `cumvi-logo-top-${uid}`;
  const botClipId = `cumvi-logo-bot-${uid}`;

  // Aspect ratio 198 : 52 (~3.81 : 1), minimum 80px wide per brand guide
  const computedWidth = Math.max(80, Math.round(height * 3.81));

  return (
    <svg
      width={computedWidth}
      height={height}
      viewBox="0 0 198 52"
      fill="none"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label="Cumvi"
    >
      <defs>
        <mask id={maskId}>
          <rect width="198" height="52" fill="white" />
          {/* Left inward arrow cutout inside the C */}
          <polygon
            points="0,25.5 12.5,25.5 9.5,19.5 20.5,28 9.5,36.5 12.5,30.5 0,30.5"
            fill="black"
          />
        </mask>
        <clipPath id={topClipId}>
          <rect x="0" y="0" width="48" height="28" />
        </clipPath>
        <clipPath id={botClipId}>
          <rect x="0" y="28" width="48" height="24" />
        </clipPath>
      </defs>

      {/* Capital C integrated tightly on the same baseline (y=47) */}
      <g mask={`url(#${maskId})`}>
        <path
          d="M39.2 15.8C35.5 11.4 30.1 9 23.4 9C12.3 9 4 17.4 4 28C4 38.6 12.3 47 23.4 47C30.1 47 35.5 44.6 39.2 40.2L32.1 34C29.9 36.5 26.9 37.9 23.5 37.9C17.5 37.9 13.3 33.7 13.3 28C13.3 22.3 17.5 18.1 23.5 18.1C26.9 18.1 29.9 19.5 32.1 22L39.2 15.8Z"
          fill={topColor}
          clipPath={`url(#${topClipId})`}
        />
        <path
          d="M39.2 15.8C35.5 11.4 30.1 9 23.4 9C12.3 9 4 17.4 4 28C4 38.6 12.3 47 23.4 47C30.1 47 35.5 44.6 39.2 40.2L32.1 34C29.9 36.5 26.9 37.9 23.5 37.9C17.5 37.9 13.3 33.7 13.3 28C13.3 22.3 17.5 18.1 23.5 18.1C26.9 18.1 29.9 19.5 32.1 22L39.2 15.8Z"
          fill={bottomColor}
          clipPath={`url(#${botClipId})`}
        />
      </g>

      {/* "u" (tight kerning right next to C, baseline y=47) */}
      <path
        d="M44.5 18.5H53.2V34.4C53.2 38.1 55.3 40.2 58.6 40.2C62.1 40.2 64.4 37.8 64.4 33.8V18.5H73.1V46.5H64.7V42.9C62.9 45.6 59.8 47.1 55.9 47.1C48.8 47.1 44.5 42.3 44.5 34.8V18.5Z"
        fill={textColor}
      />

      {/* "m" (baseline y=47) */}
      <path
        d="M80.5 18.5H88.9V21.9C90.7 19.3 93.7 17.8 97.4 17.8C101.6 17.8 104.8 19.6 106.5 22.7C108.5 19.5 111.9 17.8 116.2 17.8C122.7 17.8 127 22.3 127 29.6V46.5H118.3V30.8C118.3 27 116.4 24.9 113.3 24.9C110 24.9 107.9 27.3 107.9 31.2V46.5H99.4V30.8C99.4 27 97.5 24.9 94.4 24.9C91.1 24.9 89.2 27.3 89.2 31.2V46.5H80.5V18.5Z"
        fill={textColor}
      />

      {/* "v" (baseline y=47) */}
      <path
        d="M132.5 18.5H141.9L149.4 37.8L156.9 18.5H166L154.1 46.5H144.4L132.5 18.5Z"
        fill={textColor}
      />

      {/* "i" stem + accent dot */}
      <rect x="172" y="18.5" width="8.7" height="28" fill={textColor} />
      <circle cx="176.35" cy="9.2" r="4.9" fill={dotColor} />
    </svg>
  );
}
