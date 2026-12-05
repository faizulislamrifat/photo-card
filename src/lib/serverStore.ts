import fs from "fs";
import path from "path";
import crypto from "crypto";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabaseSync";

export type PlanType = "monthly" | "quarterly" | "lifetime";

export interface LicenseRecord {
  id: string;
  key: string;
  plan: PlanType;
  status: "active" | "revoked";
  customerName: string;
  customerPhone: string;
  paymentMethod: string;
  trxId: string;
  amount: number;
  maxDevices: number;
  usedDevices: string[];
  createdAt: number;
  expiresAt: number | null; // null for lifetime
  note?: string;
}

export interface PaymentOrderRecord {
  id: string;
  planName: string;
  plan: PlanType;
  amount: number;
  method: string;
  customerName: string;
  customerPhone: string;
  trxId: string;
  status: "pending" | "approved" | "rejected";
  licenseKey?: string;
  createdAt: number;
}

export interface UserRecord {
  id: string;
  name: string;
  identifier: string; // normalized phone or email
  avatar?: string;
  bio?: string;
  passwordHash: string;
  salt: string;
  plan: "free" | PlanType;
  licenseKey?: string;
  expiresAt: number | null;
  createdAt: number;
}

export interface CouponRecord {
  id: string;
  code: string;
  discountPct: number; // 5 - 80
  active: boolean;
  usedCount: number;
  createdAt: number;
}

interface StoreSchema {
  licenses: LicenseRecord[];
  orders: PaymentOrderRecord[];
  users: UserRecord[];
  coupons: CouponRecord[];
}

/* ---------------- Supabase Row Mappers ---------------- */

interface DbUserRow {
  id: string;
  name: string;
  identifier: string;
  avatar: string | null;
  bio: string | null;
  password_hash: string;
  salt: string;
  plan: "free" | PlanType;
  license_key: string | null;
  expires_at: number | string | null;
  created_at: number | string;
}

interface DbLicenseRow {
  id: string;
  key: string;
  plan: PlanType;
  status: "active" | "revoked";
  customer_name: string;
  customer_phone: string | null;
  payment_method: string | null;
  trx_id: string | null;
  amount: number;
  max_devices: number;
  used_devices: string[] | null;
  created_at: number | string;
  expires_at: number | string | null;
  note: string | null;
}

interface DbOrderRow {
  id: string;
  plan_name: string;
  plan: PlanType;
  amount: number;
  method: string;
  customer_name: string;
  customer_phone: string | null;
  trx_id: string | null;
  status: "pending" | "approved" | "rejected";
  license_key: string | null;
  created_at: number | string;
}

interface DbCouponRow {
  id: string;
  code: string;
  discount_pct: number;
  active: boolean;
  used_count: number;
  created_at: number | string;
}

function fromDbUser(r: DbUserRow): UserRecord {
  return {
    id: r.id,
    name: r.name,
    identifier: r.identifier,
    avatar: r.avatar ?? undefined,
    bio: r.bio ?? undefined,
    passwordHash: r.password_hash,
    salt: r.salt,
    plan: r.plan || "free",
    licenseKey: r.license_key ?? undefined,
    expiresAt: r.expires_at !== null && r.expires_at !== undefined ? Number(r.expires_at) : null,
    createdAt: Number(r.created_at),
  };
}

function toDbUser(u: UserRecord): DbUserRow {
  return {
    id: u.id,
    name: u.name,
    identifier: u.identifier,
    avatar: u.avatar ?? null,
    bio: u.bio ?? null,
    password_hash: u.passwordHash,
    salt: u.salt,
    plan: u.plan,
    license_key: u.licenseKey ?? null,
    expires_at: u.expiresAt,
    created_at: u.createdAt,
  };
}

function fromDbLicense(r: DbLicenseRow): LicenseRecord {
  return {
    id: r.id,
    key: r.key,
    plan: r.plan,
    status: r.status,
    customerName: r.customer_name,
    customerPhone: r.customer_phone ?? "",
    paymentMethod: r.payment_method ?? "bkash",
    trxId: r.trx_id ?? "",
    amount: Number(r.amount) || 0,
    maxDevices: Number(r.max_devices) || 2,
    usedDevices: Array.isArray(r.used_devices) ? r.used_devices : [],
    createdAt: Number(r.created_at),
    expiresAt: r.expires_at !== null && r.expires_at !== undefined ? Number(r.expires_at) : null,
    note: r.note ?? "",
  };
}

