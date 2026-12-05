"use client";

import { useState } from "react";
import { CheckCircle2, KeyRound, MessageCircle, ShieldCheck, X } from "lucide-react";
import { getWhatsAppUrl, SITE_CONFIG } from "@/lib/config";
import { getLicenseState, saveLicenseState } from "@/lib/db";
import type { LicenseState } from "@/types/photocard";

interface Props {
  open: boolean;
  onClose: () => void;
  onActivated?: (license: LicenseState) => void;
}

export function LicenseModal({ open, onClose, onActivated }: Props) {
  const [keyInput, setKeyInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      let deviceId = localStorage.getItem("pc_device_id");
      if (!deviceId) {
        deviceId = `dev-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("pc_device_id", deviceId);
      }
      const res = await fetch("/api/license/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: keyInput, deviceId }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setError(data.error || "লাইসেন্স কি ভ্যালিড নয়।");
      } else {
        const current = getLicenseState();
        const updated: LicenseState = {
          ...current,
          key: data.key,
          plan: data.plan,
          activatedAt: Date.now(),
        };
        saveLicenseState(updated);
        setSuccess(data.message || "সাবস্ক্রিপশন চালু হয়েছে!");
        onActivated?.(updated);
      }
    } catch {
      setError("সার্ভারে কানেক্ট করা যায়নি।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-[#264653]/15 bg-white p-6 shadow-2xl dark:border-[#2A9D8F]/25 dark:bg-[#13262f]">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#264653] text-[#E9C46A]">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#264653] dark:text-white">লাইসেন্স কি অ্যাক্টিভ করুন</h3>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              আনলিমিটেড HD ডাউনলোড ও প্রো ফিচার আনলক করুন
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              আপনার লাইসেন্স কি
            </label>
            <input
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="যেমন: PC-PRO-2026-DEMO"
              className="w-full rounded-xl border border-[#264653]/20 bg-slate-50 px-3.5 py-2.5 text-sm font-mono uppercase tracking-wider text-[#264653] outline-none focus:border-[#2A9D8F] focus:ring-2 focus:ring-[#2A9D8F]/20 dark:border-white/15 dark:bg-[#0d1b21] dark:text-white"
            />
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              ডেমো টেস্ট কি:{" "}
              <button
                type="button"
                onClick={() => setKeyInput("PC-PRO-2026-DEMO")}
                className="font-mono font-bold text-[#2A9D8F] underline"
              >
                PC-PRO-2026-DEMO
              </button>
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-[#E76F51]/15 px-3.5 py-2.5 text-xs font-semibold text-[#E76F51]">
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 rounded-xl bg-[#2A9D8F]/15 px-3.5 py-2.5 text-xs font-semibold text-[#2A9D8F]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" />
            {loading ? "যাচাই হচ্ছে..." : "সাবস্ক্রিপশন অ্যাক্টিভ করুন"}
          </button>

          <a
            href={getWhatsAppUrl("আসসালামু আলাইকুম, আমি Photo Card-এর লাইসেন্স কি নিতে চাই।")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/40 bg-[#25D366]/10 px-4 py-2 text-xs font-bold text-[#15803d] transition hover:bg-[#25D366]/20 dark:text-[#4ade80]"
          >
            <MessageCircle className="h-4 w-4" />
            লাইসেন্স কি নিতে WhatsApp করুন ({SITE_CONFIG.whatsappRaw})
          </a>
        </form>
      </div>
    </div>
  );
}
