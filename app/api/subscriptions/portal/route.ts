import { NextRequest, NextResponse } from 'next/server'
import { createServerClientWithCookies } from '@/lib/supabase/server'
import { createCustomerPortal } from '@/lib/stripe/config'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClientWithCookies()
    
    // Verificar autenticación
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    // Obtener el Stripe Customer ID del usuario
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('subscriber_id', user.id)
      .not('stripe_customer_id', 'is', null)
      .limit(1)
      .single()

    if (!subscription?.stripe_customer_id) {
      return NextResponse.json(
        { error: 'No se encontró información de facturación' },
        { status: 404 }
      )
    }

    // Crear sesión del portal de cliente
    const returnUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/subscriptions`
    const session = await createCustomerPortal(
      subscription.stripe_customer_id,
      returnUrl
    )

    return NextResponse.json({
      success: true,
      data: {
        portalUrl: session.url,
      },
    })

  } catch (error) {
    console.error('Error al crear portal de cliente:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}