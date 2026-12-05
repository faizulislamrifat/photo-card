import { NextResponse } from "next/server";
import {
  getUserPaymentHistory,
  updateUserPassword,
  updateUserProfile,
} from "@/lib/serverStore";
import { getCurrentUser, toSafeUser } from "@/lib/userAuth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "আগে লগইন করুন।" }, { status: 401 });
  }
  const orders = await getUserPaymentHistory(user.id, user.identifier);
  return NextResponse.json({ user, orders });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "অনুগ্রহ করে আগে লগইন করুন।" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const action = String(body?.action || "profile");

    if (action === "password") {
      const res = await updateUserPassword(
        user.id,
        String(body?.currentPassword || ""),
        String(body?.newPassword || "")
      );
      if (!res.ok) {
        return NextResponse.json({ error: res.error || "পাসওয়ার্ড পরিবর্তন ব্যর্থ।" }, { status: 400 });
      }
      return NextResponse.json({ ok: true, message: "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!" });
    }

    const updated = await updateUserProfile(user.id, {
      ...(typeof body?.name === "string" ? { name: body.name } : {}),
      ...(typeof body?.bio === "string" ? { bio: body.bio } : {}),
      ...(typeof body?.avatar === "string" ? { avatar: body.avatar } : {}),
    });

    if (!updated) {
      return NextResponse.json({ error: "প্রোফাইল আপডেট করা যায়নি।" }, { status: 404 });
    }
    return NextResponse.json({
      user: toSafeUser(updated),
      message: "প্রোফাইল সফলভাবে আপডেট হয়েছে!",
    });
  } catch {
    return NextResponse.json({ error: "সার্ভারে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
