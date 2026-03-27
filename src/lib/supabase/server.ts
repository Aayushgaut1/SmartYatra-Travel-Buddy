import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function normalizeUrl(raw: string | undefined): string {
  if (!raw?.trim()) return "";
  return raw.trim().replace(/\/+$/, "");
}

/** Server-only client (bypasses RLS). Use only in Route Handlers / Server Actions. */
export function createServiceClient(): SupabaseClient | null {
  const url = normalizeUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function supabaseEnvStatus(): {
  hasUrl: boolean;
  hasServiceKey: boolean;
} {
  return {
    hasUrl: Boolean(normalizeUrl(process.env.NEXT_PUBLIC_SUPABASE_URL)),
    hasServiceKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()),
  };
}
