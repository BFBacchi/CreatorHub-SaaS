import { createSupabaseServer } from "@/lib/supabase/server";
import Link from "next/link";

interface Props {
  params: { slug: string };
}

export default async function CreatorPublicPage({ params }: Props) {
  const supabase = createSupabaseServer();
  const { data: profile } = await supabase
    .from("creator_profiles")
    .select("id, display_name, bio, avatar_url, banner_url")
    .eq("slug", params.slug)
    .single();

  const { data: posts } = await supabase
    .from("posts")
    .select("id, title, type, content_url, created_at")
    .eq("creator_id", profile?.id ?? "")
    .order("created_at", { ascending: false })
    .limit(12);

  if (!profile) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">Creador no encontrado</h1>
        <p className="mt-2 text-muted-foreground">Revisa la URL o explora otros perfiles.</p>
        <Link className="mt-6 inline-block rounded-2xl border px-4 py-2" href="/">Volver al inicio</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <section className="rounded-2xl border p-6">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={profile.avatar_url ?? "/vercel.svg"} alt={profile.display_name} className="size-16 rounded-full" />
          <div>
            <h1 className="text-2xl font-semibold">{profile.display_name}</h1>
            <p className="text-sm text-muted-foreground">{profile.bio}</p>
          </div>
          <div className="ml-auto">
            <Link href={`/subscriptions/checkout?creator=${profile.id}`} className="rounded-2xl bg-foreground px-4 py-2 text-background">Suscribirme</Link>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        {(posts ?? []).map((p) => (
          <article key={p.id} className="rounded-2xl border p-4">
            <h3 className="font-semibold">{p.title}</h3>
            <p className="text-xs text-muted-foreground">{p.type}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
