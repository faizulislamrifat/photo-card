import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

export interface NewsFeedItem {
  title: string;
  link: string;
  source: string;
  pubDate: string;
}

const RSS_FEEDS = [
  { name: "BBC বাংলা", url: "https://feeds.bbci.co.uk/bengali/rss.xml" },
  { name: "Google News বাংলা", url: "https://news.google.com/rss?hl=bn&gl=BD&ceid=BD:bn" },
];

export async function GET() {
  const items: NewsFeedItem[] = [];

  for (const feed of RSS_FEEDS) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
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
        .slice(0, 12)
        .each((_, el) => {
          const title = $(el).find("title").text().trim();
          const link = $(el).find("link").text().trim();
          const pubDate = $(el).find("pubDate").text().trim();
          const source = $(el).find("source").text().trim() || feed.name;
          if (title && link) {
            items.push({ title, link, source, pubDate });
          }
        });
    } catch {
      // Continue to next feed
    }
  }

  return NextResponse.json({ items: items.slice(0, 24) });
}
