export type TemplateCategory =
  | "জাতীয়"
  | "খবর"
  | "ব্রেকিং নিউজ"
  | "নিউজফ্ল্যাশ"
  | "থাম্বনেইল"
  | "উক্তি"
  | "প্রশ্নোত্তর"
  | "মুখোমুখি"
  | "সারা বাংলা"
  | "নাগরিক সংবাদ"
  | "প্রবাস"
  | "খেলাধুলা"
  | "অর্থনীতি"
  | "অর্থ-বাণিজ্য"
  | "প্রযুক্তি"
  | "আন্তর্জাতিক"
  | "চাকরির খোঁজে"
  | "শিক্ষাঙ্গন"
  | "জীবনযাপন"
  | "শিল্প-সাহিত্য"
  | "গনমাধ্যম"
  | "ভিডিও"
  | "ইসলাম"
  | "পিএসডি ডিফল্ট";

export type TemplateLayoutKind =
  | "news-classic"
  | "news-fullbleed"
  | "news-top-split"
  | "news-card-frame"
  | "news-black-minimal"
  | "news-crimson-bottom"
  | "breaking-banner"
  | "quote-editorial"
  | "quote-halftone-arc"
  | "quote-qa-split"
  | "thumbnail-hero"
  | "thumbnail-center-doc"
  | "thumbnail-split-2"
  | "thumbnail-triptych-3"
  | "video-reel"
  | "psd-ultra-frame"
  | "exclusive-glass-neon"
  | "exclusive-magazine-vogue"
  | "exclusive-diagonal-slash"
  | "exclusive-royal-arch"
  | "exclusive-polaroid-editorial"
  | "exclusive-tv-broadcast"
  | "exclusive-vs-poll";

export type PortraitEffect = "normal" | "bw" | "neon-rim" | "duotone";
export type LogoShape = "original" | "square" | "rounded" | "circle" | "pill";
export type LogoBadge = "none" | "glass" | "white" | "auto";
export type LineMode = "auto" | "one" | "two";
export type QuoteIconStyle = "classic" | "bold" | "slash" | "circle" | "none";
export type AlignH = "left" | "center" | "right";
export type AlignV = "top" | "middle" | "bottom";
export type ExportFormat = "png" | "jpeg" | "webp" | "svg";

export interface TemplateColors {
  primaryBg: string;
  secondaryBg: string;
  cardBg: string;
  accent: string;
  quoteIcon: string;
  textColor: string;
  highlightColor: string;
  badgeBg: string;
  badgeText: string;
  footerBg: string;
}

export interface TemplateDefinition {
  slug: string;
  name: string;
  category: TemplateCategory;
  layout: TemplateLayoutKind;
  width: number;
  height: number;
  popularScore: number;
  description: string;
  useCase: string;
  defaultBadge: string;
  defaultFooterCta: string;
  defaultWebsite: string;
  defaultHeadline: string;
  defaultSubheading?: string;
  defaultSpeaker?: string;
  defaultDesignation?: string;
  defaultSource?: string;
  defaultQuestion?: string;
  defaultQuestioner?: string;
  defaultQuestionDate?: string;
  supportsSplitPhoto?: boolean;
  supportsQuestionerPhoto?: boolean;
  isQuote?: boolean;
  isVideoStyle?: boolean;
  defaultMainImage?: string;
  defaultSecondImage?: string;
  defaultQuestionerImage?: string;
  colors: TemplateColors;
}

export type BaseLayerId =
  | "frame"
  | "mainImage"
  | "secondImage"
  | "badge"
  | "headline"
  | "subheading"
  | "footer"
  | "logo";

export interface LayerState {
  id: string;
  name: string;
  type: "base" | "free-text" | "extra-image";
  visible: boolean;
  locked: boolean;
  opacity: number; // 0 to 100
  // For free-text layers
  text?: string;
  fontSize?: number;
  color?: string;
  bgStyle?: "none" | "dark" | "gold" | "teal" | "coral";
  fontFamily?: string;
  // For extra-image layers
  imageDataUrl?: string;
  width?: number;
  height?: number;
  // Position for free-text & extra-image
  x?: number;
  y?: number;
}

export interface PhotoCardState {
  id: string;
  name: string;
  templateSlug: string;
  customWidth?: number;
  customHeight?: number;
  updatedAt: number;
  createdAt: number;
  sourceUrl: string;

  // Text content
  headline: string;
  highlightedWords: number[]; // word indices
  subheading: string;
  badgeText: string;
  footerCta: string;
  websiteUrl: string;

  // Quote & Q&A fields
  speakerName: string;
  speakerDesignation: string;
  quoteSource: string;
  questionText: string;
  questionerName: string;
  questionDate: string;

  // Typography & style
  fontFamily: string;
  lineMode: LineMode;
  fontSizePct: number; // 60 - 160
  lineSpacingPct: number; // 90 - 180
  alignH: AlignH;
  alignV: AlignV;
  headlineX: number;
  headlineY: number;
  textShadow: boolean;
  subheadingSizePct: number;
  subheadingColor: string;

  // Colors (overrides template defaults)
  colors: TemplateColors;
  quoteIconStyle: QuoteIconStyle;
  showDecorations: boolean;
  showSocialIcons: boolean;

  // Images
  mainImage: string; // dataUrl or proxied URL
  mainImageZoom: number; // 50 - 250
  mainImageX: number;
  mainImageY: number;
  imageFrameX?: number;
  imageFrameY?: number;
  imageFrameScale?: number; // 40 - 180
  badgeX?: number;
  badgeY?: number;
  badgeScale?: number; // 50 - 200
  footerX?: number;
  footerY?: number;
  footerScale?: number; // 60 - 160
  speakerX?: number;
  speakerY?: number;
  speakerScale?: number; // 60 - 180
  portraitEffect: PortraitEffect;
  rimColor: string;
  imgBrightness?: number; // 50 - 160 (default 100)
  imgContrast?: number; // 50 - 160 (default 100)
  imgSaturate?: number; // 0 - 200 (default 100)
  imgBlur?: number; // 0 - 12 (default 0)

  secondImage: string;
  secondImageZoom: number;
  secondImageX: number;
  secondImageY: number;

  questionerImage: string;
  customFramePng: string;

  // Logo & Watermark
  logoImage: string;
  showDefaultWatermark: boolean;
  portalName: string;
  logoShape: LogoShape;
  logoBadge: LogoBadge;
  logoSize: number; // 40 - 220
  logoX: number;
  logoY: number;

  // Layers (ordered bottom -> top)
  layers: LayerState[];

  // Preview thumbnail saved in IndexedDB
  thumbnailDataUrl?: string;
}

export interface BrandKit {
  id: string; // always "default"
  portalName: string;
  websiteUrl: string;
  footerCta: string;
  logoImage: string;
  logoShape: LogoShape;
  logoBadge: LogoBadge;
  defaultFont: string;
  primaryColor: string;
  accentColor: string;
  highlightColor: string;
  autoApplyOnNew: boolean;
}

export interface CustomFontRecord {
  id: string;
  name: string;
  dataUrl: string;
  createdAt: number;
}

export interface LicenseState {
  key: string | null;
  plan: "free" | "monthly" | "quarterly" | "lifetime";
  activatedAt: number | null;
  downloadsUsed: number;
  freeLimit: number;
}

export interface ScrapedArticle {
  url: string;
  title: string;
  description: string;
  image: string;
  proxiedImage: string;
  siteName: string;
  publishedTime: string;
  domain: string;
}
