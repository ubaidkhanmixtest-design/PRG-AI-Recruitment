// Supabase client. Configured only when both public env vars are set to real
// values; otherwise the app stays in local demo mode (localStorage + samples).
// The anon/publishable key is safe in the browser ONLY because Row Level
// Security is enabled with authenticated-only policies. Never put the
// service-role key or database password in NEXT_PUBLIC_* variables.
import { createClient, SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabaseConfigured =
  /^https:\/\/.+\.supabase\.co$/.test(url) &&
  anonKey.length > 20 &&
  !anonKey.includes("your-") &&
  !url.includes("your-project");

let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  if (!client) client = createClient(url, anonKey);
  return client;
}
