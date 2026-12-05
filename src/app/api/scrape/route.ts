import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

function isSafeHttpUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.")
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function normalizeImageUrl(raw: string, origin: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  try {
    return new URL(trimmed, origin).toString();
  } catch {
    return "";
  }
}

async function fetchHtml(url: string, headers: Record<string, string>): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers,
      redirect: "follow",
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchViaMicrolink(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(
      `https://api.microlink.io/?url=${encodeURIComponent(url)}`,
      { signal: controller.signal }
    );
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.status !== "success" || !json?.data) return null;
    return {
      title: String(json.data.title || "").trim(),
      description: String(json.data.description || "").trim(),
      image: String(json.data.image?.url || json.data.logo?.url || "").trim(),
      siteName: String(json.data.publisher || "").trim(),
      publishedTime: String(json.data.date || "").trim(),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawUrl = typeof body?.url === "string" ? body.url.trim() : "";
    const parsed = isSafeHttpUrl(rawUrl);

    if (!parsed) {
      return NextResponse.json(
        { error: "সঠিক http বা https নিউজ লিংক দিন।" },
        { status: 400 }
      );
    }

    const headerSets: Record<string, string>[] = [
      {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "Accept-Language": "bn-BD,bn;q=0.9,en-US;q=0.8,en;q=0.7",
        "Upgrade-Insecure-Requests": "1",
        "Sec-Fetch-Dest": "document",
        "Sec-Fetch-Mode": "navigate",
        "Sec-Fetch-Site": "none",
      },
      {
        "User-Agent": "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9,bn;q=0.8",
      },
    ];

    let title = "";
    let description = "";
    let image = "";
    let siteName = "";
    let publishedTime = "";
    let lastStatus = 0;

    for (const headers of headerSets) {
      try {
        const res = await fetchHtml(parsed.toString(), headers);
        lastStatus = res.status;
        if (!res.ok) continue;

        const html = await res.text();
        const $ = cheerio.load(html);

        title =
          $('meta[property="og:title"]').attr("content") ||
          $('meta[name="twitter:title"]').attr("content") ||
          $("h1").first().text() ||
          $("title").text() ||
          "";

        description =
          $('meta[property="og:description"]').attr("content") ||
          $('meta[name="description"]').attr("content") ||
          "";

        const rawImg =
          $('meta[property="og:image"]').attr("content") ||
          $('meta[property="og:image:secure_url"]').attr("content") ||
          $('meta[name="twitter:image"]').attr("content") ||
          $("article img").first().attr("src") ||
          $("img").first().attr("src") ||
          "";

        image = normalizeImageUrl(rawImg, parsed.origin);

        siteName =
          $('meta[property="og:site_name"]').attr("content") ||
          parsed.hostname.replace(/^www\./, "");

        publishedTime =
          $('meta[property="article:published_time"]').attr("content") ||
          $("time").first().attr("datetime") ||
          "";

        if (title.trim()) break;
      } catch {
        // Try next header set or fallback
      }
    }

    // Fallback to public OpenGraph metadata API (handles strict / JS-rendered sites like ai.meta.com)
    if (!title.trim() || !image) {
      const ml = await fetchViaMicrolink(parsed.toString());
      if (ml) {
        if (!title.trim() && ml.title) title = ml.title;
        if (!description.trim() && ml.description) description = ml.description;
        if (!image && ml.image) image = normalizeImageUrl(ml.image, parsed.origin);
        if (!siteName && ml.siteName) siteName = ml.siteName;
        if (!publishedTime && ml.publishedTime) publishedTime = ml.publishedTime;
      }
    }

    if (!title.trim() && !image) {
      return NextResponse.json(
        {
          error: lastStatus
            ? `এই ওয়েবসাইটটি অটো-ফেচ ব্লক করেছে (HTTP ${lastStatus})। ম্যানুয়ালি শিরোনাম ও ছবি বসিয়ে নিন।`
            : "এই লিংক থেকে তথ্য সংগ্রহ করা যায়নি। ম্যানুয়ালি শিরোনাম ও ছবি বসিয়ে নিন।",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      url: parsed.toString(),
      title: title.replace(/\s+/g, " ").trim(),
      description: description.replace(/\s+/g, " ").trim(),
      image,
      proxiedImage: image ? `/api/image-proxy?url=${encodeURIComponent(image)}` : "",
      siteName: (siteName || parsed.hostname.replace(/^www\./, "")).trim(),
      publishedTime,
      domain: parsed.hostname.replace(/^www\./, ""),
    });
  } catch (err) {
    const message =
      err instanceof Error && err.name === "AbortError"
        ? "লিংক লোড হতে বেশি সময় লাগছে, আবার চেষ্টা করুন।"
        : "নিউজ লিংক থেকে তথ্য সংগ্রহ করা যায়নি।";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
