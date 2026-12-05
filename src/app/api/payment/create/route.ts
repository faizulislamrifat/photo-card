import { NextResponse } from "next/server";
import { createPaymentOrder } from "@/lib/serverStore";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { planName, amount, fullName, phone, method, trxId } = body ?? {};

    // Always record the payment request in Admin Store so it shows up in /admin!
    const order = await createPaymentOrder({
      planName: String(planName || "মাসিক প্যাকেজ"),
      amount: Number(amount) || 500,
      method: String(method || "bkash"),
      customerName: String(fullName || ""),
      customerPhone: String(phone || ""),
      trxId: String(trxId || ""),
    });

    const apiKey = process.env.UDDOKTAPAY_API_KEY;
    const baseUrl = process.env.UDDOKTAPAY_BASE_URL;

    if (apiKey && baseUrl) {
      const origin = request.headers.get("origin") || "http://localhost:3000";
      const res = await fetch(`${baseUrl.replace(/\/$/, "")}/api/checkout-v2`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "RT-UDDOKTAPAY-API-KEY": apiKey,
        },
        body: JSON.stringify({
          full_name: fullName || "Photo Card User",
          email: `${phone || "user"}@photocard.local`,
          amount: String(amount || 500),
          metadata: { orderId: order.id, planName, phone },
          redirect_url: `${origin}/?payment=success`,
          cancel_url: `${origin}/#upgrade`,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.payment_url) {
        return NextResponse.json({ mode: "uddoktapay", paymentUrl: data.payment_url, orderId: order.id });
      }
    }

    return NextResponse.json({
      mode: "manual-whatsapp",
      orderId: order.id,
      message: "আপনার পেমেন্ট রিকোয়েস্ট জমা হয়েছে। হোয়াটসঅ্যাপে কনফার্ম করুন।",
    });
  } catch {
    return NextResponse.json({ error: "পেমেন্ট শুরু করা যায়নি।" }, { status: 500 });
  }
}