function toDbLicense(l: LicenseRecord): DbLicenseRow {
  return {
    id: l.id,
    key: l.key,
    plan: l.plan,
    status: l.status,
    customer_name: l.customerName,
    customer_phone: l.customerPhone,
    payment_method: l.paymentMethod,
    trx_id: l.trxId,
    amount: l.amount,
    max_devices: l.maxDevices,
    used_devices: l.usedDevices,
    created_at: l.createdAt,
    expires_at: l.expiresAt,
    note: l.note ?? "",
  };
}

function fromDbOrder(r: DbOrderRow): PaymentOrderRecord {
  return {
    id: r.id,
    planName: r.plan_name,
    plan: r.plan,
    amount: Number(r.amount) || 0,
    method: r.method,
    customerName: r.customer_name,
    customerPhone: r.customer_phone ?? "",
    trxId: r.trx_id ?? "",
    status: r.status,
    licenseKey: r.license_key ?? undefined,
    createdAt: Number(r.created_at),
  };
}

function toDbOrder(o: PaymentOrderRecord): DbOrderRow {
  return {
    id: o.id,
    plan_name: o.planName,
    plan: o.plan,
    amount: o.amount,
    method: o.method,
    customer_name: o.customerName,
    customer_phone: o.customerPhone,
    trx_id: o.trxId,
    status: o.status,
    license_key: o.licenseKey ?? null,
    created_at: o.createdAt,
  };
}

function fromDbCoupon(r: DbCouponRow): CouponRecord {
  return {
    id: r.id,
    code: r.code,
    discountPct: Number(r.discount_pct) || 10,
    active: Boolean(r.active),
    usedCount: Number(r.used_count) || 0,
    createdAt: Number(r.created_at),
  };
}

function toDbCoupon(c: CouponRecord): DbCouponRow {
  return {
    id: c.id,
    code: c.code,
    discount_pct: c.discountPct,
    active: c.active,
    used_count: c.usedCount,
    created_at: c.createdAt,
  };
}

/* ---------------- Local JSON Fallback Store ---------------- */

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

function ensureLocalStore(): StoreSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial: StoreSchema = {
        licenses: [],
        orders: [],
        users: [],
        coupons: [
          {
            id: "default-welcome20",
            code: "WELCOME20",
            discountPct: 20,
            active: true,
            usedCount: 0,
            createdAt: Date.now(),
          },
        ],
      };
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoreSchema>;
    return {
      licenses: Array.isArray(parsed.licenses) ? parsed.licenses : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      users: Array.isArray(parsed.users) ? parsed.users : [],
      coupons: Array.isArray(parsed.coupons) ? parsed.coupons : [],
    };
  } catch {
    return { licenses: [], orders: [], users: [], coupons: [] };
  }
}

