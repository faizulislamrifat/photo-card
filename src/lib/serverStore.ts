import fs from "fs";
import path from "path";
import crypto from "crypto";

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

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

function ensureStore(): StoreSchema {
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

function writeStore(store: StoreSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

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

export function readAdminStore(): StoreSchema {
  return ensureStore();
}

export function createLicenseRecord(input: {
  plan: PlanType;
  customerName: string;
  customerPhone: string;
  paymentMethod: string;
  trxId: string;
  amount: number;
  maxDevices?: number;
  note?: string;
}): LicenseRecord {
  const store = ensureStore();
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
  store.licenses.unshift(record);
  writeStore(store);
  return record;
}

export function updateLicenseStatus(id: string, status: "active" | "revoked"): LicenseRecord | null {
  const store = ensureStore();
  const found = store.licenses.find((l) => l.id === id);
  if (!found) return null;
  found.status = status;
  writeStore(store);
  return found;
}

export function deleteLicenseRecord(id: string): boolean {
  const store = ensureStore();
  const before = store.licenses.length;
  store.licenses = store.licenses.filter((l) => l.id !== id);
  if (store.licenses.length === before) return false;
  writeStore(store);
  return true;
}

export function verifyStoredLicense(
  rawKey: string,
  deviceId?: string
): { valid: boolean; error?: string; record?: LicenseRecord } {
  const key = rawKey.trim().toUpperCase();
  const store = ensureStore();
  const found = store.licenses.find((l) => l.key === key);
  if (!found) {
    return { valid: false, error: "এই লাইসেন্স কি-টি পাওয়া যায়নি।" };
  }
  if (found.status !== "active") {
    return { valid: false, error: "এই লাইসেন্স কি-টি বন্ধ (Revoked) করা হয়েছে।" };
  }
  if (found.expiresAt && Date.now() > found.expiresAt) {
    return { valid: false, error: "এই লাইসেন্স কি-টির মেয়াদ শেষ হয়ে গেছে।" };
  }
  if (deviceId) {
    if (!found.usedDevices.includes(deviceId)) {
      if (found.usedDevices.length >= found.maxDevices) {
        return {
          valid: false,
          error: `সর্বোচ্চ ${found.maxDevices}টি ডিভাইসে অ্যাক্টিভেশন সীমা পূর্ণ হয়ে গেছে।`,
        };
      }
      found.usedDevices.push(deviceId);
      writeStore(store);
    }
  }
  return { valid: true, record: found };
}

export function createPaymentOrder(input: {
  planName: string;
  amount: number;
  method: string;
  customerName: string;
  customerPhone: string;
  trxId: string;
}): PaymentOrderRecord {
  const store = ensureStore();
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
  store.orders.unshift(order);
  writeStore(store);
  return order;
}

export function approvePaymentOrder(orderId: string): {
  order: PaymentOrderRecord;
  license: LicenseRecord;
} | null {
  const store = ensureStore();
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
  writeStore(store);
  return { order, license };
}

export function rejectPaymentOrder(orderId: string): boolean {
  const store = ensureStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) return false;
  order.status = "rejected";
  writeStore(store);
  return true;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function normalizeIdentifier(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, "");
}

export function createUserAccount(input: {
  name: string;
  identifier: string;
  password: string;
}): { user?: UserRecord; error?: string } {
  const store = ensureStore();
  const idNorm = normalizeIdentifier(input.identifier);
  if (!idNorm || idNorm.length < 5) {
    return { error: "সঠিক মোবাইল নম্বর বা ইমেইল দিন।" };
  }
  if (!input.password || input.password.length < 6) {
    return { error: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" };
  }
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
  writeStore(store);
  return { user };
}

export function authenticateUserAccount(
  identifier: string,
  password: string
): { user?: UserRecord; error?: string } {
  const store = ensureStore();
  const idNorm = normalizeIdentifier(identifier);
  const found = store.users.find((u) => u.identifier === idNorm);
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

export function getUserById(id: string): UserRecord | null {
  const store = ensureStore();
  return store.users.find((u) => u.id === id) ?? null;
}

export function attachLicenseToUser(
  userId: string,
  plan: PlanType,
  licenseKey: string,
  expiresAt: number | null
): UserRecord | null {
  const store = ensureStore();
  const found = store.users.find((u) => u.id === userId);
  if (!found) return null;
  found.plan = plan;
  found.licenseKey = licenseKey;
  found.expiresAt = expiresAt;
  writeStore(store);
  return found;
}

export function setUserPlanByAdmin(userId: string, plan: "free" | PlanType): UserRecord | null {
  const store = ensureStore();
  const found = store.users.find((u) => u.id === userId);
  if (!found) return null;
  found.plan = plan;
  found.expiresAt = plan === "free" ? null : computeExpiry(plan);
  if (plan === "free") found.licenseKey = undefined;
  writeStore(store);
  return found;
}

export function updateUserProfile(
  userId: string,
  patch: { name?: string; bio?: string; avatar?: string }
): UserRecord | null {
  const store = ensureStore();
  const found = store.users.find((u) => u.id === userId);
  if (!found) return null;
  if (typeof patch.name === "string" && patch.name.trim()) {
    found.name = patch.name.trim().slice(0, 60);
  }
  if (typeof patch.bio === "string") {
    found.bio = patch.bio.trim().slice(0, 140);
  }
  if (typeof patch.avatar === "string") {
    // Allow clearing ("") or storing compressed data URL (max ~600KB)
    found.avatar = patch.avatar.length <= 800_000 ? patch.avatar : found.avatar;
  }
  writeStore(store);
  return found;
}

export function updateUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): { ok: boolean; error?: string } {
  const store = ensureStore();
  const found = store.users.find((u) => u.id === userId);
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
  found.salt = newSalt;
  found.passwordHash = hashPassword(newPassword, newSalt);
  writeStore(store);
  return { ok: true };
}

export function resetUserPasswordByAdmin(userId: string): { tempPassword?: string; error?: string } {
  const store = ensureStore();
  const found = store.users.find((u) => u.id === userId);
  if (!found) return { error: "ইউজার পাওয়া যায়নি।" };

  const tempPassword = `PC@${randomBlock(4).toLowerCase()}${Math.floor(10 + Math.random() * 89)}`;
  const newSalt = crypto.randomBytes(16).toString("hex");
  found.salt = newSalt;
  found.passwordHash = hashPassword(tempPassword, newSalt);
  writeStore(store);
  return { tempPassword };
}

export function getUserPaymentHistory(userId: string, identifier: string): PaymentOrderRecord[] {
  const store = ensureStore();
  const norm = normalizeIdentifier(identifier);
  return store.orders.filter((o) => {
    const phoneNorm = normalizeIdentifier(o.customerPhone);
    return (phoneNorm && phoneNorm === norm) || o.id === userId;
  });
}

export function createCoupon(code: string, discountPct: number): { coupon?: CouponRecord; error?: string } {
  const store = ensureStore();
  const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  if (cleanCode.length < 3) return { error: "কুপন কোড কমপক্ষে ৩ অক্ষরের হতে হবে।" };
  if (store.coupons.some((c) => c.code === cleanCode)) return { error: "এই কুপন কোড ইতিমধ্যেই আছে।" };
  const pct = Math.max(5, Math.min(80, Math.round(discountPct)));
  const coupon: CouponRecord = {
    id: crypto.randomUUID(),
    code: cleanCode,
    discountPct: pct,
    active: true,
    usedCount: 0,
    createdAt: Date.now(),
  };
  store.coupons.unshift(coupon);
  writeStore(store);
  return { coupon };
}

export function toggleCouponStatus(id: string): CouponRecord | null {
  const store = ensureStore();
  const found = store.coupons.find((c) => c.id === id);
  if (!found) return null;
  found.active = !found.active;
  writeStore(store);
  return found;
}

export function deleteCoupon(id: string): boolean {
  const store = ensureStore();
  const before = store.coupons.length;
  store.coupons = store.coupons.filter((c) => c.id !== id);
  if (store.coupons.length === before) return false;
  writeStore(store);
  return true;
}

export function validateCouponCode(rawCode: string): { valid: boolean; coupon?: CouponRecord; error?: string } {
  const store = ensureStore();
  const code = rawCode.trim().toUpperCase();
  const found = store.coupons.find((c) => c.code === code);
  if (!found) return { valid: false, error: "সঠিক কুপন কোড নয়।" };
  if (!found.active) return { valid: false, error: "এই কুপন কোডটি বর্তমানে বন্ধ আছে।" };
  return { valid: true, coupon: found };
}
