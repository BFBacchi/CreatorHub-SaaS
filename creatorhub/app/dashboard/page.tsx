import { createSupabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Stats } from "@/components/stats";
import { ContentCard } from "@/components/content-card";
import { SubscribersTable } from "@/components/subscribers-table";

export default async function DashboardPage() {
  const supabase = createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  // Placeholder safe queries
  const { data: analytics } = await supabase
    .from("analytics")
    .select("views, subscribers_count, revenue")
    .eq("creator_id", user.id)
    .single();

  const { data: posts } = await supabase
    .from("posts")
    .select("id, title, type, content_url, created_at")
    .eq("creator_id", user.id)
    .order("created_at", { ascending: false })
    .limit(6);

  const { data: subscribers } = await supabase
    .from("subscriptions")
    .select("id, status, plan_type, created_at")
    .eq("creator_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      <section>
        <h1 className="text-2xl font-semibold">Tu panel</h1>
        <p className="text-sm text-muted-foreground">Bienvenido de vuelta.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Stats
            views={analytics?.views ?? 0}
            subscribers={analytics?.subscribers_count ?? 0}
            revenue={analytics?.revenue ?? 0}
          />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Contenido reciente</h2>
          {/* Upload modal trigger would go here */}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(posts ?? []).map((p) => (
            <ContentCard key={p.id} title={p.title} type={p.type} url={p.content_url} />)
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Suscriptores recientes</h2>
        <div className="rounded-2xl border">
          <SubscribersTable rows={subscribers ?? []} />
        </div>
      </section>
    </main>
  );
}
