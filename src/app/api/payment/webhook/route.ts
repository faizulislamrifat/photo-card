import { NextResponse } from "next/server";
import { approvePaymentOrder } from "@/lib/serverStore";

/**
 * Automated UddoktaPay (bKash/Nagad/Rocket) Payment Webhook.
 * Configure this URL in UddoktaPay Dashboard -> Webhook URL:
 * https://photo-card-swart.vercel.app/api/payment/webhook
 */
export async function POST(request: Request) {
  try {
    const expectedKey = process.env.UDDOKTAPAY_API_KEY?.trim();
    const headerKey = request.headers.get("rt-uddoktapay-api-key")?.trim();

    if (!expectedKey || headerKey !== expectedKey) {
      return NextResponse.json({ error: "Unauthorized webhook signature." }, { status: 401 });
    }

    const body = await request.json();
    const status = String(body?.status || "").toUpperCase();
    const orderId = String(body?.metadata?.orderId || "").trim();

    if (status !== "COMPLETED" || !orderId) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const approved = await approvePaymentOrder(orderId);
    if (!approved) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      orderId: approved.order.id,
      licenseKey: approved.license.key,
    });
  } catch {
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
