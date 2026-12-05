"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  FolderKanban,
  Layers,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Palette,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { useAuth } from "@/components/AuthProvider";
import { BrandLogo } from "@/components/BrandLogo";

const NAV_LINKS = [
  { href: "/", label: "হোম" },
  { href: "/templates", label: "টেমপ্লেট", icon: LayoutGrid },
  { href: "/news-feed", label: "ট্রেন্ডিং নিউজ" },
  { href: "/carousel", label: "ক্যারোসেল" },
  { href: "/batch", label: "ব্যাচ কার্ড", icon: Layers },
  { href: "/brand-kit", label: "ব্র্যান্ড কিট", icon: Palette },
  { href: "/my-work", label: "আমার কাজ", icon: FolderKanban },
  { href: "/download-app", label: "অ্যাপ", icon: Sparkles },
];

export function Navbar() {
  const pathname = usePathname();
  const { dark, toggleDark } = useTheme();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#264653]/10 bg-white/90 backdrop-blur-md dark:border-[#2A9D8F]/20 dark:bg-[#102027]/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandLogo size={38} />
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-[#264653] dark:text-white">
              Photo <span className="text-[#2A9D8F]">Card</span>
            </span>
            <span className="hidden text-[11px] font-medium text-[#264653]/65 sm:block dark:text-[#E9C46A]/80">
              নিউজ ফটো কার্ড স্টুডিও
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("#")[0]) && item.href !== "/#upgrade";
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#264653] text-[#E9C46A] dark:bg-[#2A9D8F] dark:text-white"
                    : "text-[#264653]/80 hover:bg-[#264653]/8 hover:text-[#264653] dark:text-slate-200 dark:hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDark}
            aria-label="ডার্ক মোড পরিবর্তন করুন"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#264653]/15 text-[#264653] transition hover:bg-[#264653]/8 dark:border-white/15 dark:text-[#E9C46A] dark:hover:bg-white/10"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user ? (
            <div className="hidden items-center gap-1 rounded-xl border border-[#2A9D8F]/30 bg-[#2A9D8F]/10 py-1 pl-1.5 pr-1.5 sm:flex">
              <Link
                href="/profile"
                className="flex items-center gap-1.5 rounded-lg px-1 py-0.5 transition hover:bg-black/5 dark:hover:bg-white/5"
                title="আমার প্রোফাইল"
              >
                {user.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-6 w-6 rounded-full object-cover ring-1 ring-[#2A9D8F]"
                  />
                ) : (
                  <User className="h-3.5 w-3.5 text-[#2A9D8F]" />
                )}
                <span className="max-w-[95px] truncate text-xs font-bold text-[#264653] dark:text-white">
                  {user.name}
                </span>
                {user.plan !== "free" && (
                  <span className="rounded bg-[#E9C46A] px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-[#162a33]">
                    PRO
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded p-1 text-slate-500 hover:bg-black/10 hover:text-[#E76F51] dark:text-slate-300"
                title="লগআউট"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden items-center gap-1.5 rounded-xl border border-[#264653]/20 px-3 py-1.5 text-xs font-bold text-[#264653] transition hover:bg-[#264653]/8 sm:inline-flex dark:border-white/15 dark:text-slate-100 dark:hover:bg-white/10"
            >
              <LogIn className="h-3.5 w-3.5 text-[#2A9D8F]" />
              লগইন
            </Link>
          )}

          <Link
            href="/templates"
            className="hidden rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:opacity-95 sm:inline-flex"
          >
            শুরু করুন
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="মেনু"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#264653]/15 text-[#264653] lg:hidden dark:border-white/15 dark:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#264653]/10 bg-white px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#102027]">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#264653]/5 px-3 py-2 text-sm font-semibold text-[#264653] dark:bg-white/5 dark:text-slate-100"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
