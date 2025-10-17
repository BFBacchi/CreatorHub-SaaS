import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  const type = form.get("type"); // video | pdf | image
  const title = form.get("title");

  if (!(file instanceof File) || typeof type !== "string" || typeof title !== "string") {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  // find creator id by user
  const { data: profile } = await supabase
    .from("creator_profiles")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!profile) return NextResponse.json({ error: "Creator profile not found" }, { status: 400 });

  const bucket = "creator-content";
  const filePath = `${profile.id}/${Date.now()}-${file.name}`;

  const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, file, {
    cacheControl: "public, max-age=31536000, immutable",
    upsert: false,
  });
  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 400 });

  const { data: publicUrl } = supabase.storage.from(bucket).getPublicUrl(filePath);

  const { data: post, error: postError } = await supabase
    .from("posts")
    .insert({ creator_id: profile.id, title, content_url: publicUrl.publicUrl, type })
    .select()
    .single();

  if (postError) return NextResponse.json({ error: postError.message }, { status: 400 });

  return NextResponse.json({ post }, { status: 201 });
}
