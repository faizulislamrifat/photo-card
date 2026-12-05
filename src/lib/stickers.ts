export interface StickerItem {
  id: string;
  label: string;
  svgDataUrl: string;
}

function toSvgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const EDITOR_STICKERS: StickerItem[] = [
  {
    id: "live-red",
    label: "🔴 LIVE",
    svgDataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="240" height="84" viewBox="0 0 240 84">
        <rect width="240" height="84" rx="18" fill="#DC2626"/>
        <circle cx="44" cy="42" r="14" fill="#FFFFFF"/>
        <text x="74" y="55" font-family="Outfit, sans-serif" font-size="40" font-weight="900" fill="#FFFFFF">LIVE</text>
      </svg>
    `),
  },
  {
    id: "breaking-badge",
    label: "⚡ BREAKING",
    svgDataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="320" height="84" viewBox="0 0 320 84">
        <rect width="320" height="84" rx="14" fill="#E76F51"/>
        <rect x="6" y="6" width="308" height="72" rx="10" fill="none" stroke="#E9C46A" stroke-width="4"/>
        <text x="160" y="54" text-anchor="middle" font-family="Outfit, sans-serif" font-size="36" font-weight="900" fill="#FFFFFF">BREAKING</text>
      </svg>
    `),
  },
  {
    id: "exclusive-gold",
    label: "🔥 EXCLUSIVE",
    svgDataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="320" height="84" viewBox="0 0 320 84">
        <rect width="320" height="84" rx="42" fill="#264653" stroke="#E9C46A" stroke-width="5"/>
        <text x="160" y="53" text-anchor="middle" font-family="Outfit, sans-serif" font-size="32" font-weight="900" fill="#E9C46A">EXCLUSIVE</text>
      </svg>
    `),
  },
  {
    id: "vs-clash",
    label: "⚔️ VS ব্যাজ",
    svgDataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r="72" fill="#E76F51" stroke="#E9C46A" stroke-width="8"/>
        <text x="80" y="98" text-anchor="middle" font-family="Outfit, sans-serif" font-size="56" font-weight="900" fill="#FFFFFF">VS</text>
      </svg>
    `),
  },
  {
    id: "red-arrow",
    label: "➔ লাল তীর",
    svgDataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="260" height="120" viewBox="0 0 260 120">
        <path d="M16 44 L176 44 L176 16 L246 60 L176 104 L176 76 L16 76 Z" fill="#EF4444" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/>
      </svg>
    `),
  },
  {
    id: "focus-ring",
    label: "⭕ ফোকাস রিং",
    svgDataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
        <circle cx="120" cy="120" r="98" fill="none" stroke="#EF4444" stroke-width="16"/>
        <circle cx="120" cy="120" r="108" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="14 10"/>
      </svg>
    `),
  },
  {
    id: "fact-check",
    label: "✅ যাচাইকৃত",
    svgDataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="280" height="84" viewBox="0 0 280 84">
        <rect width="280" height="84" rx="42" fill="#2A9D8F"/>
        <circle cx="44" cy="42" r="24" fill="#FFFFFF"/>
        <path d="M33 42 L41 50 L56 34" fill="none" stroke="#2A9D8F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="82" y="53" font-family="Hind Siliguri, sans-serif" font-size="34" font-weight="800" fill="#FFFFFF">যাচাইকৃত</text>
      </svg>
    `),
  },
  {
    id: "play-button",
    label: "▶ প্লে আইকন",
    svgDataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r="70" fill="#E76F51" stroke="#FFFFFF" stroke-width="8"/>
        <polygon points="64,48 122,80 64,112" fill="#FFFFFF"/>
      </svg>
    `),
  },
];

export function generateSocialCaption(input: {
  headline: string;
  subheading?: string;
  category: string;
  websiteUrl?: string;
  sourceUrl?: string;
}): string {
  const catTag = input.category.replace(/\s+/g, "_");
  const lines = [
    `📌 ${input.headline.trim()}`,
    input.subheading?.trim() ? `\n${input.subheading.trim()}` : "",
    input.sourceUrl?.trim()
      ? `\n🔗 বিস্তারিত পড়ুন: ${input.sourceUrl.trim()}`
      : input.websiteUrl?.trim()
      ? `\n🌐 ভিজিট করুন: ${input.websiteUrl.trim()}`
      : "",
    `\n#${catTag} #বাংলাদেশ #আজকের_খবর #PhotoCard #NewsUpdate`,
  ];
  return lines.filter(Boolean).join("\n");
}
