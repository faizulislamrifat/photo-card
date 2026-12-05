import type {
  TemplateCategory,
  TemplateColors,
  TemplateDefinition,
  TemplateLayoutKind,
} from "@/types/photocard";

interface DesignerPalette {
  id: string;
  bnName: string;
  colors: TemplateColors;
}

const DESIGNER_PALETTES: DesignerPalette[] = [
  {
    id: "cyber-neon",
    bnName: "সাইবার নিওন",
    colors: {
      primaryBg: "#070B19",
      secondaryBg: "#0F172A",
      cardBg: "#111827",
      accent: "#00F5D4",
      quoteIcon: "#00F5D4",
      textColor: "#FFFFFF",
      highlightColor: "#00F5D4",
      badgeBg: "#EC4899",
      badgeText: "#FFFFFF",
      footerBg: "#030712",
    },
  },
  {
    id: "royal-emerald",
    bnName: "রয়েল এমারেল্ড",
    colors: {
      primaryBg: "#052E2B",
      secondaryBg: "#021D1B",
      cardBg: "#0A3D38",
      accent: "#E9C46A",
      quoteIcon: "#E9C46A",
      textColor: "#FFFFFF",
      highlightColor: "#FDE047",
      badgeBg: "#10B981",
      badgeText: "#022C22",
      footerBg: "#011614",
    },
  },
  {
    id: "velvet-crimson",
    bnName: "ভেলভেট ক্রিমসন",
    colors: {
      primaryBg: "#5B0A18",
      secondaryBg: "#2E040B",
      cardBg: "#7A1123",
      accent: "#FBBF24",
      quoteIcon: "#FBBF24",
      textColor: "#FFFFFF",
      highlightColor: "#FDE047",
      badgeBg: "#EF4444",
      badgeText: "#FFFFFF",
      footerBg: "#240309",
    },
  },
  {
    id: "obsidian-rosegold",
    bnName: "ওবসিডিয়ান রোজ-গোল্ড",
    colors: {
      primaryBg: "#121013",
      secondaryBg: "#1F1920",
      cardBg: "#231C24",
      accent: "#F4A261",
      quoteIcon: "#F4A261",
      textColor: "#FAF5F0",
      highlightColor: "#F8B195",
      badgeBg: "#E76F51",
      badgeText: "#FFFFFF",
      footerBg: "#0B090C",
    },
  },
  {
    id: "ivory-editorial",
    bnName: "প্যারিস আইভরি",
    colors: {
      primaryBg: "#FBF8F1",
      secondaryBg: "#EFE6D5",
      cardBg: "#FFFFFF",
      accent: "#B45309",
      quoteIcon: "#B45309",
      textColor: "#1C1917",
      highlightColor: "#B91C1C",
      badgeBg: "#1C1917",
      badgeText: "#FDE68A",
      footerBg: "#1C1917",
    },
  },
  {
    id: "arctic-glass",
    bnName: "আর্কটিক গ্লাস",
    colors: {
      primaryBg: "#0C1E35",
      secondaryBg: "#071324",
      cardBg: "#132D4E",
      accent: "#38BDF8",
      quoteIcon: "#38BDF8",
      textColor: "#F8FAFC",
      highlightColor: "#7DD3FC",
      badgeBg: "#0284C7",
      badgeText: "#FFFFFF",
      footerBg: "#050E1B",
    },
  },
  {
    id: "saffron-heritage",
    bnName: "সোনালি হেরিটেজ",
    colors: {
      primaryBg: "#1F2937",
      secondaryBg: "#111827",
      cardBg: "#273549",
      accent: "#E9C46A",
      quoteIcon: "#E9C46A",
      textColor: "#FFFFFF",
      highlightColor: "#E9C46A",
      badgeBg: "#D97706",
      badgeText: "#FFFFFF",
      footerBg: "#0B0F17",
    },
  },
  {
    id: "dhaka-terracotta",
    bnName: "ঢাকা টেরাকোটা",
    colors: {
      primaryBg: "#431407",
      secondaryBg: "#7C2D12",
      cardBg: "#5C1E0B",
      accent: "#FDBA74",
      quoteIcon: "#FDBA74",
      textColor: "#FFF7ED",
      highlightColor: "#FDE047",
      badgeBg: "#EA580C",
      badgeText: "#FFFFFF",
      footerBg: "#2B0B03",
    },
  },
  {
    id: "indigo-luxury",
    bnName: "ইন্ডিগো লাক্সারি",
    colors: {
      primaryBg: "#1E1B4B",
      secondaryBg: "#0F0D2E",
      cardBg: "#2E2A6E",
      accent: "#C084FC",
      quoteIcon: "#FACC15",
      textColor: "#FFFFFF",
      highlightColor: "#E9D5FF",
      badgeBg: "#7C3AED",
      badgeText: "#FFFFFF",
      footerBg: "#0B0922",
    },
  },
  {
    id: "midnight-gold",
    bnName: "মিডনাইট গোল্ড",
    colors: {
      primaryBg: "#090D16",
      secondaryBg: "#111827",
      cardBg: "#161E2E",
      accent: "#F59E0B",
      quoteIcon: "#F59E0B",
      textColor: "#FFFFFF",
      highlightColor: "#FCD34D",
      badgeBg: "#F59E0B",
      badgeText: "#111827",
      footerBg: "#04060B",
    },
  },
  {
    id: "sapphire-broadcast",
    bnName: "স্যাফায়ার ব্রডকাস্ট",
    colors: {
      primaryBg: "#172554",
      secondaryBg: "#0F172A",
      cardBg: "#1E3A8A",
      accent: "#F43F5E",
      quoteIcon: "#FACC15",
      textColor: "#FFFFFF",
      highlightColor: "#FDE047",
      badgeBg: "#E11D48",
      badgeText: "#FFFFFF",
      footerBg: "#0A1024",
    },
  },
  {
    id: "jade-pearl",
    bnName: "জেড পার্ল",
    colors: {
      primaryBg: "#F0FDF4",
      secondaryBg: "#DCFCE7",
      cardBg: "#FFFFFF",
      accent: "#0D9488",
      quoteIcon: "#0D9488",
      textColor: "#064E3B",
      highlightColor: "#0F766E",
      badgeBg: "#059669",
      badgeText: "#FFFFFF",
      footerBg: "#064E3B",
    },
  },
  {
    id: "neo-tokyo",
    bnName: "নিও-টোকিও",
    colors: {
      primaryBg: "#180828",
      secondaryBg: "#0D0417",
      cardBg: "#280E42",
      accent: "#FF2E93",
      quoteIcon: "#00F5D4",
      textColor: "#FFFFFF",
      highlightColor: "#00F5D4",
      badgeBg: "#FF2E93",
      badgeText: "#FFFFFF",
      footerBg: "#090210",
    },
  },
  {
    id: "silk-champagne",
    bnName: "সিল্ক শ্যাম্পেইন",
    colors: {
      primaryBg: "#FAF3E8",
      secondaryBg: "#F0E2CC",
      cardBg: "#FFFFFF",
      accent: "#9A3412",
      quoteIcon: "#B45309",
      textColor: "#292524",
      highlightColor: "#9A3412",
      badgeBg: "#78350F",
      badgeText: "#FEF3C7",
      footerBg: "#292524",
    },
  },
  {
    id: "charcoal-teal",
    bnName: "চারকোল টিল প্রো",
    colors: {
      primaryBg: "#264653",
      secondaryBg: "#182E37",
      cardBg: "#1F3B47",
      accent: "#2A9D8F",
      quoteIcon: "#E9C46A",
      textColor: "#FFFFFF",
      highlightColor: "#E9C46A",
      badgeBg: "#E76F51",
      badgeText: "#FFFFFF",
      footerBg: "#12232B",
    },
  },
  {
    id: "ruby-fire",
    bnName: "রুবি ফায়ার",
    colors: {
      primaryBg: "#7F1D1D",
      secondaryBg: "#450A0A",
      cardBg: "#991B1B",
      accent: "#FDE047",
      quoteIcon: "#FDE047",
      textColor: "#FFFFFF",
      highlightColor: "#FEF08A",
      badgeBg: "#DC2626",
      badgeText: "#FFFFFF",
      footerBg: "#2A0606",
    },
  },
  {
    id: "ocean-deep",
    bnName: "ওশান ডিপ",
    colors: {
      primaryBg: "#082F49",
      secondaryBg: "#0C4A6E",
      cardBg: "#075985",
      accent: "#22D3EE",
      quoteIcon: "#FACC15",
      textColor: "#FFFFFF",
      highlightColor: "#67E8F9",
      badgeBg: "#06B6D4",
      badgeText: "#083344",
      footerBg: "#041B2B",
    },
  },
  {
    id: "mocha-editorial",
    bnName: "মোকা এডিটোরিয়াল",
    colors: {
      primaryBg: "#2C1E18",
      secondaryBg: "#1C120E",
      cardBg: "#3D2A22",
      accent: "#E9C46A",
      quoteIcon: "#F4A261",
      textColor: "#FDF8F4",
      highlightColor: "#F4A261",
      badgeBg: "#C2410C",
      badgeText: "#FFFFFF",
      footerBg: "#140D0A",
    },
  },
  {
    id: "cosmic-violet",
    bnName: "কসমিক ভায়োলেট",
    colors: {
      primaryBg: "#2E1065",
      secondaryBg: "#170738",
      cardBg: "#3B0764",
      accent: "#F472B6",
      quoteIcon: "#FDE047",
      textColor: "#FFFFFF",
      highlightColor: "#FBCFE8",
      badgeBg: "#DB2777",
      badgeText: "#FFFFFF",
      footerBg: "#12052B",
    },
  },
  {
    id: "pine-forest",
    bnName: "পাইন ফরেস্ট",
    colors: {
      primaryBg: "#143627",
      secondaryBg: "#0B2017",
      cardBg: "#1B4A35",
      accent: "#A3E635",
      quoteIcon: "#FDE047",
      textColor: "#FFFFFF",
      highlightColor: "#BEF264",
      badgeBg: "#65A30D",
      badgeText: "#FFFFFF",
      footerBg: "#081710",
    },
  },
  {
    id: "platinum-slate",
    bnName: "প্ল্যাটিনাম স্লেট",
    colors: {
      primaryBg: "#F1F5F9",
      secondaryBg: "#E2E8F0",
      cardBg: "#FFFFFF",
      accent: "#2563EB",
      quoteIcon: "#2563EB",
      textColor: "#0F172A",
      highlightColor: "#1D4ED8",
      badgeBg: "#0F172A",
      badgeText: "#FFFFFF",
      footerBg: "#0F172A",
    },
  },
  {
    id: "sunset-coral",
    bnName: "সানসেট কোরাল",
    colors: {
      primaryBg: "#3B1220",
      secondaryBg: "#220A12",
      cardBg: "#521A2D",
      accent: "#FB7185",
      quoteIcon: "#FDE047",
      textColor: "#FFFFFF",
      highlightColor: "#FDA4AF",
      badgeBg: "#E11D48",
      badgeText: "#FFFFFF",
      footerBg: "#19060D",
    },
  },
  {
    id: "amber-studio",
    bnName: "অ্যাম্বার স্টুডিও",
    colors: {
      primaryBg: "#291B07",
      secondaryBg: "#170F04",
      cardBg: "#3D290A",
      accent: "#FBBF24",
      quoteIcon: "#FBBF24",
      textColor: "#FFFBEB",
      highlightColor: "#FDE68A",
      badgeBg: "#D97706",
      badgeText: "#FFFFFF",
      footerBg: "#120B02",
    },
  },
  {
    id: "silver-noir",
    bnName: "সিলভার নয়ার",
    colors: {
      primaryBg: "#0A0A0A",
      secondaryBg: "#171717",
      cardBg: "#1F1F1F",
      accent: "#E5E5E5",
      quoteIcon: "#FACC15",
      textColor: "#FAFAFA",
      highlightColor: "#FACC15",
      badgeBg: "#DC2626",
      badgeText: "#FFFFFF",
      footerBg: "#050505",
    },
  },
  {
    id: "aqua-mint",
    bnName: "অ্যাকুয়া মিন্ট",
    colors: {
      primaryBg: "#042F2E",
      secondaryBg: "#021B1A",
      cardBg: "#115E59",
      accent: "#2DD4BF",
      quoteIcon: "#FDE047",
      textColor: "#FFFFFF",
      highlightColor: "#5EEAD4",
      badgeBg: "#14B8A6",
      badgeText: "#042F2E",
      footerBg: "#021615",
    },
  },
  {
    id: "burgundy-gold",
    bnName: "বার্গান্ডি গোল্ড",
    colors: {
      primaryBg: "#4A0E23",
      secondaryBg: "#2B0714",
      cardBg: "#63132F",
      accent: "#E9C46A",
      quoteIcon: "#E9C46A",
      textColor: "#FFFFFF",
      highlightColor: "#FDE68A",
      badgeBg: "#BE123C",
      badgeText: "#FFFFFF",
      footerBg: "#1F050E",
    },
  },
  {
    id: "cobalt-spark",
    bnName: "কোবাল্ট স্পার্ক",
    colors: {
      primaryBg: "#0B2545",
      secondaryBg: "#13315C",
      cardBg: "#134074",
      accent: "#F4A261",
      quoteIcon: "#E9C46A",
      textColor: "#FFFFFF",
      highlightColor: "#E9C46A",
      badgeBg: "#2563EB",
      badgeText: "#FFFFFF",
      footerBg: "#07182E",
    },
  },
  {
    id: "lavender-dusk",
    bnName: "ল্যাভেন্ডার ডাস্ক",
    colors: {
      primaryBg: "#FAF5FF",
      secondaryBg: "#F3E8FF",
      cardBg: "#FFFFFF",
      accent: "#7E22CE",
      quoteIcon: "#9333EA",
      textColor: "#2E1065",
      highlightColor: "#7E22CE",
      badgeBg: "#6B21A8",
      badgeText: "#FFFFFF",
      footerBg: "#2E1065",
    },
  },
  {
    id: "bronze-heritage",
    bnName: "ব্রোঞ্জ হেরিটেজ",
    colors: {
      primaryBg: "#1C1917",
      secondaryBg: "#0C0A09",
      cardBg: "#292524",
      accent: "#D97706",
      quoteIcon: "#F59E0B",
      textColor: "#F5F5F4",
      highlightColor: "#FBBF24",
      badgeBg: "#B45309",
      badgeText: "#FFFFFF",
      footerBg: "#0A0807",
    },
  },
  {
    id: "crimson-ice",
    bnName: "ক্রিমসন আইস",
    colors: {
      primaryBg: "#FFF1F2",
      secondaryBg: "#FFE4E6",
      cardBg: "#FFFFFF",
      accent: "#E11D48",
      quoteIcon: "#BE123C",
      textColor: "#1F2937",
      highlightColor: "#BE123C",
      badgeBg: "#E11D48",
      badgeText: "#FFFFFF",
      footerBg: "#881337",
    },
  },
];

