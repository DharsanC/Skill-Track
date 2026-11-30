import { createBrowserClient } from "@supabase/ssr";

const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const rawKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();

const supabaseUrl = rawUrl || "https://placeholder-project.supabase.co";
const supabaseAnonKey = rawKey || "placeholder-anon-key";

export function isSupabaseConfigured() {
  return Boolean(
    rawUrl &&
      rawKey &&
      !rawUrl.includes("placeholder-project") &&
      !rawKey.includes("placeholder-anon-key")
  );
}

export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
