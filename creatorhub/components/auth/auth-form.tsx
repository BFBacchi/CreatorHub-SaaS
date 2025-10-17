"use client";

import { Auth, ThemeSupa } from "@supabase/auth-ui-react";
import { getSupabaseBrowser } from "@/lib/supabase/client";

export function AuthForm() {
  const supabase = getSupabaseBrowser();

  return (
    <Auth
      supabaseClient={supabase as any}
      appearance={{
        theme: ThemeSupa,
        style: {
          button: { borderRadius: 12 },
          input: { borderRadius: 12 },
          anchor: { color: "inherit" },
        },
      }}
      providers={["github", "google"]}
      redirectTo={typeof window !== "undefined" ? `${window.location.origin}/dashboard` : undefined}
      localization={{
        variables: {
          sign_in: { email_label: "Email", password_label: "Contraseña" },
          sign_up: { email_label: "Email", password_label: "Contraseña" },
        },
      }}
    />
  );
}
