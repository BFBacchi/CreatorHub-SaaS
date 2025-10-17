import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { createCreatorProfileSchema } from '@/utils/validations'
import { stripe } from '@/lib/stripe/config'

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

    // Parse and validate request body
    const body = await request.json()
    const validatedData = createCreatorProfileSchema.parse(body)

    // Check if user already has a creator profile
    const { data: existingProfile } = await supabase
      .from('creator_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (existingProfile) {
      return NextResponse.json(
        { error: 'Creator profile already exists' },
        { status: 400 }
      )
    }

    // Check if slug is already taken
    const { data: existingSlug } = await supabase
      .from('creator_profiles')
      .select('id')
      .eq('slug', validatedData.slug)
      .single()

    if (existingSlug) {
      return NextResponse.json(
        { error: 'Slug is already taken' },
        { status: 400 }
      )
    }

    // Create Stripe Connect account for the creator
    const stripeAccount = await stripe.accounts.create({
      type: 'express',
      country: 'US',
      email: user.email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
    })

    // Create creator profile in database
    const { data: creatorProfile, error: createError } = await supabase
      .from('creator_profiles')
      .insert({
        user_id: user.id,
        display_name: validatedData.display_name,
        bio: validatedData.bio,
        slug: validatedData.slug,
        subscription_price: validatedData.subscription_price,
        stripe_account_id: stripeAccount.id,
      })
      .select()
      .single()

    if (createError) {
      // If database creation fails, delete the Stripe account
      await stripe.accounts.del(stripeAccount.id)
      throw createError
    }

    // Update user role to creator
    await supabase
      .from('users')
      .update({ role: 'creator' })
      .eq('id', user.id)

    // Create account link for Stripe onboarding
    const accountLink = await stripe.accountLinks.create({
      account: stripeAccount.id,
      refresh_url: `${process.env.NEXTAUTH_URL}/dashboard/settings`,
      return_url: `${process.env.NEXTAUTH_URL}/dashboard`,
      type: 'account_onboarding',
    })

    return NextResponse.json({
      creator_profile: creatorProfile,
      onboarding_url: accountLink.url,
    })

  } catch (error) {
    console.error('Error creating creator profile:', error)
    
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