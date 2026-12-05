"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Copy,
  Edit3,
  FolderOpen,
  Plus,
  Search,
  Trash2,
  WifiOff,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import {
  deleteProject,
  duplicateProject,
  listProjects,
  MAX_SAVED_PROJECTS,
  saveProject,
} from "@/lib/db";
import { getTemplateBySlug } from "@/lib/templates";
import type { PhotoCardState } from "@/types/photocard";

export default function MyWorkPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<PhotoCardState[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");

  const refresh = async () => {
    const items = await listProjects();
    setProjects(items);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = projects.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.headline.toLowerCase().includes(q)
    );
    return sortOrder === "newest"
      ? list
      : [...list].sort((a, b) => a.updatedAt - b.updatedAt);
  }, [projects, search, sortOrder]);

  const handleDuplicate = async (id: string) => {
    await duplicateProject(id);
    refresh();
  };

  const handleDelete = async (id: string) => {
    await deleteProject(id);
    refresh();
  };

  const commitRename = async (proj: PhotoCardState) => {
    if (renameVal.trim()) {
      await saveProject({ ...proj, name: renameVal.trim() });
    }
    setRenamingId(null);
    refresh();
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#2A9D8F]/15 px-3 py-0.5 text-xs font-bold text-[#2A9D8F]">
              <WifiOff className="h-3.5 w-3.5" />
              অফলাইন অটো-সেভ · {projects.length}/{MAX_SAVED_PROJECTS} প্রজেক্ট
            </div>
            <h1 className="text-2xl font-extrabold text-[#264653] sm:text-3xl dark:text-white">
              আমার কাজ
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              আপনার ব্রাউজারে সেভ থাকা সব ফটো কার্ড প্রজেক্ট এখান থেকে এডিট, ডুপ্লিকেট বা ডিলিট করুন
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="প্রজেক্ট খুঁজুন..."
                className="w-48 rounded-xl border border-[#264653]/15 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#2A9D8F] dark:border-white/15 dark:bg-[#13262f]"
              />
            </div>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}
              className="rounded-xl border border-[#264653]/15 bg-white px-3 py-2 text-xs font-semibold dark:border-white/15 dark:bg-[#13262f]"
            >
              <option value="newest">নতুন আগে</option>
              <option value="oldest">পুরনো আগে</option>
            </select>

            <Link
              href="/templates"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2A9D8F] px-4 py-2 text-xs font-bold text-white hover:bg-[#238579]"
            >
              <Plus className="h-4 w-4" />
              নতুন কার্ড
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#264653]/25 bg-white p-14 text-center dark:border-white/15 dark:bg-[#13262f]">
            <FolderOpen className="mb-3 h-12 w-12 text-[#2A9D8F]/60" />
            <h2 className="text-lg font-bold text-[#264653] dark:text-white">
              এখনো কোনো প্রজেক্ট সেভ নেই
            </h2>
            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
              যেকোনো টেমপ্লেট এডিট করলেই তা স্বয়ংক্রিয়ভাবে এখানে ছবি ও লোগোসহ সেভ হয়ে যাবে।
            </p>
            <Link
              href="/templates"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#264653] px-5 py-2.5 text-xs font-bold text-[#E9C46A]"
            >
              <Plus className="h-4 w-4" />
              প্রথম কার্ড তৈরি করুন
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((proj) => {
              const tpl = getTemplateBySlug(proj.templateSlug);
              return (
                <div
                  key={proj.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#264653]/12 bg-white shadow-xs transition hover:shadow-md dark:border-white/10 dark:bg-[#13262f]"
                >
                  <div
                    onClick={() => router.push(`/editor/${proj.templateSlug}/${proj.id}`)}
                    className="relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden bg-[#12242c] p-2"
                  >
                    {proj.thumbnailDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={proj.thumbnailDataUrl}
                        alt={proj.name}
                        className="max-h-full max-w-full rounded-lg object-contain"
                      />
                    ) : (
                      <span className="text-xs text-white/60">{tpl.name}</span>
                    )}
                    <span className="absolute left-2.5 top-2.5 rounded-lg bg-[#264653]/85 px-2 py-0.5 text-[10px] font-bold text-[#E9C46A]">
                      {tpl.category}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      {renamingId === proj.id ? (
                        <input
                          type="text"
                          autoFocus
                          value={renameVal}
                          onChange={(e) => setRenameVal(e.target.value)}
                          onBlur={() => commitRename(proj)}
                          onKeyDown={(e) => e.key === "Enter" && commitRename(proj)}
                          className="w-full rounded-lg border border-[#2A9D8F] px-2 py-1 text-xs font-bold outline-none dark:bg-[#0d1b21]"
                        />
                      ) : (
                        <h3 className="truncate text-sm font-bold text-[#264653] dark:text-white">
                          {proj.name}
                        </h3>
                      )}
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        আপডেট:{" "}
                        {new Date(proj.updatedAt).toLocaleString("bn-BD", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => router.push(`/editor/${proj.templateSlug}/${proj.id}`)}
                        className="rounded-lg bg-[#2A9D8F] px-3 py-1 text-xs font-bold text-white hover:bg-[#238579]"
                      >
                        এডিট করুন
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(proj.id);
                            setRenameVal(proj.name);
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                          title="নাম বদলান"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(proj.id)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                          title="ডুপ্লিকেট"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(proj.id)}
                          className="rounded-lg p-1.5 text-[#E76F51] hover:bg-[#E76F51]/15"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
