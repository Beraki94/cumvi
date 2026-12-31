function svgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createLogoBadgeSvg(
  initials: string,
  bgHex: string,
  accentHex: string,
  textHex = "#FFFFFF"
): string {
  return svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
      <rect width="128" height="128" rx="30" fill="${bgHex}" />
      <circle cx="96" cy="32" r="14" fill="${accentHex}" />
      <text x="64" y="78" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="44" fill="${textHex}">${initials}</text>
    </svg>
  `);
}

export const MOCK_PACKING_PHOTOS = {
  baleFashion: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
      <defs>
        <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1E293B"/>
          <stop offset="100%" stop-color="#0F172A"/>
        </linearGradient>
      </defs>
      <rect width="640" height="420" fill="url(#bg1)"/>
      <rect x="70" y="70" width="500" height="290" rx="22" fill="#334155" stroke="#94A3B8" stroke-width="4" stroke-dasharray="10 8"/>
      <rect x="105" y="105" width="140" height="190" rx="12" fill="#F8FAFC"/>
      <rect x="120" y="122" width="110" height="24" rx="6" fill="#FF5A1F"/>
      <rect x="260" y="110" width="140" height="185" rx="12" fill="#E2E8F0"/>
      <rect x="275" y="130" width="110" height="22" rx="6" fill="#0F172A"/>
      <rect x="415" y="115" width="120" height="180" rx="12" fill="#CBD5E1"/>
      <rect x="430" y="135" width="90" height="40" rx="8" fill="#10B981"/>
      <rect x="70" y="295" width="500" height="65" rx="16" fill="#0F172A" fill-opacity="0.88"/>
      <text x="95" y="325" font-family="system-ui, sans-serif" font-weight="700" font-size="18" fill="#FFFFFF">OPEN-BAG PROOF • 12x Ankara &amp; Lace Bundles</text>
      <text x="95" y="348" font-family="monospace" font-size="14" fill="#FF5A1F">QR BAG: BAG-BL-3104 • SEALED BY MAMA CHIKA</text>
    </svg>
  `),
  autoSpares: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
      <rect width="640" height="420" fill="#0F172A"/>
      <rect x="65" y="65" width="510" height="295" rx="22" fill="#1E293B" stroke="#FF5A1F" stroke-width="3"/>
      <circle cx="195" cy="195" r="68" fill="#334155" stroke="#E2E8F0" stroke-width="10"/>
      <circle cx="195" cy="195" r="22" fill="#FF5A1F"/>
      <rect x="305" y="115" width="230" height="72" rx="12" fill="#F1F5F9"/>
      <text x="325" y="158" font-family="system-ui, sans-serif" font-weight="800" font-size="20" fill="#0F172A">BRAKE PADS x4</text>
      <rect x="305" y="205" width="230" height="72" rx="12" fill="#E2E8F0"/>
      <text x="325" y="248" font-family="system-ui, sans-serif" font-weight="800" font-size="20" fill="#0F172A">ALTERNATOR BELT</text>
      <rect x="65" y="295" width="510" height="65" rx="16" fill="#020617" fill-opacity="0.9"/>
      <text x="90" y="325" font-family="system-ui, sans-serif" font-weight="700" font-size="18" fill="#FFFFFF">OPEN-BAG PROOF • Toyota Camry 2018 Spares</text>
      <text x="90" y="348" font-family="monospace" font-size="14" fill="#38BDF8">QR BAG: BAG-TF-8492 • ASPAMDA GATE 2</text>
    </svg>
  `),
  phoneAccessories: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
      <rect width="640" height="420" fill="#172554"/>
      <rect x="80" y="70" width="480" height="285" rx="22" fill="#F8FAFC"/>
      <rect x="115" y="105" width="120" height="150" rx="14" fill="#0F172A"/>
      <rect x="260" y="105" width="120" height="150" rx="14" fill="#FF5A1F"/>
      <rect x="405" y="105" width="120" height="150" rx="14" fill="#334155"/>
      <text x="115" y="302" font-family="system-ui, sans-serif" font-weight="800" font-size="20" fill="#0F172A">20x Fast-Charge Powerbanks (20,000mAh)</text>
      <text x="115" y="328" font-family="monospace" font-size="14" fill="#EA580C">QR BAG: BAG-IK-2041 • PRE-SEAL VERIFIED</text>
    </svg>
  `),
};

export function createProductThumbSvg(
  label: string,
  primary: string,
  accent: string
): string {
  return svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
      <rect width="320" height="240" rx="20" fill="${primary}" fill-opacity="0.09"/>
      <circle cx="160" cy="96" r="46" fill="${primary}" fill-opacity="0.16"/>
      <circle cx="178" cy="84" r="18" fill="${accent}"/>
      <rect x="110" y="76" width="60" height="60" rx="14" fill="${primary}"/>
      <text x="160" y="192" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="700" font-size="17" fill="${primary}">${label}</text>
    </svg>
  `);
}