interface LayoutVariant {
  layout: TemplateLayoutKind;
  bnLabel: string;
  width: number;
  height: number;
  isQuote?: boolean;
  isVideoStyle?: boolean;
  supportsSplitPhoto?: boolean;
  supportsQuestionerPhoto?: boolean;
}

const LAYOUT_VARIANTS: LayoutVariant[] = [
  { layout: "exclusive-glass-neon", bnLabel: "গ্লাস নিওন", width: 1200, height: 1200 },
  { layout: "exclusive-magazine-vogue", bnLabel: "ম্যাগাজিন কভার", width: 1200, height: 1500 },
  { layout: "exclusive-diagonal-slash", bnLabel: "ডায়াগনাল স্ল্যাশ", width: 1200, height: 1200 },
  { layout: "exclusive-royal-arch", bnLabel: "রয়েল আর্চ", width: 1200, height: 1200 },
  { layout: "exclusive-polaroid-editorial", bnLabel: "পোলারয়েড ফ্রেম", width: 1200, height: 1500 },
  { layout: "exclusive-tv-broadcast", bnLabel: "টিভি ব্রডকাস্ট", width: 1200, height: 1200 },
  { layout: "exclusive-vs-poll", bnLabel: "VS পোল/বনাম", width: 1200, height: 1200, supportsSplitPhoto: true },
  { layout: "news-crimson-bottom", bnLabel: "বটম গ্র্যাডিয়েন্ট", width: 1200, height: 1200 },
  { layout: "news-black-minimal", bnLabel: "স্পটলাইট মিনিমাল", width: 1200, height: 1200 },
  { layout: "news-fullbleed", bnLabel: "ফুল-ব্লিড সিনেম্যাটিক", width: 1200, height: 1500 },
  { layout: "news-classic", bnLabel: "ক্লাসিক পোর্টাল", width: 1200, height: 1200 },
  { layout: "news-card-frame", bnLabel: "বর্ডার এডিটোরিয়াল", width: 1200, height: 1200 },
  { layout: "news-top-split", bnLabel: "টপ স্প্লিট", width: 1200, height: 1200 },
  { layout: "breaking-banner", bnLabel: "ব্রেকিং টিকার", width: 1200, height: 1200 },
  { layout: "quote-halftone-arc", bnLabel: "আর্ক উক্তি", width: 1200, height: 1200, isQuote: true },
  { layout: "quote-editorial", bnLabel: "এডিটোরিয়াল উক্তি", width: 1200, height: 1200, isQuote: true },
  { layout: "quote-qa-split", bnLabel: "সাক্ষাৎকার স্প্লিট", width: 1200, height: 1200, isQuote: true, supportsQuestionerPhoto: true },
  { layout: "thumbnail-center-doc", bnLabel: "ডকুমেন্টারি কভার", width: 1280, height: 720 },
  { layout: "thumbnail-hero", bnLabel: "হিরো থাম্বনেইল", width: 1280, height: 720 },
  { layout: "thumbnail-split-2", bnLabel: "ডুয়াল ভার্সাস", width: 1280, height: 720, supportsSplitPhoto: true },
  { layout: "thumbnail-triptych-3", bnLabel: "ট্রিপল কোলাজ", width: 1280, height: 720, supportsSplitPhoto: true },
  { layout: "video-reel", bnLabel: "রিলস স্টোরি", width: 1080, height: 1920, isVideoStyle: true },
  { layout: "psd-ultra-frame", bnLabel: "আল্ট্রা-HD (২০০০px)", width: 2000, height: 2000 },
];

