"use client";
import { Suspense, useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";

function AuthContent() {
  const supabase = getSupabaseBrowserClient();
  const router = useRouter();
  const search = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const redirect = search.get("redirect") ?? "/dashboard";

  useEffect(() => {
    if (!supabase) return;
    const { data: sub } = supabase.auth.onAuthStateChange((event: string) => {
      if (event === "SIGNED_IN") router.push(redirect);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [router, redirect, supabase]);

  const signIn = async () => {
    setLoading(true);
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert(error.message);
    setLoading(false);
  };

  const signUp = async () => {
    setLoading(true);
    if (!supabase) return;
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) alert(error.message);
    setLoading(false);
  };

  const signInWithGoogle = async () => {
    if (!supabase) return;
    const { data, error } = await supabase.auth.signInWithOAuth({ provider: "google" });
    if (error) alert(error.message);
    else if (data?.url) window.location.href = data.url;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-4">
        <h1 className="text-2xl font-semibold">Acceder a CreatorHub</h1>
        <div className="space-y-2">
          <input
            type="email"
            placeholder="Email"
            className="w-full border rounded-xl px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Contraseña"
            className="w-full border rounded-xl px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button className="rounded-xl border px-3 py-2" disabled={loading} onClick={signIn}>
            Iniciar sesión
          </button>
          <button className="rounded-xl border px-3 py-2" disabled={loading} onClick={signUp}>
            Crear cuenta
          </button>
        </div>
        <div className="pt-4">
          <button className="w-full rounded-xl border px-3 py-2" onClick={signInWithGoogle}>
            Continuar con Google
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="p-6">Cargando…</div>}>
      <AuthContent />
    </Suspense>
  );
}