function writeLocalStore(store: StoreSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

/* ---------------- Utility Helpers ---------------- */

function randomBlock(len = 4): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

export function generateLicenseKey(plan: PlanType): string {
  const prefix = plan === "lifetime" ? "LIFE" : plan === "quarterly" ? "QTR" : "MON";
  return `PC-${prefix}-${randomBlock(4)}-${randomBlock(4)}`;
}

export function computeExpiry(plan: PlanType): number | null {
  const now = Date.now();
  if (plan === "lifetime") return null;
  const days = plan === "quarterly" ? 90 : 30;
  return now + days * 24 * 60 * 60 * 1000;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function normalizeIdentifier(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, "");
}

export function getStorageMode(): "supabase" | "local-json" {
  return isSupabaseConfigured() ? "supabase" : "local-json";
}

/* ---------------- Store Operations (Supabase + Local Fallback) ---------------- */

export async function readAdminStore(): Promise<StoreSchema> {
  if (isSupabaseConfigured()) {
    const [licenses, orders, users, coupons] = await Promise.all([
      supabaseRest<DbLicenseRow[]>("pc_licenses", { query: "select=*&order=created_at.desc" }),
      supabaseRest<DbOrderRow[]>("pc_payment_orders", { query: "select=*&order=created_at.desc" }),
      supabaseRest<DbUserRow[]>("pc_users", { query: "select=*&order=created_at.desc" }),
      supabaseRest<DbCouponRow[]>("pc_coupons", { query: "select=*&order=created_at.desc" }),
    ]);
    return {
      licenses: (licenses || []).map(fromDbLicense),
      orders: (orders || []).map(fromDbOrder),
      users: (users || []).map(fromDbUser),
      coupons: (coupons || []).map(fromDbCoupon),
    };
  }
  return ensureLocalStore();
}

export async function createLicenseRecord(input: {
  plan: PlanType;
  customerName: string;
  customerPhone: string;
  paymentMethod: string;
  trxId: string;
  amount: number;
  maxDevices?: number;
  note?: string;
}): Promise<LicenseRecord> {
  const record: LicenseRecord = {
    id: crypto.randomUUID(),
    key: generateLicenseKey(input.plan),
    plan: input.plan,
    status: "active",
    customerName: input.customerName.trim() || "অজ্ঞাত গ্রাহক",
    customerPhone: input.customerPhone.trim(),
    paymentMethod: input.paymentMethod || "manual",
    trxId: input.trxId.trim().toUpperCase(),
    amount: Number(input.amount) || 0,
    maxDevices: Math.max(1, Math.min(10, Number(input.maxDevices) || 2)),
    usedDevices: [],
    createdAt: Date.now(),
    expiresAt: computeExpiry(input.plan),
    note: input.note?.trim() || "",
  };

  if (isSupabaseConfigured()) {
    await supabaseRest("pc_licenses", { method: "POST", body: toDbLicense(record) });
    return record;
  }

  const store = ensureLocalStore();
  store.licenses.unshift(record);
  writeLocalStore(store);
  return record;
}

export async function updateLicenseStatus(
  id: string,
  status: "active" | "revoked"
): Promise<LicenseRecord | null> {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbLicenseRow[]>("pc_licenses", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(id)}`,
      body: { status },
    });
    return rows && rows[0] ? fromDbLicense(rows[0]) : null;
  }

  const store = ensureLocalStore();
  const found = store.licenses.find((l) => l.id === id);
  if (!found) return null;
  found.status = status;
  writeLocalStore(store);
  return found;
}

export async function deleteLicenseRecord(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbLicenseRow[]>("pc_licenses", {
      method: "DELETE",
      query: `id=eq.${encodeURIComponent(id)}`,
    });
    return Boolean(rows && rows.length > 0);
  }

  const store = ensureLocalStore();
  const before = store.licenses.length;
  store.licenses = store.licenses.filter((l) => l.id !== id);
  if (store.licenses.length === before) return false;
  writeLocalStore(store);
  return true;
}

export async function verifyStoredLicense(
  rawKey: string,
  deviceId?: string
): Promise<{ valid: boolean; error?: string; record?: LicenseRecord }> {
  const key = rawKey.trim().toUpperCase();

  let found: LicenseRecord | undefined;
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbLicenseRow[]>("pc_licenses", {
      query: `key=eq.${encodeURIComponent(key)}&limit=1`,
    });
    found = rows && rows[0] ? fromDbLicense(rows[0]) : undefined;
  } else {
    const store = ensureLocalStore();
    found = store.licenses.find((l) => l.key === key);
  }

  if (!found) {
    return { valid: false, error: "এই লাইসেন্স কি-টি পাওয়া যায়নি।" };
  }
  if (found.status !== "active") {
    return { valid: false, error: "এই লাইসেন্স কি-টি বন্ধ (Revoked) করা হয়েছে।" };
  }
  if (found.expiresAt && Date.now() > found.expiresAt) {
    return { valid: false, error: "এই লাইসেন্স কি-টির মেয়াদ শেষ হয়ে গেছে।" };
  }
  if (deviceId && !found.usedDevices.includes(deviceId)) {
    if (found.usedDevices.length >= found.maxDevices) {
      return {
        valid: false,
        error: `সর্বোচ্চ ${found.maxDevices}টি ডিভাইসে অ্যাক্টিভেশন সীমা পূর্ণ হয়ে গেছে।`,
      };
    }
    found.usedDevices.push(deviceId);
    if (isSupabaseConfigured()) {
      await supabaseRest("pc_licenses", {
        method: "PATCH",
        query: `id=eq.${encodeURIComponent(found.id)}`,
        body: { used_devices: found.usedDevices },
      });
    } else {
      const store = ensureLocalStore();
      const target = store.licenses.find((l) => l.id === found!.id);
      if (target) {
        target.usedDevices = found.usedDevices;
        writeLocalStore(store);
      }
    }
  }
  return { valid: true, record: found };
}

export async function createPaymentOrder(input: {
  planName: string;
  amount: number;
  method: string;
  customerName: string;
  customerPhone: string;
  trxId: string;
}): Promise<PaymentOrderRecord> {
  const amount = Number(input.amount) || 500;
  const plan: PlanType = amount >= 2500 ? "lifetime" : amount >= 900 ? "quarterly" : "monthly";

  const order: PaymentOrderRecord = {
    id: crypto.randomUUID(),
    planName: input.planName || "মাসিক প্যাকেজ",
    plan,
    amount,
    method: input.method || "bkash",
    customerName: input.customerName?.trim() || "নতুন গ্রাহক",
    customerPhone: input.customerPhone?.trim() || "",
    trxId: input.trxId?.trim().toUpperCase() || "",
    status: "pending",
    createdAt: Date.now(),
  };

  if (isSupabaseConfigured()) {
    await supabaseRest("pc_payment_orders", { method: "POST", body: toDbOrder(order) });
    return order;
  }

  const store = ensureLocalStore();
  store.orders.unshift(order);
  writeLocalStore(store);
  return order;
}

export async function approvePaymentOrder(orderId: string): Promise<{
  order: PaymentOrderRecord;
  license: LicenseRecord;
} | null> {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbOrderRow[]>("pc_payment_orders", {
      query: `id=eq.${encodeURIComponent(orderId)}&limit=1`,
    });
    if (!rows || !rows[0]) return null;
    const order = fromDbOrder(rows[0]);

    const license: LicenseRecord = {
      id: crypto.randomUUID(),
      key: generateLicenseKey(order.plan),
      plan: order.plan,
      status: "active",
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      paymentMethod: order.method,
      trxId: order.trxId,
      amount: order.amount,
      maxDevices: 2,
      usedDevices: [],
      createdAt: Date.now(),
      expiresAt: computeExpiry(order.plan),
      note: `Order #${order.id.slice(0, 6)}`,
    };

    order.status = "approved";
    order.licenseKey = license.key;

    await Promise.all([
      supabaseRest("pc_licenses", { method: "POST", body: toDbLicense(license) }),
      supabaseRest("pc_payment_orders", {
        method: "PATCH",
        query: `id=eq.${encodeURIComponent(order.id)}`,
        body: { status: "approved", license_key: license.key },
      }),
    ]);
    return { order, license };
  }

  const store = ensureLocalStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) return null;

  const license: LicenseRecord = {
    id: crypto.randomUUID(),
    key: generateLicenseKey(order.plan),
    plan: order.plan,
    status: "active",
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    paymentMethod: order.method,
    trxId: order.trxId,
    amount: order.amount,
    maxDevices: 2,
    usedDevices: [],
    createdAt: Date.now(),
    expiresAt: computeExpiry(order.plan),
    note: `Order #${order.id.slice(0, 6)}`,
  };

  order.status = "approved";
  order.licenseKey = license.key;
  store.licenses.unshift(license);
  writeLocalStore(store);
  return { order, license };
}

