import type { BrandKit, LayerState, PhotoCardState, TemplateDefinition } from "@/types/photocard";

export function createDefaultLayers(template: TemplateDefinition): LayerState[] {
  const layers: LayerState[] = [
    { id: "frame", name: "কার্ড ফ্রেম ও রং", type: "base", visible: true, locked: false, opacity: 100 },
    { id: "mainImage", name: "মূল ছবি", type: "base", visible: true, locked: false, opacity: 100 },
  ];

  if (template.supportsSplitPhoto) {
    layers.push({
      id: "secondImage",
      name: "২য় ছবি (স্প্লিট প্যানেল)",
      type: "base",
      visible: true,
      locked: false,
      opacity: 100,
    });
  }

  layers.push(
    { id: "badge", name: "তারিখ ও ব্যাজ", type: "base", visible: true, locked: false, opacity: 100 },
    { id: "headline", name: "মূল শিরোনাম", type: "base", visible: true, locked: false, opacity: 100 },
    { id: "subheading", name: "সাব-হেডিং", type: "base", visible: true, locked: false, opacity: 100 },
    { id: "footer", name: "ফুটার ও ওয়েবসাইট", type: "base", visible: true, locked: false, opacity: 100 },
    { id: "logo", name: "লোগো ও ব্র্যান্ড", type: "base", visible: true, locked: false, opacity: 100 }
  );

  return layers;
}

export function createProjectFromTemplate(
  template: TemplateDefinition,
  id: string,
  brandKit?: BrandKit | null,
  overrides?: Partial<PhotoCardState>
): PhotoCardState {
  const now = Date.now();
  const applyBrand = Boolean(brandKit && brandKit.autoApplyOnNew);

  const base: PhotoCardState = {
    id,
    name: template.name,
    templateSlug: template.slug,
    createdAt: now,
    updatedAt: now,
    sourceUrl: "",

    headline: template.defaultHeadline,
    highlightedWords: [0, 1],
    subheading: template.defaultSubheading ?? "",
    badgeText: template.defaultBadge,
    footerCta: applyBrand && brandKit?.footerCta ? brandKit.footerCta : template.defaultFooterCta,
    websiteUrl: applyBrand && brandKit?.websiteUrl ? brandKit.websiteUrl : template.defaultWebsite,

    speakerName: template.defaultSpeaker ?? "বক্তার নাম",
    speakerDesignation: template.defaultDesignation ?? "পরিচয় / পদবি",
    quoteSource: template.defaultSource ?? "",
    questionText: template.defaultQuestion ?? "",
    questionerName: template.defaultQuestioner ?? "",
    questionDate: template.defaultQuestionDate ?? "",

    fontFamily: applyBrand && brandKit?.defaultFont ? brandKit.defaultFont : "hind-bold",
    lineMode: "auto",
    fontSizePct: 100,
    lineSpacingPct: 128,
    alignH: template.isQuote ? "left" : "left",
    alignV: "middle",
    headlineX: 0,
    headlineY: 0,
    textShadow: true,
    subheadingSizePct: 100,
    subheadingColor: template.colors.highlightColor,

    colors: {
      ...template.colors,
      ...(applyBrand && brandKit?.highlightColor
        ? { highlightColor: brandKit.highlightColor }
        : {}),
    },
    quoteIconStyle: "classic",
    showDecorations: true,
    showSocialIcons: true,

    mainImage: template.defaultMainImage ?? "",
    mainImageZoom: 100,
    mainImageX: 0,
    mainImageY: 0,
    portraitEffect: "normal",
    rimColor: template.colors.accent,

    secondImage: template.defaultSecondImage ?? "",
    secondImageZoom: 100,
    secondImageX: 0,
    secondImageY: 0,

    questionerImage: template.defaultQuestionerImage ?? "",
    customFramePng: "",

    logoImage: applyBrand && brandKit?.logoImage ? brandKit.logoImage : "",
    showDefaultWatermark: true,
    portalName: applyBrand && brandKit?.portalName ? brandKit.portalName : "Photo Card",
    logoShape: applyBrand && brandKit?.logoShape ? brandKit.logoShape : "rounded",
    logoBadge: applyBrand && brandKit?.logoBadge ? brandKit.logoBadge : "glass",
    logoSize: 100,
    logoX: 0,
    logoY: 0,

    layers: createDefaultLayers(template),
  };

  return {
    ...base,
    ...overrides,
  };
}

export function getTodayBanglaDate(): string {
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
  } catch {
    return new Date().toLocaleDateString();
  }
}

export function smartSuggestHeadline(rawHeadline: string): {
  shortHeadline: string;
  suggestedHighlights: number[];
} {
  const cleaned = rawHeadline.replace(/\s+/g, " ").trim();
  const words = cleaned.split(" ").filter(Boolean);
  const shortWords = words.length > 14 ? [...words.slice(0, 14)] : words;
  // Highlight impactful words (numbers, long nouns, or first 2-3 key words)
  const picks: number[] = [];
  shortWords.forEach((w, idx) => {
    if (/[০-৯0-9]/.test(w) && picks.length < 3) {
      picks.push(idx);
    }
  });
  if (picks.length === 0 && shortWords.length >= 2) {
    picks.push(0, 1);
  }
  return {
    shortHeadline: shortWords.join(" "),
    suggestedHighlights: picks,
  };
}
