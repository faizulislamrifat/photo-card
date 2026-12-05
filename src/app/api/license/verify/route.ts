import { NextResponse } from "next/server";
import { attachLicenseToUser, verifyStoredLicense } from "@/lib/serverStore";
import { getCurrentUser } from "@/lib/userAuth";

const DEMO_KEYS: Record<string, "monthly" | "quarterly" | "lifetime"> = {
  "PC-PRO-2026-DEMO": "lifetime",
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawKey = typeof body?.key === "string" ? body.key.trim().toUpperCase() : "";
    const deviceId = typeof body?.deviceId === "string" ? body.deviceId.trim() : undefined;

    if (!rawKey) {
      return NextResponse.json(
        { valid: false, error: "অনুগ্রহ করে একটি লাইসেন্স কি লিখুন।" },
        { status: 400 }
      );
    }

    // 1. Check real admin-issued licenses in data/store.json
    const currentUser = await getCurrentUser();
    const stored = await verifyStoredLicense(rawKey, currentUser ? `user:${currentUser.id}` : deviceId);
    if (stored.valid && stored.record) {
      if (currentUser) {
        await attachLicenseToUser(
          currentUser.id,
          stored.record.plan,
          stored.record.key,
          stored.record.expiresAt
        );
      }
      return NextResponse.json({
        valid: true,
        key: stored.record.key,
        plan: stored.record.plan,
        expiresAt: stored.record.expiresAt,
        boundToAccount: Boolean(currentUser),
        message: currentUser
          ? "লাইসেন্স আপনার অ্যাকাউন্টের সাথে স্থায়ীভাবে যুক্ত হয়েছে!"
          : "লাইসেন্স সফলভাবে অ্যাক্টিভ হয়েছে!",
      });
    }

    // If key exists in store but is revoked/expired/device-limit-full, return exact reason
    if (stored.error && stored.error !== "এই লাইসেন্স কি-টি পাওয়া যায়নি।") {
      return NextResponse.json({ valid: false, error: stored.error }, { status: 403 });
    }

    // 2. Demo test key
    if (DEMO_KEYS[rawKey]) {
      return NextResponse.json({
        valid: true,
        key: rawKey,
        plan: DEMO_KEYS[rawKey],
        message: "ডেমো লাইসেন্স সফলভাবে অ্যাক্টিভ হয়েছে!",
      });
    }

    return NextResponse.json(
      {
        valid: false,
        error: "সঠিক লাইসেন্স কি নয়। অ্যাডমিন থেকে নেওয়া কি দিন (অথবা ডেমো: PC-PRO-2026-DEMO)।",
      },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { valid: false, error: "ভেরিফিকেশনে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