export async function rejectPaymentOrder(orderId: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbOrderRow[]>("pc_payment_orders", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(orderId)}`,
      body: { status: "rejected" },
    });
    return Boolean(rows && rows.length > 0);
  }

  const store = ensureLocalStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) return false;
  order.status = "rejected";
  writeLocalStore(store);
  return true;
}

export async function createUserAccount(input: {
  name: string;
  identifier: string;
  password: string;
}): Promise<{ user?: UserRecord; error?: string }> {
  const idNorm = normalizeIdentifier(input.identifier);
  if (!idNorm || idNorm.length < 5) {
    return { error: "সঠিক মোবাইল নম্বর বা ইমেইল দিন।" };
  }
  if (!input.password || input.password.length < 6) {
    return { error: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" };
  }

  if (isSupabaseConfigured()) {
    const existing = await supabaseRest<DbUserRow[]>("pc_users", {
      query: `identifier=eq.${encodeURIComponent(idNorm)}&select=id&limit=1`,
    });
    if (existing && existing.length > 0) {
      return { error: "এই মোবাইল নম্বর বা ইমেইল দিয়ে ইতিমধ্যেই অ্যাকাউন্ট আছে।" };
    }
    const salt = crypto.randomBytes(16).toString("hex");
    const user: UserRecord = {
      id: crypto.randomUUID(),
      name: input.name.trim() || "ইউজার",
      identifier: idNorm,
      salt,
      passwordHash: hashPassword(input.password, salt),
      plan: "free",
      expiresAt: null,
      createdAt: Date.now(),
    };
    const inserted = await supabaseRest<DbUserRow[]>("pc_users", {
      method: "POST",
      body: toDbUser(user),
    });
    if (!inserted) {
      return { error: "ডেটাবেজে অ্যাকাউন্ট সেভ করা যায়নি।" };
    }
    return { user };
  }

  const store = ensureLocalStore();
  if (store.users.some((u) => u.identifier === idNorm)) {
    return { error: "এই মোবাইল নম্বর বা ইমেইল দিয়ে ইতিমধ্যেই অ্যাকাউন্ট আছে।" };
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const user: UserRecord = {
    id: crypto.randomUUID(),
    name: input.name.trim() || "ইউজার",
    identifier: idNorm,
    salt,
    passwordHash: hashPassword(input.password, salt),
    plan: "free",
    expiresAt: null,
    createdAt: Date.now(),
  };
  store.users.unshift(user);
  writeLocalStore(store);
  return { user };
}

export async function authenticateUserAccount(
  identifier: string,
  password: string
): Promise<{ user?: UserRecord; error?: string }> {
  const idNorm = normalizeIdentifier(identifier);
  let found: UserRecord | undefined;

  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbUserRow[]>("pc_users", {
      query: `identifier=eq.${encodeURIComponent(idNorm)}&limit=1`,
    });
    found = rows && rows[0] ? fromDbUser(rows[0]) : undefined;
  } else {
    const store = ensureLocalStore();
    found = store.users.find((u) => u.identifier === idNorm);
  }

  if (!found) {
    return { error: "এই নম্বর বা ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।" };
  }
  const computed = hashPassword(password, found.salt);
  if (
    computed.length !== found.passwordHash.length ||
    !crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(found.passwordHash))
  ) {
    return { error: "পাসওয়ার্ড ভুল হয়েছে।" };
  }
  return { user: found };
}

export async function getUserById(id: string): Promise<UserRecord | null> {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbUserRow[]>("pc_users", {
      query: `id=eq.${encodeURIComponent(id)}&limit=1`,
    });
    return rows && rows[0] ? fromDbUser(rows[0]) : null;
  }
  const store = ensureLocalStore();
  return store.users.find((u) => u.id === id) ?? null;
}

export async function findUserByIdentifier(identifier: string): Promise<UserRecord | null> {
  const idNorm = normalizeIdentifier(identifier);
  if (!idNorm) return null;
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbUserRow[]>("pc_users", {
      query: `identifier=eq.${encodeURIComponent(idNorm)}&limit=1`,
    });
    return rows && rows[0] ? fromDbUser(rows[0]) : null;
  }
  const store = ensureLocalStore();
  return store.users.find((u) => u.identifier === idNorm) ?? null;
}

export async function forceSetUserPassword(
  userId: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" };
  }
  const newSalt = crypto.randomBytes(16).toString("hex");
  const newHash = hashPassword(newPassword, newSalt);

  if (isSupabaseConfigured()) {
    await supabaseRest("pc_users", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(userId)}`,
      body: { salt: newSalt, password_hash: newHash },
    });
    return { ok: true };
  }

  const store = ensureLocalStore();
  const local = store.users.find((u) => u.id === userId);
  if (!local) return { ok: false, error: "ইউজার পাওয়া যায়নি।" };
  local.salt = newSalt;
  local.passwordHash = newHash;
  writeLocalStore(store);
  return { ok: true };
}

