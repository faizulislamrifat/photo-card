import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

export interface NewsFeedItem {
  title: string;
  link: string;
  source: string;
  pubDate: string;
  image?: string;
}

const TOPIC_QUERIES: Record<string, string> = {
  latest: "",
  national: "বাংলাদেশ জাতীয়",
  sports: "ক্রিকেট ফুটবল খেলাধুলা বাংলাদেশ",
  tech: "প্রযুক্তি এআই স্মার্টফোন বাংলাদেশ",
  economy: "অর্থনীতি শেয়ারবাজার ব্যাংক বাংলাদেশ",
  international: "আন্তর্জাতিক বিশ্ব সংবাদ",
  entertainment: "বিনোদন সিনেমা নাটক বাংলাদেশ",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || "latest";
  const customQuery = (searchParams.get("q") || "").trim();

  const feeds: { name: string; url: string }[] = [];

  if (customQuery) {
    feeds.push({
      name: "Google News বাংলা",
      url: `https://news.google.com/rss/search?q=${encodeURIComponent(customQuery)}&hl=bn&gl=BD&ceid=BD:bn`,
    });
  } else if (category === "latest") {
    feeds.push(
      { name: "BBC বাংলা", url: "https://feeds.bbci.co.uk/bengali/rss.xml" },
      { name: "Google News বাংলা", url: "https://news.google.com/rss?hl=bn&gl=BD&ceid=BD:bn" }
    );
  } else {
    const q = TOPIC_QUERIES[category] || "বাংলাদেশ";
    feeds.push({
      name: "Google News বাংলা",
      url: `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=bn&gl=BD&ceid=BD:bn`,
    });
  }

  const items: NewsFeedItem[] = [];
  const seen = new Set<string>();

  for (const feed of feeds) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7500);
      const res = await fetch(feed.url, {
        signal: controller.signal,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; PhotoCardFeed/1.0)" },
        next: { revalidate: 300 },
      });
      clearTimeout(timeout);
      if (!res.ok) continue;

      const xml = await res.text();
      const $ = cheerio.load(xml, { xmlMode: true });
      $("item")
        .slice(0, 18)
        .each((_, el) => {
          const rawTitle = $(el).find("title").text().trim();
          const link = $(el).find("link").text().trim();
          const pubDate = $(el).find("pubDate").text().trim();
          const source = $(el).find("source").text().trim() || feed.name;
          // Strip Google News trailing " - SourceName" suffix for cleaner Bengali headlines
          const title =
            source && rawTitle.endsWith(` - ${source}`)
              ? rawTitle.slice(0, -(source.length + 3)).trim()
              : rawTitle;
          const mediaThumb =
            $(el).find("media\\:thumbnail").attr("url") ||
            $(el).find("enclosure").attr("url") ||
            "";
          if (title && link && !seen.has(title)) {
            seen.add(title);
            items.push({
              title,
              link,
              source,
              pubDate,
              ...(mediaThumb ? { image: mediaThumb } : {}),
            });
          }
        });
    } catch {
      // Continue
    }
  }

  return NextResponse.json({ items: items.slice(0, 24) });
}
