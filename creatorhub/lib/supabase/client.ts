"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getEnv } from "@/lib/env";

let singleton: ReturnType<typeof createBrowserClient> | null = null;

export function getSupabaseBrowser() {
  if (singleton) return singleton;
  const env = getEnv();
  singleton = createBrowserClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return singleton;
}
