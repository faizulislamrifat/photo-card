import crypto from "crypto";
import { cookies } from "next/headers";
import { getUserById, type UserRecord } from "@/lib/serverStore";

export const USER_COOKIE_NAME = "pc_user_session";

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "photo-card-user-secret-2026";
}

export function createUserToken(userId: string): string {
  const payload = `usr:${userId}:${Date.now()}`;
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  return Buffer.from(`${payload}:${sig}`).toString("base64url");
}

export function verifyUserToken(token?: string | null): string | null {
  if (!token) return null;
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split(":");
    if (parts.length !== 4 || parts[0] !== "usr") return null;
    const payload = `${parts[0]}:${parts[1]}:${parts[2]}`;
    const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
    if (!crypto.timingSafeEqual(Buffer.from(parts[3]), Buffer.from(expected))) return null;
    return parts[1];
  } catch {
    return null;
  }
}

export interface SafeUser {
  id: string;
  name: string;
  identifier: string;
  avatar?: string;
  bio?: string;
  plan: "free" | "monthly" | "quarterly" | "lifetime";
  licenseKey?: string;
  expiresAt: number | null;
  createdAt: number;
}

export function toSafeUser(u: UserRecord): SafeUser {
  const expired = Boolean(u.expiresAt && Date.now() > u.expiresAt);
  return {
    id: u.id,
    name: u.name,
    identifier: u.identifier,
    avatar: u.avatar,
    bio: u.bio,
    plan: expired ? "free" : u.plan,
    licenseKey: expired ? undefined : u.licenseKey,
    expiresAt: expired ? null : u.expiresAt,
    createdAt: u.createdAt,
  };
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(USER_COOKIE_NAME)?.value;
  const userId = verifyUserToken(token);
  if (!userId) return null;
  const rec = await getUserById(userId);
  if (!rec) return null;
  return toSafeUser(rec);
}
