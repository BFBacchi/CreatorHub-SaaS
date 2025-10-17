import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export interface EmailTemplate {
  to: string
  subject: string
  html: string
}

export async function sendWelcomeEmail(subscriberEmail: string, creatorName: string, creatorSlug: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: 'CreatorHub <noreply@creatorhub.com>',
      to: subscriberEmail,
      subject: `¡Bienvenido a ${creatorName}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #333; margin-bottom: 10px;">¡Bienvenido a ${creatorName}!</h1>
            <p style="color: #666; font-size: 16px;">Gracias por suscribirte. Ahora tienes acceso a contenido exclusivo.</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
            <h2 style="color: #333; margin-bottom: 15px;">¿Qué puedes hacer ahora?</h2>
            <ul style="color: #666; line-height: 1.6;">
              <li>Acceder a contenido premium exclusivo</li>
              <li>Interactuar con la comunidad</li>
              <li>Recibir actualizaciones directas del creador</li>
            </ul>
          </div>
          
          <div style="text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/${creatorSlug}" 
               style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              Ver Contenido Exclusivo
            </a>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #999; font-size: 14px;">
            <p>Este email fue enviado por CreatorHub</p>
            <p>Si no deseas recibir estos emails, puedes cancelar tu suscripción en cualquier momento.</p>
          </div>
        </div>
      `
    })

    if (error) {
      console.error('Error sending welcome email:', error)
      return false
    }

    console.log('Welcome email sent successfully:', data)
    return true
  } catch (error) {
    console.error('Error in sendWelcomeEmail:', error)
    return false
  }
}

export async function sendPaymentConfirmationEmail(subscriberEmail: string, creatorName: string, amount: number) {
  try {
    const { data, error } = await resend.emails.send({
      from: 'CreatorHub <noreply@creatorhub.com>',
      to: subscriberEmail,
      subject: `Confirmación de pago - ${creatorName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #333; margin-bottom: 10px;">¡Pago Confirmado!</h1>
            <p style="color: #666; font-size: 16px;">Tu suscripción a ${creatorName} ha sido procesada exitosamente.</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
            <h2 style="color: #333; margin-bottom: 15px;">Detalles del pago:</h2>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span style="color: #666;">Creador:</span>
              <span style="font-weight: bold;">${creatorName}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span style="color: #666;">Monto:</span>
              <span style="font-weight: bold;">$${amount.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #666;">Fecha:</span>
              <span style="font-weight: bold;">${new Date().toLocaleDateString()}</span>
            </div>
          </div>
          
          <div style="text-align: center; color: #999; font-size: 14px;">
            <p>Gracias por tu apoyo. ¡Disfruta del contenido exclusivo!</p>
          </div>
        </div>
      `
    })

    if (error) {
      console.error('Error sending payment confirmation email:', error)
      return false
    }

    console.log('Payment confirmation email sent successfully:', data)
    return true
  } catch (error) {
    console.error('Error in sendPaymentConfirmationEmail:', error)
    return false
  }
}

export async function sendCreatorNotificationEmail(creatorEmail: string, subscriberName: string, creatorName: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: 'CreatorHub <noreply@creatorhub.com>',
      to: creatorEmail,
      subject: `Nuevo suscriptor - ${subscriberName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #333; margin-bottom: 10px;">¡Nuevo Suscriptor!</h1>
            <p style="color: #666; font-size: 16px;">${subscriberName} se ha suscrito a tu contenido.</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
            <h2 style="color: #333; margin-bottom: 15px;">Detalles:</h2>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span style="color: #666;">Nuevo suscriptor:</span>
              <span style="font-weight: bold;">${subscriberName}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span style="color: #666;">Creador:</span>
              <span style="font-weight: bold;">${creatorName}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #666;">Fecha:</span>
              <span style="font-weight: bold;">${new Date().toLocaleDateString()}</span>
            </div>
          </div>
          
          <div style="text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" 
               style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              Ver Dashboard
            </a>
          </div>
        </div>
      `
    })

    if (error) {
      console.error('Error sending creator notification email:', error)
      return false
    }

    console.log('Creator notification email sent successfully:', data)
    return true
  } catch (error) {
    console.error('Error in sendCreatorNotificationEmail:', error)
    return false
  }
}

export async function sendWeeklySummaryEmail(creatorEmail: string, creatorName: string, analytics: any) {
  try {
    const { data, error } = await resend.emails.send({
      from: 'CreatorHub <noreply@creatorhub.com>',
      to: creatorEmail,
      subject: `Resumen Semanal - ${creatorName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #333; margin-bottom: 10px;">Resumen Semanal</h1>
            <p style="color: #666; font-size: 16px;">Aquí tienes un resumen de tu actividad esta semana.</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
            <h2 style="color: #333; margin-bottom: 15px;">Métricas de la semana:</h2>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span style="color: #666;">Vistas:</span>
              <span style="font-weight: bold;">${analytics.views}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span style="color: #666;">Suscriptores:</span>
              <span style="font-weight: bold;">${analytics.subscribers_count}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #666;">Ingresos:</span>
              <span style="font-weight: bold;">$${analytics.revenue.toFixed(2)}</span>
            </div>
          </div>
          
          <div style="text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" 
               style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              Ver Dashboard Completo
            </a>
          </div>
        </div>
      `
    })

    if (error) {
      console.error('Error sending weekly summary email:', error)
      return false
    }

    console.log('Weekly summary email sent successfully:', data)
    return true
  } catch (error) {
    console.error('Error in sendWeeklySummaryEmail:', error)
    return false
  }
}