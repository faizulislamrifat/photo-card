import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  approvePaymentOrder,
  createCoupon,
  createLicenseRecord,
  deleteCoupon,
  deleteLicenseRecord,
  getStorageMode,
  readAdminStore,
  rejectPaymentOrder,
  resetUserPasswordByAdmin,
  setUserPlanByAdmin,
  toggleCouponStatus,
  updateLicenseStatus,
  type PlanType,
} from "@/lib/serverStore";
import { toSafeUser } from "@/lib/userAuth";

async function requireAdmin() {
  const ok = await isAdminAuthenticated();
  if (!ok) {
    return NextResponse.json({ error: "অনুমতি নেই। আগে লগইন করুন।" }, { status: 401 });
  }
  return null;
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const store = await readAdminStore();
  return NextResponse.json({
    storageMode: getStorageMode(),
    licenses: store.licenses,
    orders: store.orders,
    users: store.users.map(toSafeUser),
    coupons: store.coupons,
  });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const body = await request.json();
    const plan: PlanType =
      body?.plan === "lifetime" || body?.plan === "quarterly" ? body.plan : "monthly";
    const defaultAmount = plan === "lifetime" ? 3000 : plan === "quarterly" ? 1000 : 500;
    const record = await createLicenseRecord({
      plan,
      customerName: String(body?.customerName || ""),
      customerPhone: String(body?.customerPhone || ""),
      paymentMethod: String(body?.paymentMethod || "bkash"),
      trxId: String(body?.trxId || ""),
      amount: Number(body?.amount) || defaultAmount,
      maxDevices: Number(body?.maxDevices) || 2,
      note: String(body?.note || ""),
    });
    return NextResponse.json({ record });
  } catch {
    return NextResponse.json({ error: "লাইসেন্স কি তৈরি করা যায়নি।" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const body = await request.json();
    const action = String(body?.action || "");

    if (action === "toggle-license") {
      const status = body?.status === "revoked" ? "revoked" : "active";
      const updated = await updateLicenseStatus(String(body?.id || ""), status);
      if (!updated) return NextResponse.json({ error: "পাওয়া যায়নি।" }, { status: 404 });
      return NextResponse.json({ record: updated });
    }

    if (action === "approve-order") {
      const result = await approvePaymentOrder(String(body?.orderId || ""));
      if (!result) return NextResponse.json({ error: "অর্ডার পাওয়া যায়নি।" }, { status: 404 });
      return NextResponse.json(result);
    }

    if (action === "reject-order") {
      const ok = await rejectPaymentOrder(String(body?.orderId || ""));
      if (!ok) return NextResponse.json({ error: "অর্ডার পাওয়া যায়নি।" }, { status: 404 });
      return NextResponse.json({ ok: true });
    }

    if (action === "set-user-plan") {
      const nextPlan: "free" | PlanType =
        body?.plan === "lifetime" || body?.plan === "quarterly" || body?.plan === "monthly"
          ? body.plan
          : "free";
      const updated = await setUserPlanByAdmin(String(body?.userId || ""), nextPlan);
      if (!updated) return NextResponse.json({ error: "ইউজার পাওয়া যায়নি।" }, { status: 404 });
      return NextResponse.json({ user: toSafeUser(updated) });
    }

    if (action === "reset-user-password") {
      const res = await resetUserPasswordByAdmin(String(body?.userId || ""));
      if (!res.tempPassword) {
        return NextResponse.json({ error: res.error || "রিসেট ব্যর্থ।" }, { status: 404 });
      }
      return NextResponse.json({ tempPassword: res.tempPassword });
    }

    if (action === "create-coupon") {
      const res = await createCoupon(String(body?.code || ""), Number(body?.discountPct) || 10);
      if (res.error || !res.coupon) {
        return NextResponse.json({ error: res.error || "কুপন তৈরি ব্যর্থ।" }, { status: 400 });
      }
      return NextResponse.json({ coupon: res.coupon });
    }

    if (action === "toggle-coupon") {
      const updated = await toggleCouponStatus(String(body?.id || ""));
      if (!updated) return NextResponse.json({ error: "পাওয়া যায়নি।" }, { status: 404 });
      return NextResponse.json({ coupon: updated });
    }

    if (action === "delete-coupon") {
      const ok = await deleteCoupon(String(body?.id || ""));
      if (!ok) return NextResponse.json({ error: "পাওয়া যায়নি।" }, { status: 404 });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "অজানা অ্যাকশন।" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "আপডেট ব্যর্থ হয়েছে।" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") || "";
  const ok = await deleteLicenseRecord(id);
  if (!ok) return NextResponse.json({ error: "পাওয়া যায়নি।" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
