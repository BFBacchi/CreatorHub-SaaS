import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { cancelSubscription } from '@/lib/stripe-helpers'
import { ApiResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { subscription_id } = body

    if (!subscription_id) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'ID de suscripción requerido'
      }, { status: 400 })
    }

    // Verificar autenticación
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Token de autorización requerido'
      }, { status: 401 })
    }

    const token = authHeader.split(' ')[1]
    
    // Verificar el token con Supabase
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token)
    
    if (authError || !user) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Token inválido'
      }, { status: 401 })
    }

    // Verificar que el usuario sea el propietario de la suscripción
    const { data: subscription, error: subscriptionError } = await supabaseAdmin
      .from('subscriptions')
      .select('stripe_subscription_id, creator_id')
      .eq('id', subscription_id)
      .eq('subscriber_id', user.id)
      .single()

    if (subscriptionError || !subscription) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Suscripción no encontrada o no tienes permisos para cancelarla'
      }, { status: 404 })
    }

    // Cancelar suscripción en Stripe
    const canceledSubscription = await cancelSubscription(subscription.stripe_subscription_id)

    if (!canceledSubscription) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al cancelar la suscripción en Stripe'
      }, { status: 500 })
    }

    // Actualizar estado en la base de datos
    const { error: updateError } = await supabaseAdmin
      .from('subscriptions')
      .update({
        status: 'canceled',
        updated_at: new Date().toISOString()
      })
      .eq('id', subscription_id)

    if (updateError) {
      console.error('Error updating subscription status:', updateError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al actualizar el estado de la suscripción'
      }, { status: 500 })
    }

    // Actualizar analytics del creador
    await supabaseAdmin
      .from('analytics')
      .update({
        subscribers_count: supabaseAdmin.raw('subscribers_count - 1'),
        updated_at: new Date().toISOString()
      })
      .eq('creator_id', subscription.creator_id)

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'Suscripción cancelada exitosamente'
    })

  } catch (error) {
    console.error('Error canceling subscription:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}