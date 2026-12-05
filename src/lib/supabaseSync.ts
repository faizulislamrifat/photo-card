/**
 * Zero-dependency Supabase PostgREST cloud sync helper.
 * Automatically activates when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local / Vercel.
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function supabaseRest<T = unknown>(
  table: "pc_users" | "pc_licenses" | "pc_payment_orders",
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    query?: string;
    body?: unknown;
  } = {}
): Promise<T | null> {
  const baseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!baseUrl || !serviceKey) return null;

  const url = `${baseUrl}/rest/v1/${table}${options.query ? `?${options.query}` : ""}`;
  const res = await fetch(url, {
    method: options.method || "GET",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
