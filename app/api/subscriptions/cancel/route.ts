import { NextRequest, NextResponse } from 'next/server'
import { createServerClientWithCookies } from '@/lib/supabase/server'
import { cancelSubscription } from '@/lib/stripe/config'
import { z } from 'zod'

const cancelSubscriptionSchema = z.object({
  subscriptionId: z.string().uuid(),
})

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

    // Validar datos de entrada
    const body = await request.json()
    const { subscriptionId } = cancelSubscriptionSchema.parse(body)

    // Obtener la suscripción de la base de datos
    const { data: subscription, error: subscriptionError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('id', subscriptionId)
      .eq('subscriber_id', user.id)
      .single()

    if (subscriptionError || !subscription) {
      return NextResponse.json(
        { error: 'Suscripción no encontrada' },
        { status: 404 }
      )
    }

    if (subscription.status !== 'active') {
      return NextResponse.json(
        { error: 'La suscripción no está activa' },
        { status: 400 }
      )
    }

    // Cancelar la suscripción en Stripe
    const stripeSubscription = await cancelSubscription(subscription.stripe_subscription_id)

    // Actualizar el estado en la base de datos
    const { error: updateError } = await supabase
      .from('subscriptions')
      .update({
        status: 'canceled',
        updated_at: new Date().toISOString(),
      })
      .eq('id', subscriptionId)

    if (updateError) {
      throw updateError
    }

    return NextResponse.json({
      success: true,
      data: {
        message: 'Suscripción cancelada exitosamente',
        cancelAt: stripeSubscription.cancel_at,
      },
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error al cancelar suscripción:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}