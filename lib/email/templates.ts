import { EmailTemplate } from './config'

interface BaseEmailData {
  userName: string
}

interface WelcomeEmailData extends BaseEmailData {
  creatorName: string
  planName: string
}

interface PaymentConfirmationData extends BaseEmailData {
  creatorName: string
  planName: string
  amount: number
  nextBillingDate: string
}

interface RenewalReminderData extends BaseEmailData {
  creatorName: string
  planName: string
  renewalDate: string
}

interface CreatorNewSubscriberData {
  creatorName: string
  subscriberEmail: string
  planName: string
  revenue: number
}

interface WeeklySummaryData {
  creatorName: string
  stats: {
    newSubscribers: number
    canceledSubscriptions: number
    totalRevenue: number
    totalViews: number
  }
  topPosts: Array<{
    title: string
    views: number
  }>
}

// Plantilla base con estilos OnceUI-like
const baseStyles = `
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      background-color: #f5f5f5;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px 30px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 600;
    }
    .content {
      padding: 40px 30px;
    }
    .button {
      display: inline-block;
      padding: 12px 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 500;
      margin: 20px 0;
    }
    .footer {
      background-color: #f8f9fa;
      padding: 30px;
      text-align: center;
      font-size: 14px;
      color: #666;
    }
    .stat-card {
      background-color: #f8f9fa;
      border-radius: 12px;
      padding: 20px;
      margin: 15px 0;
      border: 1px solid #e9ecef;
    }
    .stat-value {
      font-size: 24px;
      font-weight: 600;
      color: #667eea;
    }
    .stat-label {
      font-size: 14px;
      color: #666;
      margin-top: 5px;
    }
  </style>
`

export function welcomeEmail(data: WelcomeEmailData): EmailTemplate {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      ${baseStyles}
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>¡Bienvenido a CreatorHub!</h1>
        </div>
        <div class="content">
          <h2>Hola ${data.userName} 👋</h2>
          <p>
            ¡Felicidades! Te has suscrito exitosamente al plan <strong>${data.planName}</strong> 
            de <strong>${data.creatorName}</strong>.
          </p>
          <p>
            Ahora tienes acceso a todo el contenido exclusivo. Explora posts, videos, 
            recursos descargables y mucho más.
          </p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="button">
            Ir a mi Dashboard
          </a>
          <p>
            Si tienes alguna pregunta, no dudes en contactarnos.
          </p>
        </div>
        <div class="footer">
          <p>© 2024 CreatorHub. Todos los derechos reservados.</p>
          <p>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/unsubscribe">Cancelar suscripción</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `

  return {
    subject: `¡Bienvenido al espacio de ${data.creatorName}!`,
    html,
    text: `Hola ${data.userName}, ¡Bienvenido a CreatorHub! Te has suscrito exitosamente al plan ${data.planName} de ${data.creatorName}.`,
  }
}

export function paymentConfirmationEmail(data: PaymentConfirmationData): EmailTemplate {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      ${baseStyles}
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Confirmación de Pago</h1>
        </div>
        <div class="content">
          <h2>Hola ${data.userName}</h2>
          <p>
            Tu pago ha sido procesado exitosamente.
          </p>
          <div class="stat-card">
            <div class="stat-value">$${data.amount.toFixed(2)}</div>
            <div class="stat-label">Monto pagado</div>
          </div>
          <p>
            <strong>Plan:</strong> ${data.planName}<br>
            <strong>Creador:</strong> ${data.creatorName}<br>
            <strong>Próxima facturación:</strong> ${data.nextBillingDate}
          </p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/subscriptions" class="button">
            Ver mis suscripciones
          </a>
        </div>
        <div class="footer">
          <p>© 2024 CreatorHub. Todos los derechos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `

  return {
    subject: 'Confirmación de pago - CreatorHub',
    html,
  }
}

export function renewalReminderEmail(data: RenewalReminderData): EmailTemplate {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      ${baseStyles}
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Recordatorio de Renovación</h1>
        </div>
        <div class="content">
          <h2>Hola ${data.userName}</h2>
          <p>
            Te recordamos que tu suscripción al plan <strong>${data.planName}</strong> 
            de <strong>${data.creatorName}</strong> se renovará automáticamente el 
            <strong>${data.renewalDate}</strong>.
          </p>
          <p>
            Si deseas cancelar o modificar tu suscripción, puedes hacerlo desde tu dashboard.
          </p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/subscriptions" class="button">
            Gestionar suscripción
          </a>
        </div>
        <div class="footer">
          <p>© 2024 CreatorHub. Todos los derechos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `

  return {
    subject: 'Tu suscripción se renovará pronto',
    html,
  }
}

export function creatorNewSubscriberEmail(data: CreatorNewSubscriberData): EmailTemplate {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      ${baseStyles}
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>¡Nuevo Suscriptor! 🎉</h1>
        </div>
        <div class="content">
          <h2>Hola ${data.creatorName}</h2>
          <p>
            ¡Excelentes noticias! Tienes un nuevo suscriptor.
          </p>
          <div class="stat-card">
            <p><strong>Email:</strong> ${data.subscriberEmail}</p>
            <p><strong>Plan:</strong> ${data.planName}</p>
            <p><strong>Ganancia:</strong> $${data.revenue.toFixed(2)}</p>
          </div>
          <p>
            Sigue creando contenido increíble para tu comunidad.
          </p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="button">
            Ver dashboard
          </a>
        </div>
        <div class="footer">
          <p>© 2024 CreatorHub. Todos los derechos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `

  return {
    subject: '¡Nuevo suscriptor en tu espacio!',
    html,
  }
}

export function weeklySummaryEmail(data: WeeklySummaryData): EmailTemplate {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      ${baseStyles}
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Resumen Semanal 📊</h1>
        </div>
        <div class="content">
          <h2>Hola ${data.creatorName}</h2>
          <p>
            Aquí está tu resumen de actividad de la última semana:
          </p>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
            <div class="stat-card">
              <div class="stat-value">+${data.stats.newSubscribers}</div>
              <div class="stat-label">Nuevos suscriptores</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">-${data.stats.canceledSubscriptions}</div>
              <div class="stat-label">Cancelaciones</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">$${data.stats.totalRevenue.toFixed(2)}</div>
              <div class="stat-label">Ingresos totales</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${data.stats.totalViews}</div>
              <div class="stat-label">Vistas totales</div>
            </div>
          </div>
          
          ${data.topPosts.length > 0 ? `
            <h3 style="margin-top: 30px;">Posts más populares:</h3>
            <ul>
              ${data.topPosts.map(post => `
                <li>${post.title} - ${post.views} vistas</li>
              `).join('')}
            </ul>
          ` : ''}
          
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/analytics" class="button">
            Ver analytics completos
          </a>
        </div>
        <div class="footer">
          <p>© 2024 CreatorHub. Todos los derechos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `

  return {
    subject: 'Tu resumen semanal de CreatorHub',
    html,
  }
}