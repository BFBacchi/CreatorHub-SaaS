import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { createPostSchema } from '@/utils/validations'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerClient()
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get creator profile
    const { data: creatorProfile, error: profileError } = await supabase
      .from('creator_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (profileError || !creatorProfile) {
      return NextResponse.json(
        { error: 'Creator profile not found' },
        { status: 404 }
      )
    }

    const formData = await request.formData()
    const title = formData.get('title') as string
    const content = formData.get('content') as string
    const type = formData.get('type') as string
    const is_premium = formData.get('is_premium') === 'true'
    const file = formData.get('file') as File | null

    // Validate post data
    const validatedData = createPostSchema.parse({
      title,
      content,
      type,
      is_premium,
    })

    let content_url: string | null = null

    // Handle file upload if provided
    if (file && validatedData.type !== 'text') {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `posts/${creatorProfile.id}/${fileName}`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('content')
        .upload(filePath, file)

      if (uploadError) {
        throw uploadError
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('content')
        .getPublicUrl(uploadData.path)

      content_url = publicUrl
    }

    // Create post in database
    const { data: post, error: createError } = await supabase
      .from('posts')
      .insert({
        creator_id: creatorProfile.id,
        title: validatedData.title,
        content: validatedData.content,
        content_url,
        type: validatedData.type,
        is_premium: validatedData.is_premium,
      })
      .select()
      .single()

    if (createError) {
      // If database creation fails and we uploaded a file, delete it
      if (content_url) {
        const filePath = content_url.split('/').pop()
        if (filePath) {
          await supabase.storage
            .from('content')
            .remove([`posts/${creatorProfile.id}/${filePath}`])
        }
      }
      throw createError
    }

    return NextResponse.json({ post })

  } catch (error) {
    console.error('Error creating post:', error)
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerClient()
    const { searchParams } = new URL(request.url)
    const creator_id = searchParams.get('creator_id')
    
    if (!creator_id) {
      return NextResponse.json(
        { error: 'Creator ID is required' },
        { status: 400 }
      )
    }

    // Get posts for the creator
    const { data: posts, error } = await supabase
      .from('posts')
      .select('*')
      .eq('creator_id', creator_id)
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return NextResponse.json({ posts })

  } catch (error) {
    console.error('Error fetching posts:', error)
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}