import { NextResponse } from "next/server";
import { smartSuggestHeadline } from "@/lib/projectFactory";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const headline = typeof body?.headline === "string" ? body.headline.trim() : "";

    if (!headline) {
      return NextResponse.json({ error: "শিরোনাম খালি আছে।" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const prompt = `You are a Bengali newsroom editor for social media photo cards.
Rewrite the following Bengali headline to be punchy, crisp, and ideally 8-12 words long (keeping exact facts, no clickbait lies). Also pick 2-3 most impactful word indices (0-based) to highlight in gold.
Return STRICT JSON only: {"headline":"...","highlightIndices":[0,1]}
Input headline: ${headline}`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const parsed = JSON.parse(rawText);
          if (typeof parsed?.headline === "string" && parsed.headline.trim()) {
            return NextResponse.json({
              mode: "gemini",
              headline: parsed.headline.trim(),
              highlightedWords: Array.isArray(parsed.highlightIndices)
                ? parsed.highlightIndices.filter((n: unknown) => typeof n === "number")
                : [0, 1],
            });
          }
        }
      } catch {
        // Gracefully fall back to local smart engine
      }
    }

    const fallback = smartSuggestHeadline(headline);
    return NextResponse.json({
      mode: "smart-local",
      headline: fallback.shortHeadline,
      highlightedWords: fallback.suggestedHighlights,
    });
  } catch {
    return NextResponse.json({ error: "AI রিরাইট ব্যর্থ হয়েছে।" }, { status: 500 });
  }
}
