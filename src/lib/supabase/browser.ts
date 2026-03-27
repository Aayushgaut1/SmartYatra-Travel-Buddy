import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Browser client (anon key). Use when you add RLS policies + auth.
 * Listing/saving trips today goes through /api/trips (service role on server).
 */
export function createBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "") ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  if (!url || !key) return null;
  return createClient(url, key);
}
