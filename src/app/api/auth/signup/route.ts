import { NextResponse } from "next/server";
import { createUserAccount } from "@/lib/serverStore";
import { createUserToken, toSafeUser, USER_COOKIE_NAME } from "@/lib/userAuth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { user, error } = await createUserAccount({
      name: String(body?.name || ""),
      identifier: String(body?.identifier || ""),
      password: String(body?.password || ""),
    });
    if (error || !user) {
      return NextResponse.json({ error: error || "সাইন-আপ করা যায়নি।" }, { status: 400 });
    }

    const token = createUserToken(user.id);
    const res = NextResponse.json({ user: toSafeUser(user) });
    res.cookies.set(USER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
    return res;
  } catch {
    return NextResponse.json({ error: "সাইন-আপে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