export async function attachLicenseToUser(
  userId: string,
  plan: PlanType,
  licenseKey: string,
  expiresAt: number | null
): Promise<UserRecord | null> {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbUserRow[]>("pc_users", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(userId)}`,
      body: { plan, license_key: licenseKey, expires_at: expiresAt },
    });
    return rows && rows[0] ? fromDbUser(rows[0]) : null;
  }

  const store = ensureLocalStore();
  const found = store.users.find((u) => u.id === userId);
  if (!found) return null;
  found.plan = plan;
  found.licenseKey = licenseKey;
  found.expiresAt = expiresAt;
  writeLocalStore(store);
  return found;
}

export async function setUserPlanByAdmin(
  userId: string,
  plan: "free" | PlanType
): Promise<UserRecord | null> {
  const expiresAt = plan === "free" ? null : computeExpiry(plan);
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbUserRow[]>("pc_users", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(userId)}`,
      body: {
        plan,
        expires_at: expiresAt,
        ...(plan === "free" ? { license_key: null } : {}),
      },
    });
    return rows && rows[0] ? fromDbUser(rows[0]) : null;
  }

  const store = ensureLocalStore();
  const found = store.users.find((u) => u.id === userId);
  if (!found) return null;
  found.plan = plan;
  found.expiresAt = expiresAt;
  if (plan === "free") found.licenseKey = undefined;
  writeLocalStore(store);
  return found;
}

