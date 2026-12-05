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

function isGoogleNewsJunk(title: string, image: string): { badTitle: boolean; badImage: boolean } {
  const t = title.trim().toLowerCase();
  const badTitle = !t || t === "google news" || t === "গুগল নিউজ";
  const imgLower = image.toLowerCase();
  const badImage =
    imgLower.includes("j6_cofbogxhri9im864nl_ligxvsqp2aupskei7z0cnnfdvgumwuy20nuuhkreqyrpy4beeibuc") ||
    imgLower.includes("news.google.com/images") ||
    (badTitle && imgLower.includes("googleusercontent.com"));
  return { badTitle, badImage };
}

/**
 * Resolves Google News RSS redirect URLs (news.google.com/rss/articles/CBMi...)
 * to the actual publisher article URL so we fetch the real Bengali headline & photo.
 */
async function resolveGoogleNewsUrl(rawUrl: string): Promise<string> {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname !== "news.google.com") return rawUrl;

    const match = parsed.pathname.match(/\/(?:rss\/)?articles\/([^/?]+)/);
    const articleId = match?.[1];
    if (!articleId) return rawUrl;

    // 1. Try direct base64 decode (works for older unencrypted CBMi... links)
    try {
      const b64 = articleId.replace(/-/g, "+").replace(/_/g, "/");
      const decoded = Buffer.from(b64, "base64").toString("latin1");
      const httpMatch = decoded.match(/https?:\/\/[^\x00-\x1f\x7f-\xff\s"'<>]+/);
      if (httpMatch && !httpMatch[0].includes("news.google.com") && !httpMatch[0].includes("AU_yqL")) {
        const safe = isSafeHttpUrl(httpMatch[0]);
        if (safe) return safe.toString();
      }
    } catch {
      // Continue to batchexecute decoder
    }

    // 2. Fetch article page to extract signature & timestamp for Google News batchexecute RPC
    const pageRes = await fetchHtml(`https://news.google.com/articles/${articleId}`, {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "bn-BD,bn;q=0.9,en-US;q=0.8,en;q=0.7",
    });

    if (pageRes.url && !pageRes.url.includes("news.google.com")) {
      const safe = isSafeHttpUrl(pageRes.url);
      if (safe) return safe.toString();
    }

    const html = await pageRes.text();
    const $ = cheerio.load(html);
    const el = $("[data-n-a-sg][data-n-a-ts]").first();
    const sg = el.attr("data-n-a-sg");
    const ts = el.attr("data-n-a-ts");
    if (!sg || !ts) return rawUrl;

    const payload = [
      [
        [
          "Fbv4je",
          JSON.stringify([
            "garturlreq",
            [["X", "X", ["X", "X"], null, null, 1, 1, "US:en", null, 1, null, null, null, null, null, 0, 1], "X", "X", 1, [1, 1, 1], 1, 1, null, 0, 0, null, 0],
            articleId,
            Number(ts),
            sg,
          ]),
          null,
          "generic",
        ],
      ],
    ];

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    try {
      const batchRes = await fetch("https://news.google.com/_/DotsSplashUi/data/batchexecute", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        },
        body: `f.req=${encodeURIComponent(JSON.stringify(payload))}`,
      });
      if (!batchRes.ok) return rawUrl;
      const text = await batchRes.text();
      const urlMatch = text.match(/\\"garturlres\\",\\"(https?:\/\/[^\\"]+)\\"/);
      if (urlMatch?.[1]) {
        const unescaped = urlMatch[1].replace(/\\u003d/g, "=").replace(/\\u0026/g, "&");
        const safe = isSafeHttpUrl(unescaped);
        if (safe) return safe.toString();
      }
    } finally {
      clearTimeout(timeout);
    }
  } catch {
    // Fallback to original URL
  }
  return rawUrl;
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
    const initialParsed = isSafeHttpUrl(rawUrl);

    if (!initialParsed) {
      return NextResponse.json(
        { error: "সঠিক http বা https নিউজ লিংক দিন।" },
        { status: 400 }
      );
    }

    // Resolve Google News wrapper links to actual publisher URL
    const resolvedStr =
      initialParsed.hostname === "news.google.com"
        ? await resolveGoogleNewsUrl(initialParsed.toString())
        : initialParsed.toString();
    const parsed = isSafeHttpUrl(resolvedStr) || initialParsed;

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

        const rawTitle =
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

        const normImg = normalizeImageUrl(rawImg, parsed.origin);
        const junk = isGoogleNewsJunk(rawTitle, normImg);

        title = junk.badTitle ? "" : rawTitle;
        image = junk.badImage ? "" : normImg;

        const rawSite =
          $('meta[property="og:site_name"]').attr("content") ||
          parsed.hostname.replace(/^www\./, "");
        siteName = rawSite.toLowerCase() === "google news" ? "" : rawSite;

        publishedTime =
          $('meta[property="article:published_time"]').attr("content") ||
          $("time").first().attr("datetime") ||
          "";

        if (title.trim() && image) break;
      } catch {
        // Try next header set or fallback
      }
    }

    // Fallback to public OpenGraph metadata API (skip if still unresolved news.google.com)
    if ((!title.trim() || !image) && parsed.hostname !== "news.google.com") {
      const ml = await fetchViaMicrolink(parsed.toString());
      if (ml) {
        const mlImg = ml.image ? normalizeImageUrl(ml.image, parsed.origin) : "";
        const junk = isGoogleNewsJunk(ml.title, mlImg);
        if (!title.trim() && !junk.badTitle) title = ml.title;
        if (!description.trim() && ml.description) description = ml.description;
        if (!image && !junk.badImage) image = mlImg;
        if (!siteName && ml.siteName && ml.siteName.toLowerCase() !== "google news") {
          siteName = ml.siteName;
        }
        if (!publishedTime && ml.publishedTime) publishedTime = ml.publishedTime;
      }
    }

    if (!title.trim() && !image) {
      return NextResponse.json(
        {
          error:
            parsed.hostname === "news.google.com"
              ? "গুগল নিউজ লিংকটি সরাসরি খোলা যায়নি। মূল নিউজ পোর্টালের লিংক দিন বা ছবি আপলোড করুন।"
              : lastStatus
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
