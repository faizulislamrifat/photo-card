export type PlatformKey = "facebook" | "instagram" | "youtube" | "website" | "linkedin";

export interface PlatformSizePreset {
  id: string;
  platform: PlatformKey;
  label: string;
  ratio: string;
  width: number;
  height: number;
}

export const PLATFORM_TABS: { id: PlatformKey; label: string; short: string; color: string }[] = [
  { id: "facebook", label: "Facebook", short: "FB", color: "#1877F2" },
  { id: "instagram", label: "Instagram", short: "IG", color: "#E4405F" },
  { id: "youtube", label: "YouTube", short: "YT", color: "#FF0000" },
  { id: "website", label: "Website", short: "Web", color: "#2A9D8F" },
  { id: "linkedin", label: "LinkedIn", short: "In", color: "#0A66C2" },
];

export const PLATFORM_SIZE_PRESETS: PlatformSizePreset[] = [
  // Facebook
  { id: "fb-square", platform: "facebook", label: "FB নিউজ / স্কয়ার পোস্ট", ratio: "1:1", width: 1200, height: 1200 },
  { id: "fb-portrait", platform: "facebook", label: "FB পোর্ট্রেট পোস্ট", ratio: "4:5", width: 1080, height: 1350 },
  { id: "fb-link", platform: "facebook", label: "FB লিংক / শেয়ার কার্ড", ratio: "1.91:1", width: 1200, height: 630 },
  { id: "fb-reels", platform: "facebook", label: "FB রিলস / স্টোরি", ratio: "9:16", width: 1080, height: 1920 },
  { id: "fb-cover", platform: "facebook", label: "FB পেজ কভার", ratio: "16:9", width: 1640, height: 924 },

  // Instagram
  { id: "ig-square", platform: "instagram", label: "IG স্কয়ার পোস্ট", ratio: "1:1", width: 1080, height: 1080 },
  { id: "ig-portrait", platform: "instagram", label: "IG পোর্ট্রেট (বেস্ট রিচ)", ratio: "4:5", width: 1080, height: 1350 },
  { id: "ig-landscape", platform: "instagram", label: "IG ল্যান্ডস্কেপ পোস্ট", ratio: "1.91:1", width: 1080, height: 566 },
  { id: "ig-reels", platform: "instagram", label: "IG স্টোরি / রিলস", ratio: "9:16", width: 1080, height: 1920 },

  // YouTube
  { id: "yt-thumb", platform: "youtube", label: "YT থাম্বনেইল (HD)", ratio: "16:9", width: 1280, height: 720 },
  { id: "yt-shorts", platform: "youtube", label: "YT শর্টস কভার", ratio: "9:16", width: 1080, height: 1920 },
  { id: "yt-banner", platform: "youtube", label: "YT চ্যানেল ব্যানার", ratio: "16:9", width: 2560, height: 1440 },
  { id: "yt-community", platform: "youtube", label: "YT কমিউনিটি পোস্ট", ratio: "1:1", width: 1200, height: 1200 },

  // Website
  { id: "web-og", platform: "website", label: "ওয়েবসাইট OG / ফিচার্ড", ratio: "1.91:1", width: 1200, height: 630 },
  { id: "web-hero", platform: "website", label: "ব্লগ হিরো ব্যানার", ratio: "16:9", width: 1600, height: 900 },
  { id: "web-square", platform: "website", label: "আল্ট্রা-HD স্কয়ার", ratio: "1:1", width: 2000, height: 2000 },
  { id: "web-card", platform: "website", label: "ওয়েব থাম্বনেইল (4:3)", ratio: "4:3", width: 1200, height: 900 },

  // LinkedIn
  { id: "li-square", platform: "linkedin", label: "LinkedIn স্কয়ার পোস্ট", ratio: "1:1", width: 1200, height: 1200 },
  { id: "li-portrait", platform: "linkedin", label: "LinkedIn পোর্ট্রেট পোস্ট", ratio: "4:5", width: 1080, height: 1350 },
  { id: "li-article", platform: "linkedin", label: "LinkedIn লিংক / আর্টিকেল", ratio: "1.91:1", width: 1200, height: 627 },
  { id: "li-banner", platform: "linkedin", label: "LinkedIn প্রোফাইল ব্যানার", ratio: "4:1", width: 1584, height: 396 },
];
