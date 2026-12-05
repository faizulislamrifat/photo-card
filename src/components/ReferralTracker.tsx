"use client";

import { useEffect, useState } from "react";
import { Gift, X } from "lucide-react";
import { applyReferralCodeBonus } from "@/lib/db";

export function ReferralTracker() {
  const [banner, setBanner] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref && applyReferralCodeBonus(ref)) {
      setBanner(true);
      setTimeout(() => setBanner(false), 7000);
    }
  }, []);

  if (!banner) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-2xl bg-[#264653] px-4 py-2.5 text-xs font-bold text-white shadow-2xl ring-2 ring-[#E9C46A]">
      <Gift className="h-4 w-4 text-[#E9C46A]" />
      <span>অভিনন্দন! রেফারেল বোনাস হিসেবে +৫টি ফ্রি HD ডাউনলোড আনলক হয়েছে!</span>
      <button
        type="button"
        onClick={() => setBanner(false)}
        className="rounded p-0.5 text-white/70 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
