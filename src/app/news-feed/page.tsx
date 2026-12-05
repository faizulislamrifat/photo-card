"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ExternalLink, Newspaper, RefreshCw, Search, Sparkles } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { generateId } from "@/lib/id";
import { TEMPLATES } from "@/lib/templates";
import type { NewsFeedItem } from "@/app/api/news-feed/route";

const FEED_TABS = [
  { id: "latest", label: "🔥 সর্বশেষ" },
  { id: "national", label: "জাতীয়" },
  { id: "sports", label: "🏏 খেলাধুলা" },
  { id: "tech", label: "💻 প্রযুক্তি" },
  { id: "economy", label: "📈 অর্থনীতি" },
  { id: "international", label: "🌍 আন্তর্জাতিক" },
  { id: "entertainment", label: "🎭 বিনোদন" },
];

export default function NewsFeedPage() {
  const router = useRouter();
  const [items, setItems] = useState<NewsFeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("latest");
  const [searchInput, setSearchInput] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState(TEMPLATES[1]?.slug || TEMPLATES[0].slug);

  const loadFeed = useCallback(async (cat: string, q: string) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      qs.set("category", cat);
      if (q.trim()) qs.set("q", q.trim());
      const res = await fetch(`/api/news-feed?${qs.toString()}`);
      const data = await res.json();
      setItems(Array.isArray(data.items) ? data.items : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed(category, activeQuery);
  }, [category, activeQuery, loadFeed]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveQuery(searchInput.trim());
  };

  const makeCardFromNews = (item: NewsFeedItem) => {
    const id = generateId();
    const qs = new URLSearchParams();
    qs.set("url", item.link);
    if (item.title) qs.set("title", item.title);
    if (item.source) qs.set("source", item.source);
    if (item.image) qs.set("img", item.image);
    router.push(`/editor/${selectedSlug}/${id}?${qs.toString()}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f8] dark:bg-[#0b1318]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E76F51]/15 px-3 py-0.5 text-xs font-bold text-[#E76F51]">
              <Newspaper className="h-3.5 w-3.5" /> লাইভ বাংলা ট্রেন্ডিং নিউজ
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-[#264653] sm:text-3xl dark:text-white">
              লিংক কপি ছাড়াই ১ ক্লিকে ফটো কার্ড
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              ক্যাটাগরি বেছে নিন বা যেকোনো বিষয়ে সার্চ করুন — ১ ক্লিকেই এডিটরে কার্ড রেডি!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold dark:border-white/15 dark:bg-[#111c22]"
            >
              {TEMPLATES.slice(0, 18).map((t) => (
                <option key={t.slug} value={t.slug}>
                  টেমপ্লেট: {t.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => loadFeed(category, activeQuery)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#264653] px-4 py-2 text-xs font-bold text-[#E9C46A] hover:opacity-95"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              রিফ্রেশ
            </button>
          </div>
        </div>

        {/* Category Tabs + Search Bar */}
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-[#111c22]">
          <div className="flex flex-wrap gap-1.5">
            {FEED_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setCategory(tab.id);
                  setActiveQuery("");
                  setSearchInput("");
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  !activeQuery && category === tab.id
                    ? "bg-[#264653] text-[#E9C46A]"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearch} className="flex gap-1.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="খবর খুঁজুন (যেমন: ক্রিকেট)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#0b1318]"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#2A9D8F] px-3.5 py-1.5 text-xs font-bold text-white"
            >
              খুঁজুন
            </button>
          </form>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-40 animate-pulse rounded-2xl bg-white p-5 dark:bg-[#111c22]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500 dark:border-white/15 dark:bg-[#111c22]">
            এই ক্যাটাগরি বা সার্চে কোনো খবর পাওয়া যায়নি। অন্য ট্যাব বা শব্দ দিয়ে চেষ্টা করুন।
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => (
              <div
                key={`${item.link}-${idx}`}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-[#111c22]"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#2A9D8F]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#2A9D8F]">
                      {item.source}
                    </span>
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-[#2A9D8F]"
                      title="মূল সংবাদ পড়ুন"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                  <h2 className="text-sm font-extrabold leading-snug text-[#264653] dark:text-white">
                    {item.title}
                  </h2>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/10">
                  <span className="text-[10px] text-slate-400">
                    {item.pubDate
                      ? new Date(item.pubDate).toLocaleTimeString("bn-BD", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "সর্বশেষ"}
                  </span>
                  <button
                    type="button"
                    onClick={() => makeCardFromNews(item)}
                    className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:opacity-95"
                  >
                    <Sparkles className="h-3 w-3 text-[#E9C46A]" />
                    কার্ড বানান
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
