export interface FontOption {
  id: string;
  label: string;
  family: string;
  weight?: number;
  italic?: boolean;
  group: "বাংলা" | "ইংরেজি";
}

export const BUILTIN_FONTS: FontOption[] = [
  { id: "hind-bold", label: "হিন্দ শিলিগুড়ি (বোল্ড ডিফল্ট)", family: "Hind Siliguri", weight: 700, group: "বাংলা" },
  { id: "hind-semi", label: "হিন্দ শিলিগুড়ি সেমি-বোল্ড", family: "Hind Siliguri", weight: 600, group: "বাংলা" },
  { id: "hind-reg", label: "হিন্দ শিলিগুড়ি রেগুলার", family: "Hind Siliguri", weight: 400, group: "বাংলা" },
  { id: "noto-serif-black", label: "নোটো সেরিফ বাংলা (হেডলাইন)", family: "Noto Serif Bengali", weight: 800, group: "বাংলা" },
  { id: "noto-serif-reg", label: "নোটো সেরিফ বাংলা (সাহিত্য)", family: "Noto Serif Bengali", weight: 500, group: "বাংলা" },
  { id: "noto-sans-black", label: "নোটো সান্স বাংলা (সুপার বোল্ড)", family: "Noto Sans Bengali", weight: 800, group: "বাংলা" },
  { id: "noto-sans-reg", label: "নোটো সান্স বাংলা (মডার্ন)", family: "Noto Sans Bengali", weight: 500, group: "বাংলা" },
  { id: "baloo-heavy", label: "বালু দা ২ (পোস্টার হেভি)", family: "Baloo Da 2", weight: 800, group: "বাংলা" },
  { id: "baloo-round", label: "বালু দা ২ (রাউন্ডেড)", family: "Baloo Da 2", weight: 600, group: "বাংলা" },
  { id: "tiro-reg", label: "তিরো বাংলা (এডিটোরিয়াল)", family: "Tiro Bangla", weight: 400, group: "বাংলা" },
  { id: "tiro-italic", label: "তিরো বাংলা (ইটালিক কোট)", family: "Tiro Bangla", weight: 400, italic: true, group: "বাংলা" },
  { id: "anek-bold", label: "আনেক বাংলা (বোল্ড)", family: "Anek Bangla", weight: 700, group: "বাংলা" },
  { id: "anek-reg", label: "আনেক বাংলা (ক্লিন)", family: "Anek Bangla", weight: 500, group: "বাংলা" },
  { id: "galada", label: "গালাদা (আর্টিস্টিক)", family: "Galada", weight: 400, group: "বাংলা" },
  { id: "mina-bold", label: "মিনা (জিওমেট্রিক বোল্ড)", family: "Mina", weight: 700, group: "বাংলা" },
  { id: "atma-bold", label: "আতমা (হ্যান্ডরাইটিং)", family: "Atma", weight: 700, group: "বাংলা" },
  { id: "alkatra-bold", label: "আলকাতরা (ক্যালিগ্রাফি বোল্ড)", family: "Alkatra", weight: 700, group: "বাংলা" },
  { id: "playfair", label: "Playfair Display (Editorial)", family: "Playfair Display", weight: 700, group: "ইংরেজি" },
  { id: "oswald", label: "Oswald (Breaking Headline)", family: "Oswald", weight: 700, group: "ইংরেজি" },
  { id: "montserrat", label: "Montserrat (Bold Sans)", family: "Montserrat", weight: 800, group: "ইংরেজি" },
  { id: "space-grotesk", label: "Space Grotesk (Tech)", family: "Space Grotesk", weight: 700, group: "ইংরেজি" },
  { id: "lora", label: "Lora (Quote Serif)", family: "Lora", weight: 700, group: "ইংরেজি" },
  { id: "outfit", label: "Outfit (Modern Display)", family: "Outfit", weight: 700, group: "ইংরেজি" },
];

export const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Alkatra:wght@600;700&family=Anek+Bangla:wght@500;700&family=Atma:wght@600;700&family=Baloo+Da+2:wght@600;800&family=Galada&family=Hind+Siliguri:wght@400;500;600;700&family=Lora:wght@600;700&family=Mina:wght@400;700&family=Montserrat:wght@700;800&family=Noto+Sans+Bengali:wght@400;500;700;800&family=Noto+Serif+Bengali:wght@500;700;800&family=Oswald:wght@600;700&family=Outfit:wght@600;700&family=Playfair+Display:wght@700&family=Space+Grotesk:wght@600;700&family=Tiro+Bangla:ital@0;1&display=swap";

const loadedCustomFonts = new Set<string>();

export async function registerCustomFont(name: string, dataUrl: string): Promise<void> {
  if (typeof window === "undefined" || loadedCustomFonts.has(name)) return;
  try {
    const face = new FontFace(name, `url(${dataUrl})`);
    await face.load();
    document.fonts.add(face);
    loadedCustomFonts.add(name);
  } catch (err) {
    console.error("Failed to load custom font:", name, err);
  }
}

export function getFontCssSpec(fontIdOrCustomName: string): {
  family: string;
  weight: number;
  italic: boolean;
} {
  const found = BUILTIN_FONTS.find((f) => f.id === fontIdOrCustomName);
  if (found) {
    return {
      family: `"${found.family}", "Hind Siliguri", sans-serif`,
      weight: found.weight ?? 700,
      italic: !!found.italic,
    };
  }
  return {
    family: `"${fontIdOrCustomName}", "Hind Siliguri", sans-serif`,
    weight: 700,
    italic: false,
  };
}
