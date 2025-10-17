import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { z } from "zod";

const bodySchema = z.object({
  display_name: z.string().min(1),
  bio: z.string().optional(),
  slug: z.string().min(3),
  avatar_url: z.string().url().optional(),
  banner_url: z.string().url().optional(),
});

export async function POST(req: Request) {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await req.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
  }

  const payload = parsed.data;
  const { data, error } = await supabase
    .from("creator_profiles")
    .insert({
      user_id: user.id,
      display_name: payload.display_name,
      bio: payload.bio ?? null,
      slug: payload.slug,
      avatar_url: payload.avatar_url ?? null,
      banner_url: payload.banner_url ?? null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ profile: data }, { status: 201 });
}
