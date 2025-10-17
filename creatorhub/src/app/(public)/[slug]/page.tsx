import { getSupabaseServerClient } from "@/lib/supabase/server";
import Image from "next/image";

interface Props { params: { slug: string } }

export default async function CreatorPublicPage({ params }: Props) {
  const supabase = await getSupabaseServerClient();
  const { data: profile } = await supabase
    .from("creator_profiles")
    .select("display_name, bio, avatar_url, banner_url")
    .eq("slug", params.slug)
    .single();

  if (!profile) {
    return <div className="p-6">Perfil no encontrado</div>;
  }

  return (
    <div className="min-h-screen">
      {profile.banner_url && (
        <div className="relative h-56 w-full">
          <Image src={profile.banner_url} alt="banner" fill className="object-cover" />
        </div>
      )}
      <div className="max-w-3xl mx-auto p-6 space-y-4">
        <div className="flex items-center gap-4">
          {profile.avatar_url && (
            <Image src={profile.avatar_url} alt="avatar" width={72} height={72} className="rounded-full" />
          )}
          <div>
            <h1 className="text-2xl font-semibold">{profile.display_name}</h1>
            <p className="text-muted-foreground">{profile.bio}</p>
          </div>
        </div>
        <button className="rounded-2xl border px-4 py-2">Suscribirse</button>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";
