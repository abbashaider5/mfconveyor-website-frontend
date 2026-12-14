import { createClient } from "@supabase/supabase-js";

export function adminClient() {
  // Read server configuration at request time, including Supabase's Vercel integration names.
  const env = process.env;
  const url = env.SUPABASE_URL?.trim() || env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    env.SUPABASE_SERVICE_ROLE_KEY?.trim() || env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !key) {
    const missing = [
      !url && "SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL",
      !key && "SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SECRET_KEY",
    ].filter(Boolean);
    console.error(
      "Supabase configuration missing in",
      env.VERCEL_ENV || env.NODE_ENV,
      missing,
    );
    throw new Error(
      "The enquiry service is temporarily unavailable. Please try again later.",
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
