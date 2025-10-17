import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { AuthForm } from "@/components/auth/auth-form";

export default async function AuthPage() {
  const supabase = createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-2xl font-semibold">Accede a CreatorHub</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Crea tu espacio o entra a tu cuenta.
      </p>
      <div className="mt-6 rounded-2xl border p-6 shadow-sm">
        <AuthForm />
      </div>
    </main>
  );
}