export async function updateUserProfile(
  userId: string,
  patch: { name?: string; bio?: string; avatar?: string }
): Promise<UserRecord | null> {
  if (isSupabaseConfigured()) {
    const body: Record<string, unknown> = {};
    if (typeof patch.name === "string" && patch.name.trim()) {
      body.name = patch.name.trim().slice(0, 60);
    }
    if (typeof patch.bio === "string") {
      body.bio = patch.bio.trim().slice(0, 140);
    }
    if (typeof patch.avatar === "string" && patch.avatar.length <= 800_000) {
      body.avatar = patch.avatar;
    }
    const rows = await supabaseRest<DbUserRow[]>("pc_users", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(userId)}`,
      body,
    });
    return rows && rows[0] ? fromDbUser(rows[0]) : null;
  }

  const store = ensureLocalStore();
  const found = store.users.find((u) => u.id === userId);
  if (!found) return null;
  if (typeof patch.name === "string" && patch.name.trim()) {
    found.name = patch.name.trim().slice(0, 60);
  }
  if (typeof patch.bio === "string") {
    found.bio = patch.bio.trim().slice(0, 140);
  }
  if (typeof patch.avatar === "string") {
    found.avatar = patch.avatar.length <= 800_000 ? patch.avatar : found.avatar;
  }
  writeLocalStore(store);
  return found;
}

export async function updateUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  const found = await getUserById(userId);
  if (!found) return { ok: false, error: "ইউজার পাওয়া যায়নি।" };

  const computed = hashPassword(currentPassword, found.salt);
  if (
    computed.length !== found.passwordHash.length ||
    !crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(found.passwordHash))
  ) {
    return { ok: false, error: "বর্তমান পাসওয়ার্ড সঠিক নয়।" };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" };
  }

  const newSalt = crypto.randomBytes(16).toString("hex");
  const newHash = hashPassword(newPassword, newSalt);

  if (isSupabaseConfigured()) {
    await supabaseRest("pc_users", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(userId)}`,
      body: { salt: newSalt, password_hash: newHash },
    });
    return { ok: true };
  }

  const store = ensureLocalStore();
  const local = store.users.find((u) => u.id === userId);
  if (!local) return { ok: false, error: "ইউজার পাওয়া যায়নি।" };
  local.salt = newSalt;
  local.passwordHash = newHash;
  writeLocalStore(store);
  return { ok: true };
}

