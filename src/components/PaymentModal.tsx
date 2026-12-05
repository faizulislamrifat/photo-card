"use client";

import { useState } from "react";
import { Check, Copy, CreditCard, Download, ExternalLink, Maximize2, MessageCircle, QrCode, Smartphone, X } from "lucide-react";
import { getPlanOrderWhatsAppUrl, getWhatsAppUrl, SITE_CONFIG } from "@/lib/config";

export interface SelectedPlan {
  name: string;
  priceLabel: string;
  amount: number;
  duration: string;
}

interface Props {
  plan: SelectedPlan | null;
  onClose: () => void;
  onOpenLicense: () => void;
}

type PayMethod = "bkash" | "nagad" | "banglaqr";

export function PaymentModal({ plan, onClose, onOpenLicense }: Props) {
  const [method, setMethod] = useState<PayMethod>("bkash");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [trxId, setTrxId] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [qrZoomed, setQrZoomed] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPct: number; finalAmount: number } | null>(null);
  const [couponError, setCouponError] = useState("");

  if (!plan) return null;

  const payableAmount = appliedCoupon ? appliedCoupon.finalAmount : plan.amount;
  const payableLabel = appliedCoupon ? `৳${payableAmount}` : plan.priceLabel;

  const handleApplyCoupon = async () => {
    setCouponError("");
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode, amount: plan.amount }),
    });
    const data = await res.json();
    if (!res.ok || !data.valid) {
      setAppliedCoupon(null);
      setCouponError(data.error || "সঠিক কুপন নয়।");
      return;
    }
    setAppliedCoupon({
      code: data.code,
      discountPct: data.discountPct,
      finalAmount: data.finalAmount,
    });
  };

  const activeNumber =
    method === "bkash"
      ? SITE_CONFIG.bkashNumber
      : method === "nagad"
      ? SITE_CONFIG.nagadNumber
      : SITE_CONFIG.banglaQrNumber;

  const activeLabel =
    method === "bkash"
      ? "বিকাশ (bKash)"
      : method === "nagad"
      ? "নগদ (Nagad)"
      : "BanglaQR / রকেট (Rocket)";

  const copyNumber = () => {
    navigator.clipboard?.writeText(activeNumber).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleAutomatedOrWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planName: plan.name,
          amount: payableAmount,
          fullName: name,
          phone,
          method,
          trxId,
        }),
      });
      const data = await res.json();
      if (data?.mode === "uddoktapay" && data?.paymentUrl) {
        window.location.href = data.paymentUrl;
        return;
      }

      const msg = `আসসালামু আলাইকুম, আমি Photo Card-এর "${plan.name}" (${payableLabel}${appliedCoupon ? `, কুপন: ${appliedCoupon.code}` : ""}) প্যাকেজের পেমেন্ট করেছি।\nপেমেন্ট মাধ্যম: ${activeLabel} (${activeNumber})\nনাম: ${name || "N/A"}\nনম্বর: ${phone || "N/A"}\nTrxID: ${trxId || "পাঠাচ্ছি"}`;
      window.open(getWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#2A9D8F]/25 bg-white p-6 shadow-2xl dark:bg-[#13262f]">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4">
          <span className="inline-block rounded-full bg-[#2A9D8F]/15 px-3 py-0.5 text-[11px] font-bold text-[#2A9D8F]">
            {plan.duration}
          </span>
          <h3 className="mt-1 text-lg font-extrabold text-[#264653] dark:text-white">
            {plan.name} — <span className="text-[#E76F51]">{payableLabel}</span>
            {appliedCoupon && (
              <span className="ml-2 text-xs text-slate-400 line-through">{plan.priceLabel}</span>
            )}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-300">
            বিকাশ, নগদ, BanglaQR / রকেট অথবা হোয়াটসঅ্যাপে পেমেন্ট করে লাইসেন্স কি নিন
          </p>
        </div>

        {/* Direct 1-click WhatsApp order */}
        <a
          href={getPlanOrderWhatsAppUrl(plan.name, plan.priceLabel)}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95"
        >
          <MessageCircle className="h-4 w-4" />
          সরাসরি হোয়াটসঅ্যাপে অর্ডার করুন ({SITE_CONFIG.whatsappRaw})
          <ExternalLink className="h-3.5 w-3.5" />
        </a>

        <div className="my-3 flex items-center gap-2 text-[11px] text-slate-400">
          <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          অথবা সরাসরি পেমেন্ট করুন
          <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
        </div>

        <form onSubmit={handleAutomatedOrWhatsApp} className="space-y-3">
          {/* 3 Payment Method Tabs */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setMethod("bkash")}
              className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-bold transition ${
                method === "bkash"
                  ? "border-[#E2136E] bg-[#E2136E]/10 text-[#E2136E]"
                  : "border-slate-200 text-slate-600 dark:border-white/15 dark:text-slate-300"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" /> bKash
            </button>
            <button
              type="button"
              onClick={() => setMethod("nagad")}
              className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-bold transition ${
                method === "nagad"
                  ? "border-[#F7941D] bg-[#F7941D]/15 text-[#D97706]"
                  : "border-slate-200 text-slate-600 dark:border-white/15 dark:text-slate-300"
              }`}
            >
              <CreditCard className="h-3.5 w-3.5" /> Nagad
            </button>
            <button
              type="button"
              onClick={() => setMethod("banglaqr")}
              className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-bold transition ${
                method === "banglaqr"
                  ? "border-[#8C3494] bg-[#8C3494]/12 text-[#8C3494] dark:text-[#d8b4fe]"
                  : "border-slate-200 text-slate-600 dark:border-white/15 dark:text-slate-300"
              }`}
            >
              <QrCode className="h-3.5 w-3.5" /> BanglaQR
            </button>
          </div>

          {/* Account Number + Copy + Optional BanglaQR Image */}
          <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-white/5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {activeLabel} নম্বর
                </p>
                <p className="font-mono text-base font-extrabold text-[#264653] dark:text-[#E9C46A]">
                  {activeNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={copyNumber}
                className="inline-flex items-center gap-1 rounded-lg bg-[#264653] px-2.5 py-1.5 text-[11px] font-bold text-[#E9C46A] hover:opacity-90"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "কপি হয়েছে" : "কপি"}
              </button>
            </div>

            {method === "banglaqr" && (
              <div className="mt-3 flex flex-col items-center rounded-xl border border-slate-200 bg-white p-3 dark:border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={SITE_CONFIG.banglaQrImage}
                  alt="BanglaQR / Rocket Scannable QR Code"
                  onClick={() => setQrZoomed(true)}
                  className="h-60 w-60 cursor-zoom-in rounded-lg bg-white object-contain"
                />
                <p className="mt-1.5 text-[11px] font-bold text-[#264653]">
                  FAIZUL ISLAM RIFAT · BanglaQR / Rocket / NexusPay
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setQrZoomed(true)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#264653] px-2.5 py-1 text-[11px] font-bold text-[#E9C46A]"
                  >
                    <Maximize2 className="h-3 w-3" /> বড় করে দেখুন
                  </button>
                  <a
                    href={SITE_CONFIG.banglaQrImage}
                    download="Photo_Card_BanglaQR.png"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#2A9D8F] px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    <Download className="h-3 w-3" /> QR ডাউনলোড
                  </a>
                </div>
              </div>
            )}

            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              {method === "banglaqr"
                ? `QR কোড স্ক্যান করে অথবা রকেট নম্বরে ${plan.priceLabel} পেমেন্ট করে নিচে TrxID দিন।`
                : `${plan.priceLabel} Send Money করে নিচে TrxID দিয়ে কনফার্ম করুন।`}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="আপনার নাম"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="আপনার মোবাইল নম্বর"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0d1b21]"
            />
          </div>

          <div className="flex gap-1.5">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="কুপন কোড (যেমন: WELCOME20)"
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono uppercase dark:border-white/15 dark:bg-[#0d1b21]"
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="rounded-xl bg-[#264653] px-3 py-2 text-xs font-bold text-[#E9C46A]"
            >
              অ্যাপ্লাই
            </button>
          </div>
          {couponError && <p className="text-[11px] font-bold text-[#E76F51]">{couponError}</p>}
          {appliedCoupon && (
            <p className="text-[11px] font-bold text-[#2A9D8F]">
              ✓ {appliedCoupon.code} কুপনে {appliedCoupon.discountPct}% ছাড় প্রযোজ্য হয়েছে!
            </p>
          )}

          <input
            type="text"
            value={trxId}
            onChange={(e) => setTrxId(e.target.value)}
            placeholder="Transaction ID (TrxID) লিখুন (ঐচ্ছিক)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono uppercase dark:border-white/15 dark:bg-[#0d1b21]"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#2A9D8F] to-[#264653] py-2.5 text-xs font-bold text-white hover:opacity-95 disabled:opacity-60"
          >
            {loading ? "প্রসেস হচ্ছে..." : "পেমেন্ট কনফার্ম করুন"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenLicense();
          }}
          className="mt-3 w-full text-center text-[11px] font-bold text-[#2A9D8F] hover:underline"
        >
          ইতিমধ্যে লাইসেন্স কি পেয়েছেন? এখানে অ্যাক্টিভ করুন →
        </button>
      </div>

      {qrZoomed && (
        <div
          onClick={() => setQrZoomed(false)}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/85 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center rounded-2xl bg-white p-5 shadow-2xl"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={SITE_CONFIG.banglaQrImage}
              alt="Full-size BanglaQR Code"
              className="h-80 w-80 object-contain sm:h-96 sm:w-96"
            />
            <p className="mt-2 text-xs font-bold text-[#264653]">
              BanglaQR / Rocket: {SITE_CONFIG.banglaQrNumber}
            </p>
            <button
              type="button"
              onClick={() => setQrZoomed(false)}
              className="mt-3 rounded-xl bg-[#264653] px-5 py-1.5 text-xs font-bold text-[#E9C46A]"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
