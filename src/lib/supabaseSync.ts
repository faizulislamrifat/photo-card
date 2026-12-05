/**
 * Zero-dependency Supabase PostgREST cloud database client.
 * Automatically activates when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local / Vercel.
 */
export type SupabaseTable =
  | "pc_users"
  | "pc_licenses"
  | "pc_payment_orders"
  | "pc_coupons";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

export async function supabaseRest<T = unknown>(
  table: SupabaseTable,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    query?: string;
    body?: unknown;
    upsert?: boolean;
  } = {}
): Promise<T | null> {
  const baseUrl = process.env.SUPABASE_URL?.trim().replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!baseUrl || !serviceKey) return null;

  const url = `${baseUrl}/rest/v1/${table}${options.query ? `?${options.query}` : ""}`;
  const prefer = options.upsert
    ? "return=representation,resolution=merge-duplicates"
    : "return=representation";

  const res = await fetch(url, {
    method: options.method || "GET",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Prefer: prefer,
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error(`[Supabase] ${options.method || "GET"} ${table} failed (${res.status}):`, errText);
    return null;
  }

  if (res.status === 204) return [] as unknown as T;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