export async function resetUserPasswordByAdmin(
  userId: string
): Promise<{ tempPassword?: string; error?: string }> {
  const found = await getUserById(userId);
  if (!found) return { error: "ইউজার পাওয়া যায়নি।" };

  const tempPassword = `PC@${randomBlock(4).toLowerCase()}${Math.floor(10 + Math.random() * 89)}`;
  const newSalt = crypto.randomBytes(16).toString("hex");
  const newHash = hashPassword(tempPassword, newSalt);

  if (isSupabaseConfigured()) {
    await supabaseRest("pc_users", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(userId)}`,
      body: { salt: newSalt, password_hash: newHash },
    });
    return { tempPassword };
  }

  const store = ensureLocalStore();
  const local = store.users.find((u) => u.id === userId);
  if (!local) return { error: "ইউজার পাওয়া যায়নি।" };
  local.salt = newSalt;
  local.passwordHash = newHash;
  writeLocalStore(store);
  return { tempPassword };
}

export async function getUserPaymentHistory(
  userId: string,
  identifier: string
): Promise<PaymentOrderRecord[]> {
  const norm = normalizeIdentifier(identifier);
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbOrderRow[]>("pc_payment_orders", {
      query: "select=*&order=created_at.desc",
    });
    return (rows || [])
      .map(fromDbOrder)
      .filter((o) => {
        const phoneNorm = normalizeIdentifier(o.customerPhone);
        return (phoneNorm && phoneNorm === norm) || o.id === userId;
      });
  }

  const store = ensureLocalStore();
  return store.orders.filter((o) => {
    const phoneNorm = normalizeIdentifier(o.customerPhone);
    return (phoneNorm && phoneNorm === norm) || o.id === userId;
  });
}

export async function createCoupon(
  code: string,
  discountPct: number
): Promise<{ coupon?: CouponRecord; error?: string }> {
  const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  if (cleanCode.length < 3) return { error: "কুপন কোড কমপক্ষে ৩ অক্ষরের হতে হবে।" };
  const pct = Math.max(5, Math.min(80, Math.round(discountPct)));
  const coupon: CouponRecord = {
    id: crypto.randomUUID(),
    code: cleanCode,
    discountPct: pct,
    active: true,
    usedCount: 0,
    createdAt: Date.now(),
  };

  if (isSupabaseConfigured()) {
    const existing = await supabaseRest<DbCouponRow[]>("pc_coupons", {
      query: `code=eq.${encodeURIComponent(cleanCode)}&select=id&limit=1`,
    });
    if (existing && existing.length > 0) return { error: "এই কুপন কোড ইতিমধ্যেই আছে।" };
    await supabaseRest("pc_coupons", { method: "POST", body: toDbCoupon(coupon) });
    return { coupon };
  }

  const store = ensureLocalStore();
  if (store.coupons.some((c) => c.code === cleanCode)) return { error: "এই কুপন কোড ইতিমধ্যেই আছে।" };
  store.coupons.unshift(coupon);
  writeLocalStore(store);
  return { coupon };
}

export async function toggleCouponStatus(id: string): Promise<CouponRecord | null> {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbCouponRow[]>("pc_coupons", {
      query: `id=eq.${encodeURIComponent(id)}&limit=1`,
    });
    if (!rows || !rows[0]) return null;
    const nextActive = !rows[0].active;
    const updated = await supabaseRest<DbCouponRow[]>("pc_coupons", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(id)}`,
      body: { active: nextActive },
    });
    return updated && updated[0] ? fromDbCoupon(updated[0]) : null;
  }

  const store = ensureLocalStore();
  const found = store.coupons.find((c) => c.id === id);
  if (!found) return null;
  found.active = !found.active;
  writeLocalStore(store);
  return found;
}

export async function deleteCoupon(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbCouponRow[]>("pc_coupons", {
      method: "DELETE",
      query: `id=eq.${encodeURIComponent(id)}`,
    });
    return Boolean(rows && rows.length > 0);
  }

  const store = ensureLocalStore();
  const before = store.coupons.length;
  store.coupons = store.coupons.filter((c) => c.id !== id);
  if (store.coupons.length === before) return false;
  writeLocalStore(store);
  return true;
}

export async function validateCouponCode(
  rawCode: string
): Promise<{ valid: boolean; coupon?: CouponRecord; error?: string }> {
  const code = rawCode.trim().toUpperCase();
  let found: CouponRecord | undefined;

  if (isSupabaseConfigured()) {
    const rows = await supabaseRest<DbCouponRow[]>("pc_coupons", {
      query: `code=eq.${encodeURIComponent(code)}&limit=1`,
    });
    found = rows && rows[0] ? fromDbCoupon(rows[0]) : undefined;
  } else {
    const store = ensureLocalStore();
    found = store.coupons.find((c) => c.code === code);
  }

  if (!found) return { valid: false, error: "সঠিক কুপন কোড নয়।" };
  if (!found.active) return { valid: false, error: "এই কুপন কোডটি বর্তমানে বন্ধ আছে।" };
  return { valid: true, coupon: found };
}