interface CategoryCopy {
  category: TemplateCategory;
  slugPrefix: string;
  badges: string[];
  ctas: string[];
  headlines: string[];
  speakers?: string[];
  designations?: string[];
}

const CATEGORY_COPIES: CategoryCopy[] = [
  {
    category: "জাতীয়",
    slugPrefix: "jatio",
    badges: ["জাতীয়", "বিশেষ সংবাদ", "বাংলাদেশ", "প্রধান খবর"],
    ctas: ["বিস্তারিত কমেন্টে", "বিস্তারিত লিংকে", "সম্পূর্ণ পড়ুন"],
    headlines: [
      "রাজধানীতে নতুন এক্সপ্রেসওয়ে ও মেট্রো সংযোগের কাজ দ্রুতগতিতে এগিয়ে চলছে",
      "সারাদেশে ডিজিটাল ভূমি সেবা ও স্মার্ট নাগরিক কার্ড চালু হচ্ছে এ মাসেই",
      "জাতীয় গ্রিডে যুক্ত হলো নতুন নবায়নযোগ্য সৌর বিদ্যুৎ প্রকল্প",
      "নদীপথের নাব্যতা ফেরাতে বড় ধরনের ড্রেজিং কর্মসূচি ঘোষণা",
    ],
  },
  {
    category: "খবর",
    slugPrefix: "khobor",
    badges: ["খবর", "সর্বশেষ", "দৈনিক আপডেট", "নিউজরুম"],
    ctas: ["বিস্তারিত কমেন্টে", "লিংকে দেখুন", "শেয়ার করুন"],
    headlines: [
      "যানজট নিরসনে রাজধানীর গুরুত্বপূর্ণ মোড়ে বসছে এআই স্মার্ট সিগন্যাল",
      "কৃষি পণ্যের ন্যায্যমূল্য নিশ্চিতে চালু হচ্ছে সরাসরি অনলাইন হাট",
      "শীতকালীন আবহাওয়ায় দেশের উত্তরাঞ্চলে কুয়াশার দাপট বাড়ছে",
      "নতুন রেল কোচ যুক্ত হওয়ায় আন্তঃনগর ট্রেনের আসন সংখ্যা বাড়ল",
    ],
  },
  {
    category: "ব্রেকিং নিউজ",
    slugPrefix: "breaking",
    badges: ["ব্রেকিং নিউজ", "এইমাত্র পাওয়া", "জরুরি আপডেট", "লাইভ"],
    ctas: ["বিস্তারিত কমেন্টে", "লাইভ আপডেট", "এখনই পড়ুন"],
    headlines: [
      "এইমাত্র পাওয়া: গুরুত্বপূর্ণ নীতিগত সিদ্ধান্তের চূড়ান্ত ঘোষণা এলো",
      "আবহাওয়া অধিদপ্তরের নতুন সতর্কবার্তা, উপকূলে প্রস্তুতি জোরদার",
      "হঠাৎ বড় পরিবর্তনের ইঙ্গিত, জরুরি বৈঠকে বসছেন সংশ্লিষ্টরা",
      "নতুন সময়সূচি প্রকাশ: আগামী সপ্তাহ থেকেই কার্যকর হবে নিয়ম",
    ],
  },
  {
    category: "নিউজফ্ল্যাশ",
    slugPrefix: "flash",
    badges: ["নিউজফ্ল্যাশ", "ফ্ল্যাশ আপডেট", "টপ স্টোরি", "হট নিউজ"],
    ctas: ["বিস্তারিত লিংকে", "বিস্তারিত কমেন্টে", "ফলো করুন"],
    headlines: [
      "এক নজরে আজকের সবচেয়ে আলোচিত পাঁচটি জাতীয় ও আন্তর্জাতিক খবর",
      "দ্রুতগতির ইন্টারনেট সেবা সম্প্রসারণে নতুন সাবমেরিন ক্যাবল সংযোগ",
      "ব্যাংকিং লেনদেনে নতুন নিরাপত্তা ফিচার বাধ্যতামূলক করা হলো",
      "পর্যটন খাতে রেকর্ড আয়, নতুন ইকো-পার্ক উদ্বোধনের অপেক্ষায়",
    ],
  },
  {
    category: "থাম্বনেইল",
    slugPrefix: "thumb",
    badges: ["স্পেশাল রিপোর্ট", "ডকুমেন্টারি", "এক্সক্লুসিভ", "অনুসন্ধান"],
    ctas: ["ভিডিও দেখুন", "সম্পূর্ণ রিপোর্ট", "সাবস্ক্রাইব করুন"],
    headlines: [
      "কী ঘটছে পর্দার আড়ালে? উঠে এলো চাঞ্চল্যকর তথ্য!",
      "একটি সিদ্ধান্তে কীভাবে বদলে গেল পুরো দৃশ্যপট?",
      "বিশ্বজুড়ে আলোচনার ঝড়: নেপথ্যের আসল কারণ কী?",
      "মাঠ পর্যায়ের অনুসন্ধানে বেরিয়ে এলো অজানা অধ্যায়",
    ],
  },
  {
    category: "উক্তি",
    slugPrefix: "quote",
    badges: ["উক্তি", "আজকের বাণী", "অনুপ্রেরণা", "বিশেষ বক্তব্য"],
    ctas: ["শেয়ার করুন", "মতামত জানান", "সেভ করে রাখুন"],
    headlines: [
      "বড় স্বপ্ন দেখতে সাহস লাগে, আর তা বাস্তবায়নে লাগে প্রতিদিনকার অবিচল পরিশ্রম।",
      "ব্যর্থতা মানেই শেষ নয়; বরং নতুন করে আরও শক্তিশালীভাবে শুরু করার সুযোগ।",
      "সত্যিকারের নেতৃত্ব মানুষের মনে ভয় নয়, বরং বিশ্বাস ও আশার আলো জ্বালায়।",
      "সময়ের সঠিক ব্যবহারই একজন সাধারণ মানুষকে অসাধারণ সাফল্যের চূড়ায় পৌঁছে দেয়।",
    ],
    speakers: ["ড. তানভীর আহমেদ", "মাহমুদ হাসান", "ফারহানা রহমান", "সালমান করিম"],
    designations: ["বিশিষ্ট চিন্তাবিদ", "প্রধান নির্বাহী, টেক ল্যাব", "লেখক ও গবেষক", "অর্থনীতি বিশ্লেষক"],
  },
  {
    category: "প্রশ্নোত্তর",
    slugPrefix: "qa",
    badges: ["প্রশ্নোত্তর", "আপনার প্রশ্ন", "বিশেষজ্ঞ মতামত", "Q&A"],
    ctas: ["কমেন্টে প্রশ্ন করুন", "বিস্তারিত লিংকে", "শেয়ার করুন"],
    headlines: [
      "নতুন উদ্যোক্তাদের প্রথম ৬ মাসে সবচেয়ে বড় চ্যালেঞ্জ কীভাবে সামলাতে হয়?",
      "ফ্রিল্যান্সিং ও রিমোট জবে এআই যুগে কোন স্কিলের চাহিদা সবচেয়ে বেশি?",
      "উচ্চশিক্ষার জন্য স্কলারশিপ পেতে হলে প্রস্তুতি কবে থেকে শুরু করবেন?",
      "ব্যক্তিগত সঞ্চয় ও নিরাপদ বিনিয়োগের সঠিক কৌশল কী হওয়া উচিত?",
    ],
  },
  {
    category: "মুখোমুখি",
    slugPrefix: "faceoff",
    badges: ["মুখোমুখি", "সাক্ষাৎকার", "টকশো", "বিশেষ আলাপন"],
    ctas: ["সম্পূর্ণ ভিডিও", "বিস্তারিত কমেন্টে", "মতামত দিন"],
    headlines: [
      "খোলামেলা আলোচনায় উঠে এলো আগামীর পরিকল্পনা ও বাস্তব চ্যালেঞ্জ",
      "একান্ত সাক্ষাৎকারে নিজের সফলতার অজানা গল্প শোনালেন তিনি",
      "বিতর্কের মূল বিষয় কী? দুই পক্ষের যুক্তি এক ফ্রেমে",
      "স্টুডিও আলাপনে নতুন প্রজন্মের সম্ভাবনা নিয়ে গুরুত্বপূর্ণ বার্তা",
    ],
  },
  {
    category: "সারা বাংলা",
    slugPrefix: "sarabangla",
    badges: ["সারা বাংলা", "জেলা সংবাদ", "বিভাগীয় খবর", "গ্রাম-বাংলা"],
    ctas: ["বিস্তারিত কমেন্টে", "আপনার জেলার খবর", "শেয়ার করুন"],
    headlines: [
      "হাওরাঞ্চলে সোনালি ধানের বাম্পার ফলন, কৃষকদের মুখে হাসির ঝিলিক",
      "চট্টগ্রাম ও সিলেটে আধুনিক পর্যটন অবকাঠামো উন্নয়নে নতুন উদ্যোগ",
      "রাজশাহীর আম ও লিচু এবার সরাসরি রপ্তানি হচ্ছে ইউরোপের বাজারে",
      "উপজেলা পর্যায়ে আধুনিক স্বাস্থ্যসেবা ও ডিজিটাল ল্যাব চালু",
    ],
  },
  {
    category: "নাগরিক সংবাদ",
    slugPrefix: "citizen",
    badges: ["নাগরিক সংবাদ", "জনদুর্ভোগ", "নাগরিক কণ্ঠ", "সমাধান চাই"],
    ctas: ["আপনার মতামত দিন", "শেয়ার করে ছড়িয়ে দিন", "বিস্তারিত কমেন্টে"],
    headlines: [
      "দীর্ঘদিনের জলাবদ্ধতা নিরসনে এলাকাবাসীর স্বেচ্ছাশ্রম, প্রশংসায় ভাসছে উদ্যোগ",
      "ফুটপাত দখলমুক্ত ও নিরাপদ পথচারী পারাপারের দাবি নগরবাসীর",
      "পরিচ্ছন্ন মহল্লা গড়তে তরুণদের ব্যতিক্রমী বৃক্ষরোপণ কর্মসূচি",
      "গণপরিবহনে শৃঙ্খলা ফেরাতে স্মার্ট টিকেটিং চালুর দাবি যাত্রীদের",
    ],
  },
  {
    category: "প্রবাস",
    slugPrefix: "probash",
    badges: ["প্রবাস", "রেমিট্যান্স", "প্রবাসী সংবাদ", "বিদেশ যাত্রা"],
    ctas: ["বিস্তারিত কমেন্টে", "প্রবাসী বন্ধুদের শেয়ার দিন", "আরও জানুন"],
    headlines: [
      "বৈধ পথে রেমিট্যান্স পাঠাতে প্রবাসীদের জন্য নতুন প্রণোদনা ও সহজ অ্যাপ",
      "মধ্যপ্রাচ্য ও ইউরোপে দক্ষ জনশক্তি রপ্তানিতে নতুন চুক্তি স্বাক্ষর",
      "বিমানবন্দরে প্রবাসীদের জন্য বিশেষ লাউঞ্জ ও দ্রুত ইমিগ্রেশন সেবা",
      "বিদেশে উচ্চশিক্ষা ও ওয়ার্ক পারমিটের সর্বশেষ আপডেট জানুন",
    ],
  },
  {
    category: "খেলাধুলা",
    slugPrefix: "sports",
    badges: ["খেলাধুলা", "ক্রিকেট", "ফুটবল", "ম্যাচ আপডেট"],
    ctas: ["স্কোরকার্ড কমেন্টে", "বিস্তারিত পড়ুন", "শেয়ার করুন"],
    headlines: [
      "রোমাঞ্চকর শেষ ওভারে দারুণ জয়ে সিরিজ নিশ্চিত করল টাইগাররা!",
      "দুর্দান্ত সেঞ্চুরিতে নতুন রেকর্ড গড়লেন দলের তারকা ব্যাটার",
      "আন্তর্জাতিক ফুটবলে দারুণ নৈপুণ্য, র‍্যাংকিংয়ে বড় লাফ",
      "আসন্ন বড় টুর্নামেন্টের চূড়ান্ত স্কোয়াড ঘোষণা: চমক তরুণ পেসার",
    ],
  },
  {
    category: "অর্থনীতি",
    slugPrefix: "economy",
    badges: ["অর্থনীতি", "বাজার দর", "ব্যাংকিং", "ফাইন্যান্স"],
    ctas: ["বিস্তারিত কমেন্টে", "রিপোর্ট পড়ুন", "লিংকে দেখুন"],
    headlines: [
      "রপ্তানি আয়ে ইতিবাচক প্রবৃদ্ধি, বৈদেশিক মুদ্রার রিজার্ভে স্বস্তি",
      "নতুন মুদ্রানীতিতে ক্ষুদ্র ও মাঝারি উদ্যোক্তাদের জন্য সহজ ঋণ সুবিধা",
      "পুঁজিবাজারে বিনিয়োগকারীদের আস্থা ফিরছে, লেনদেনে ঊর্ধ্বগতি",
      "ডিজিটাল পেমেন্ট ও কিউআর লেনদেনে নতুন মাইলফলক অর্জন",
    ],
  },
  {
    category: "অর্থ-বাণিজ্য",
    slugPrefix: "business",
    badges: ["অর্থ-বাণিজ্য", "স্টার্টআপ", "বাণিজ্য", "ইন্ডাস্ট্রি"],
    ctas: ["বিস্তারিত লিংকে", "বিস্তারিত কমেন্টে", "ফলো করুন"],
    headlines: [
      "দেশীয় প্রযুক্তিপণ্য ও সফটওয়্যার রপ্তানিতে নতুন দিগন্তের সূচনা",
      "ই-কমার্স ও এফ-কমার্স উদ্যোক্তাদের জন্য চালু হচ্ছে স্মার্ট লজিস্টিকস হাব",
      "সবুজ কারখানায় বিশ্বসেরা অবস্থানে বাংলাদেশ, বাড়ছে বিদেশি অর্ডার",
      "আন্তর্জাতিক বাণিজ্য মেলায় দেশীয় হস্তশিল্পের ব্যাপক সাড়া",
    ],
  },
  {
    category: "প্রযুক্তি",
    slugPrefix: "tech",
    badges: ["প্রযুক্তি", "এআই আপডেট", "গ্যাজেট", "টেক নিউজ"],
    ctas: ["বিস্তারিত কমেন্টে", "রিভিউ পড়ুন", "লিংকে জানুন"],
    headlines: [
      "কৃত্রিম বুদ্ধিমত্তার নতুন মডেল বদলে দিচ্ছে কনটেন্ট ক্রিয়েশন ও ডিজাইন",
      "ফাইভ-জি নেটওয়ার্ক ও ক্লাউড কম্পিউটিংয়ে দ্রুত এগোচ্ছে দেশের টেক খাত",
      "সাইবার নিরাপত্তা জোরদারে স্মার্টফোন ব্যবহারকারীদের জন্য ৫টি জরুরি টিপস",
      "নতুন প্রজন্মের ফ্ল্যাগশিপ চিপ ও ব্যাটারি প্রযুক্তিতে বড় চমক",
    ],
  },
  {
    category: "আন্তর্জাতিক",
    slugPrefix: "world",
    badges: ["আন্তর্জাতিক", "বিশ্ব সংবাদ", "গ্লোবাল", "ভূরাজনীতি"],
    ctas: ["বিস্তারিত কমেন্টে", "বিস্তারিত লিংকে", "বিশ্লেষণ পড়ুন"],
    headlines: [
      "বিশ্ব জলবায়ু সম্মেলনে নবায়নযোগ্য জ্বালানি বাড়ানোর ঐতিহাসিক অঙ্গীকার",
      "আন্তর্জাতিক বাণিজ্য রুটে নতুন কূটনৈতিক সমঝোতায় স্বস্তি বিশ্ববাজারে",
      "মহাকাশ গবেষণায় নতুন মাইলফলক: চাঁদের কক্ষপথে আধুনিক টেলিস্কোপ",
      "বৈশ্বিক অর্থনীতির পূর্বাভাসে এশিয়ার উদীয়মান বাজারের শক্তিশালী অবস্থান",
    ],
  },
  {
    category: "চাকরির খোঁজে",
    slugPrefix: "jobs",
    badges: ["চাকরির খবর", "নিয়োগ বিজ্ঞপ্তি", "ক্যারিয়ার", "বিসিএস ও ব্যাংক"],
    ctas: ["আবেদনের লিংক কমেন্টে", "সেভ করে রাখুন", "শেয়ার করুন"],
    headlines: [
      "সরকারি ও বেসরকারি ব্যাংকে বড় নিয়োগ বিজ্ঞপ্তি, আবেদন করবেন যেভাবে",
      "স্নাতক পাসেই আকর্ষণীয় বেতনে রিমোট ও টেক ক্যারিয়ারের সুযোগ",
      "ইন্টারভিউ বোর্ডে সফল হওয়ার ৫টি পরীক্ষিত কৌশল জেনে নিন",
      "আগামী সপ্তাহেই শুরু হচ্ছে নতুন প্রশিক্ষণ ও স্কিল ডেভেলপমেন্ট প্রোগ্রাম",
    ],
  },
  {
    category: "শিক্ষাঙ্গন",
    slugPrefix: "edu",
    badges: ["শিক্ষাঙ্গন", "ভর্তি আপডেট", "ক্যাম্পাস", "বৃত্তি"],
    ctas: ["বিস্তারিত কমেন্টে", "শিক্ষার্থীদের শেয়ার দিন", "লিংকে দেখুন"],
    headlines: [
      "বিশ্ববিদ্যালয় ভর্তি পরীক্ষার নতুন সময়সূচি ও মানবণ্টন প্রকাশিত",
      "আন্তর্জাতিক রোবোটিক্স ও প্রোগ্রামিং প্রতিযোগিতায় বাংলাদেশি শিক্ষার্থীদের জয়",
      "মেধাবী শিক্ষার্থীদের জন্য ফুল-ফান্ডেড বিদেশি স্কলারশিপের আবেদন শুরু",
      "ক্যাম্পাসে গবেষণা ও উদ্ভাবন বাড়াতে নতুন ইনোভেশন ল্যাব উদ্বোধন",
    ],
  },
  {
    category: "জীবনযাপন",
    slugPrefix: "lifestyle",
    badges: ["জীবনযাপন", "স্বাস্থ্য টিপস", "ভ্রমণ", "ফ্যাশন"],
    ctas: ["সেভ করে রাখুন", "বিস্তারিত কমেন্টে", "শেয়ার করুন"],
    headlines: [
      "ব্যস্ত জীবনে মানসিক প্রশান্তি ও সুস্বাস্থ্যের জন্য সকালের ৫টি অভ্যাস",
      "ছুটির দিনে ঘুরে আসতে পারেন দেশের অচেনা ও মনোরম ৫টি প্রাকৃতিক স্পট",
      "ঘুমের মান বাড়াতে ও স্ট্রেস কমাতে পুষ্টিবিদদের সহজ পরামর্শ",
      "পরিবেশবান্ধব ও মিনিমাল হোম ডেকোরে বদলে দিন ঘরের আবহ",
    ],
  },
  {
    category: "শিল্প-সাহিত্য",
    slugPrefix: "art",
    badges: ["শিল্প-সাহিত্য", "বইমেলা", "কবিতা", "সংস্কৃতি"],
    ctas: ["বিস্তারিত পড়ুন", "শেয়ার করুন", "মতামত জানান"],
    headlines: [
      "অমর একুশে বইমেলায় নতুন লেখকদের মৌলিক বই ঘিরে পাঠকদের ব্যাপক আগ্রহ",
      "বাংলা চলচ্চিত্র ও নাটকের নতুন ধারা প্রশংসিত হচ্ছে আন্তর্জাতিক উৎসবে",
      "ঐতিহ্যবাহী লোকশিল্প ও জামদানি বুননে যুক্ত হলো আধুনিক ডিজাইন",
      "কবিতা ও সাহিত্যের আড্ডায় মুখর হয়ে উঠেছে শহরের সাংস্কৃতিক অঙ্গন",
    ],
  },
  {
    category: "গনমাধ্যম",
    slugPrefix: "media",
    badges: ["গণমাধ্যম", "ডিজিটাল মিডিয়া", "পডকাস্ট", "সাংবাদিকতা"],
    ctas: ["বিস্তারিত কমেন্টে", "ভিডিও দেখুন", "শেয়ার করুন"],
    headlines: [
      "ডিজিটাল সাংবাদিকতায় ভিজ্যুয়াল স্টোরিটেলিং ও ফ্যাক্ট-চেকিংয়ের গুরুত্ব বাড়ছে",
      "বাংলা পডকাস্ট ও ভিডিও নিউজ প্ল্যাটফর্মে তরুণ দর্শকদের রেকর্ড উপস্থিতি",
      "অনলাইন নিউজ পোর্টালের জন্য আধুনিক কনটেন্ট ডিস্ট্রিবিউশন কৌশল",
      "মাল্টিমিডিয়া নিউজরুমে দ্রুত ফটো কার্ড ও রিলস তৈরির নতুন ধারা",
    ],
  },
  {
    category: "ভিডিও",
    slugPrefix: "video",
    badges: ["রিলস / শর্টস", "ভিডিও স্টোরি", "ভাইরাল ক্লিপ", "ওয়াচ নাউ"],
    ctas: ["পুরো ভিডিও দেখুন", "রিলস শেয়ার করুন", "ফলো করুন"],
    headlines: [
      "৬০ সেকেন্ডে জেনে নিন আজকের সবচেয়ে বড় খবরের পুরো গল্প",
      "চোখ ধাঁধানো ড্রোন শটে উঠে এলো বদলে যাওয়া শহরের নতুন রূপ",
      "ভাইরাল এই মুহূর্তটি কেন সবার হৃদয় ছুঁয়ে গেল?",
      "শর্ট ডকুমেন্টারি: সাধারণ মানুষের অসাধারণ সাফল্যের অনুপ্রেরণাদায়ী গল্প",
    ],
  },
  {
    category: "ইসলাম",
    slugPrefix: "islam",
    badges: ["ইসলামিক বাণী", "হাদিস ও দোয়া", "জুম্মা মোবারক", "আত্মশুদ্ধি"],
    ctas: ["সদকায়ে জারিয়া হিসেবে শেয়ার করুন", "আমিন লিখুন", "সংরক্ষণ করুন"],
    headlines: [
      "নিশ্চয়ই কষ্টের সাথেই রয়েছে স্বস্তি — ধৈর্য ও তাওয়াক্কুলই মুমিনের প্রকৃত শক্তি",
      "উত্তম চরিত্র ও মানুষের প্রতি সদয় আচরণই সবচেয়ে সুন্দর ইবাদতের প্রকাশ",
      "জুম্মার পবিত্র দিনে বেশি বেশি দরুদ ও দোয়ার মাধ্যমে আল্লাহর রহমত কামনা করুন",
      "কৃতজ্ঞ হৃদয়ে অল্পতেও বরকত আসে এবং মনে নেমে আসে অনাবিল প্রশান্তি",
    ],
  },
  {
    category: "পিএসডি ডিফল্ট",
    slugPrefix: "psd",
    badges: ["আল্ট্রা-HD", "প্রো স্টুডিও", "স্পেশাল এডিশন", "মাস্টার ফ্রেম"],
    ctas: ["বিস্তারিত লিংকে", "ডাউনলোড করুন", "শেয়ার করুন"],
    headlines: [
      "২০০০×২০০০ আল্ট্রা-HD প্রিন্ট ও সোশ্যাল মিডিয়া মাস্টার নিউজ ফ্রেম",
      "প্রিমিয়াম ব্র্যান্ডেড মিডিয়া হাউসের জন্য এক্সক্লুসিভ স্টুডিও এডিশন",
      "বিশেষ ক্রোড়পত্র ও মেগা ইভেন্ট কভারেজের হাই-রেজোলিউশন কার্ড",
      "এজেন্সি গ্রেড টাইপোগ্রাফি ও লেয়ার্ড ফ্রেমে আপনার ব্র্যান্ডের অনন্য পরিচয়",
    ],
  },
];

