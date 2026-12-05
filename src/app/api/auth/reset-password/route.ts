import crypto from "crypto";
import { NextResponse } from "next/server";
import { findUserByIdentifier, forceSetUserPassword } from "@/lib/serverStore";

function getOtpSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "photo-card-otp-secret-2026";
}

function signOtpToken(userId: string, code: string, exp: number): string {
  const payload = `${userId}:${code}:${exp}`;
  const sig = crypto.createHmac("sha256", getOtpSecret()).update(payload).digest("hex");
  return Buffer.from(`${payload}:${sig}`).toString("base64url");
}

function verifyOtpToken(token: string, inputCode: string): { userId?: string; error?: string } {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split(":");
    if (parts.length !== 4) return { error: "অবৈধ রিসেট টোকেন।" };
    const [userId, code, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!exp || Date.now() > exp) return { error: "OTP কোডের মেয়াদ শেষ হয়ে গেছে। আবার চেষ্টা করুন।" };
    const expected = crypto
      .createHmac("sha256", getOtpSecret())
      .update(`${userId}:${code}:${expStr}`)
      .digest("hex");
    if (
      sig.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    ) {
      return { error: "অবৈধ টোকেন।" };
    }
    if (inputCode.trim() !== code) {
      return { error: "ভুল OTP কোড দিয়েছেন।" };
    }
    return { userId };
  } catch {
    return { error: "OTP যাচাই করা যায়নি।" };
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body?.action || "request");

    if (action === "request") {
      const identifier = String(body?.identifier || "").trim();
      const user = await findUserByIdentifier(identifier);
      if (!user) {
        return NextResponse.json(
          { error: "এই মোবাইল নম্বর বা ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।" },
          { status: 404 }
        );
      }

      const code = String(crypto.randomInt(100000, 999999));
      const exp = Date.now() + 10 * 60 * 1000; // 10 minutes
      const resetToken = signOtpToken(user.id, code, exp);

      return NextResponse.json({
        ok: true,
        resetToken,
        // Instant self-service OTP code (also ready to connect SMS/Email gateway later)
        otpPreview: code,
        message: "৬ ডিজিটের ভেরিফিকেশন কোড তৈরি হয়েছে (১০ মিনিট মেয়াদ)।",
      });
    }

    if (action === "verify") {
      const resetToken = String(body?.resetToken || "");
      const code = String(body?.code || "");
      const newPassword = String(body?.newPassword || "");

      const check = verifyOtpToken(resetToken, code);
      if (!check.userId) {
        return NextResponse.json({ error: check.error || "কোড সঠিক নয়।" }, { status: 400 });
      }

      const updated = await forceSetUserPassword(check.userId, newPassword);
      if (!updated.ok) {
        return NextResponse.json({ error: updated.error || "পাসওয়ার্ড পরিবর্তন ব্যর্থ।" }, { status: 400 });
      }

      return NextResponse.json({
        ok: true,
        message: "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।",
      });
    }

    return NextResponse.json({ error: "অজানা অনুরোধ।" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "সার্ভারে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
