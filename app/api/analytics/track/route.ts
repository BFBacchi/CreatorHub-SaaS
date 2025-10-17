import { NextRequest, NextResponse } from 'next/server'
import { createServerClientWithCookies, createServerAdminClient } from '@/lib/supabase/server'
import { z } from 'zod'

const trackEventSchema = z.object({
  eventType: z.enum(['page_view', 'post_view']),
  creatorId: z.string().uuid(),
  postId: z.string().uuid().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClientWithCookies()
    const adminSupabase = await createServerAdminClient()
    
    // Validar datos de entrada
    const body = await request.json()
    const { eventType, creatorId, postId } = trackEventSchema.parse(body)

    // Obtener información del usuario (si está autenticado)
    const { data: { user } } = await supabase.auth.getUser()
    const userId = user?.id || null

    // Obtener IP del visitante para tracking único
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    const userAgent = request.headers.get('user-agent') || 'unknown'
    
    // Crear hash único del visitante para el día
    const visitorHash = await generateVisitorHash(ip, userAgent, new Date().toDateString())

    const today = new Date().toISOString().split('T')[0]

    // Buscar o crear registro de analytics para hoy
    const { data: analyticsRecord } = await adminSupabase
      .from('analytics')
      .select('*')
      .eq('creator_id', creatorId)
      .eq('date', today)
      .single()

    if (analyticsRecord) {
      // Verificar si este visitante ya fue contado hoy
      const uniqueVisitorKey = `visitor:${creatorId}:${today}:${visitorHash}`
      const isNewVisitor = await checkAndSetUniqueVisitor(uniqueVisitorKey)

      // Actualizar registro existente
      const updates: any = {
        views: analyticsRecord.views + 1,
      }

      if (isNewVisitor) {
        updates.unique_visitors = analyticsRecord.unique_visitors + 1
      }

      await adminSupabase
        .from('analytics')
        .update(updates)
        .eq('id', analyticsRecord.id)
    } else {
      // Crear nuevo registro
      await adminSupabase
        .from('analytics')
        .insert({
          creator_id: creatorId,
          date: today,
          views: 1,
          unique_visitors: 1,
          new_subscribers: 0,
          canceled_subscriptions: 0,
          revenue: 0,
        })
    }

    // Si es una vista de post, registrar en tabla separada (opcional)
    if (eventType === 'post_view' && postId) {
      // Aquí podrías registrar vistas específicas de posts
      // para analytics más detallados
    }

    return NextResponse.json({
      success: true,
      message: 'Evento registrado exitosamente',
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error al registrar evento:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// Función para generar hash único del visitante
async function generateVisitorHash(ip: string, userAgent: string, date: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(`${ip}:${userAgent}:${date}`)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

// Función simulada para verificar visitantes únicos
// En producción, usarías Redis o una solución similar
async function checkAndSetUniqueVisitor(key: string): Promise<boolean> {
  // Esta es una implementación simplificada
  // En producción necesitarías un sistema de caché como Redis
  return true
}