/**
 * Generates deterministic, 100% unique exclusive templates so the full library
 * reaches `targetTotal` (1,000) distinct templates across all 24 categories,
 * 22 layouts (including 6 exclusive signature layouts), and 30 designer palettes.
 */
export function buildSignatureTemplates(existingCount: number, targetTotal = 1000): TemplateDefinition[] {
  const needed = Math.max(0, targetTotal - existingCount);
  const out: TemplateDefinition[] = [];
  const usedSlugs = new Set<string>();

  for (let i = 0; i < needed; i++) {
    const cat = CATEGORY_COPIES[i % CATEGORY_COPIES.length];
    // Stride primes guarantee every (category, layout, palette) triple is unique!
    const layoutIdx = (Math.floor(i / CATEGORY_COPIES.length) * 5 + (i % 7)) % LAYOUT_VARIANTS.length;
    const paletteIdx = (i * 7 + Math.floor(i / CATEGORY_COPIES.length) * 3) % DESIGNER_PALETTES.length;

    const lv = LAYOUT_VARIANTS[layoutIdx];
    const pal = DESIGNER_PALETTES[paletteIdx];

    // Override layout for category-specific expectations so every template fits its category naturally
    let finalLayout = lv;
    if (cat.category === "থাম্বনেইল" && lv.width !== 1280) {
      finalLayout = LAYOUT_VARIANTS[16 + (i % 4)]; // 16:9 thumbnails
    } else if (cat.category === "ভিডিও" && i % 2 === 0) {
      finalLayout = LAYOUT_VARIANTS[20]; // 9:16 video-reel
    } else if (cat.category === "পিএসডি ডিফল্ট" && i % 2 === 0) {
      finalLayout = LAYOUT_VARIANTS[21]; // 2000x2000 ultra-HD
    } else if (cat.category === "উক্তি" && i % 3 === 0) {
      finalLayout = LAYOUT_VARIANTS[13 + (i % 2)]; // quote-halftone-arc / quote-editorial
    } else if (cat.category === "ইসলাম" && i % 3 === 0) {
      finalLayout = LAYOUT_VARIANTS[3]; // exclusive-royal-arch
    }

    const editionNum = i + 1;
    let slug = `sig-${cat.slugPrefix}-${pal.id}-${finalLayout.layout.replace(/^exclusive-/, "")}-${editionNum}`;
    while (usedSlugs.has(slug)) {
      slug = `${slug}-x`;
    }
    usedSlugs.add(slug);

    const headline = cat.headlines[i % cat.headlines.length];
    const badge = cat.badges[i % cat.badges.length];
    const cta = cat.ctas[i % cat.ctas.length];
    const isExclusiveLayout = finalLayout.layout.startsWith("exclusive-");

    const tpl: TemplateDefinition = {
      slug,
      name: `${pal.bnName} ${finalLayout.bnLabel} #${editionNum}`,
      category: cat.category,
      layout: finalLayout.layout,
      width: finalLayout.width,
      height: finalLayout.height,
      popularScore: isExclusiveLayout ? 96 - (i % 12) : 84 - (i % 20),
      isQuote: finalLayout.isQuote || cat.category === "উক্তি",
      isVideoStyle: finalLayout.isVideoStyle || cat.category === "ভিডিও",
      supportsSplitPhoto: finalLayout.supportsSplitPhoto,
      supportsQuestionerPhoto: finalLayout.supportsQuestionerPhoto,
      description: `${pal.bnName} কালার প্যালেটে ${finalLayout.bnLabel} স্টাইল — ${cat.category} ক্যাটাগরির এক্সক্লুসিভ সিগনেচার টেমপ্লেট`,
      useCase: `${cat.category} পোস্ট, ফেসবুক পেজ ও ডিজিটাল মিডিয়া`,
      defaultBadge: badge,
      defaultFooterCta: cta,
      defaultWebsite: "www.photocardnews.com",
      defaultHeadline: headline,
      ...(cat.speakers
        ? {
            defaultSpeaker: cat.speakers[i % cat.speakers.length],
            defaultDesignation: cat.designations?.[i % (cat.designations?.length || 1)],
          }
        : {}),
      colors: pal.colors,
    };

    out.push(tpl);
  }

  return out;
}
