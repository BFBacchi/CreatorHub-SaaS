import { NextRequest, NextResponse } from 'next/server'
import { createServerAdminClient } from '@/lib/supabase/server'
import { EmailService } from '@/lib/email/service'

// Esta ruta debe ser llamada por un servicio de cron externo (como Vercel Cron)
// o configurarse en un servicio como GitHub Actions

export async function GET(request: NextRequest) {
  try {
    // Verificar token de autorización para cron
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const supabase = await createServerAdminClient()
    
    // Obtener todos los creadores activos
    const { data: creators, error } = await supabase
      .from('creator_profiles')
      .select('id, display_name')

    if (error) {
      throw error
    }

    const results = []
    
    // Enviar resumen semanal a cada creador
    for (const creator of creators || []) {
      try {
        await EmailService.sendWeeklySummary(creator.id)
        results.push({
          creatorId: creator.id,
          success: true,
        })
      } catch (error) {
        console.error(`Error enviando resumen a creador ${creator.id}:`, error)
        results.push({
          creatorId: creator.id,
          success: false,
          error: error instanceof Error ? error.message : 'Error desconocido',
        })
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Resúmenes semanales enviados',
      results,
    })

  } catch (error) {
    console.error('Error en cron de resumen semanal:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}