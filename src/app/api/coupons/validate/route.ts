import { NextResponse } from "next/server";
import { validateCouponCode } from "@/lib/serverStore";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const code = String(body?.code || "");
    const amount = Number(body?.amount) || 0;
    const result = await validateCouponCode(code);
    if (!result.valid || !result.coupon) {
      return NextResponse.json({ valid: false, error: result.error }, { status: 400 });
    }
    const discountAmount = Math.round((amount * result.coupon.discountPct) / 100);
    const finalAmount = Math.max(0, amount - discountAmount);
    return NextResponse.json({
      valid: true,
      code: result.coupon.code,
      discountPct: result.coupon.discountPct,
      discountAmount,
      finalAmount,
    });
  } catch {
    return NextResponse.json({ valid: false, error: "কুপন যাচাই করা যায়নি।" }, { status: 500 });
  }
}
