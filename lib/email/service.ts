import { resend, EMAIL_FROM } from './config'
import {
  welcomeEmail,
  paymentConfirmationEmail,
  renewalReminderEmail,
  creatorNewSubscriberEmail,
  weeklySummaryEmail,
} from './templates'
import { createServerAdminClient } from '@/lib/supabase/server'

export class EmailService {
  static async sendWelcomeEmail(
    userEmail: string,
    userName: string,
    creatorName: string,
    planName: string
  ) {
    try {
      const template = welcomeEmail({ userName, creatorName, planName })
      
      const { data, error } = await resend.emails.send({
        from: EMAIL_FROM,
        to: userEmail,
        subject: template.subject,
        html: template.html,
        text: template.text,
      })

      if (error) {
        console.error('Error enviando email de bienvenida:', error)
        throw error
      }

      return data
    } catch (error) {
      console.error('Error en sendWelcomeEmail:', error)
      throw error
    }
  }

  static async sendPaymentConfirmation(
    userEmail: string,
    userName: string,
    creatorName: string,
    planName: string,
    amount: number,
    nextBillingDate: string
  ) {
    try {
      const template = paymentConfirmationEmail({
        userName,
        creatorName,
        planName,
        amount,
        nextBillingDate,
      })
      
      const { data, error } = await resend.emails.send({
        from: EMAIL_FROM,
        to: userEmail,
        subject: template.subject,
        html: template.html,
      })

      if (error) {
        console.error('Error enviando confirmación de pago:', error)
        throw error
      }

      return data
    } catch (error) {
      console.error('Error en sendPaymentConfirmation:', error)
      throw error
    }
  }

  static async sendRenewalReminder(
    userEmail: string,
    userName: string,
    creatorName: string,
    planName: string,
    renewalDate: string
  ) {
    try {
      const template = renewalReminderEmail({
        userName,
        creatorName,
        planName,
        renewalDate,
      })
      
      const { data, error } = await resend.emails.send({
        from: EMAIL_FROM,
        to: userEmail,
        subject: template.subject,
        html: template.html,
      })

      if (error) {
        console.error('Error enviando recordatorio de renovación:', error)
        throw error
      }

      return data
    } catch (error) {
      console.error('Error en sendRenewalReminder:', error)
      throw error
    }
  }

  static async sendNewSubscriberNotification(
    creatorEmail: string,
    creatorName: string,
    subscriberEmail: string,
    planName: string,
    revenue: number
  ) {
    try {
      const template = creatorNewSubscriberEmail({
        creatorName,
        subscriberEmail,
        planName,
        revenue,
      })
      
      const { data, error } = await resend.emails.send({
        from: EMAIL_FROM,
        to: creatorEmail,
        subject: template.subject,
        html: template.html,
      })

      if (error) {
        console.error('Error enviando notificación de nuevo suscriptor:', error)
        throw error
      }

      return data
    } catch (error) {
      console.error('Error en sendNewSubscriberNotification:', error)
      throw error
    }
  }

  static async sendWeeklySummary(creatorId: string) {
    try {
      const supabase = await createServerAdminClient()
      
      // Obtener información del creador
      const { data: creator } = await supabase
        .from('creator_profiles')
        .select(`
          display_name,
          users!inner(email)
        `)
        .eq('id', creatorId)
        .single()

      if (!creator) {
        throw new Error('Creador no encontrado')
      }

      // Obtener estadísticas de la última semana
      const oneWeekAgo = new Date()
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

      const { data: analytics } = await supabase
        .from('analytics')
        .select('*')
        .eq('creator_id', creatorId)
        .gte('date', oneWeekAgo.toISOString().split('T')[0])
        .order('date', { ascending: false })

      const stats = analytics?.reduce(
        (acc, day) => ({
          newSubscribers: acc.newSubscribers + day.new_subscribers,
          canceledSubscriptions: acc.canceledSubscriptions + day.canceled_subscriptions,
          totalRevenue: acc.totalRevenue + Number(day.revenue),
          totalViews: acc.totalViews + day.views,
        }),
        { newSubscribers: 0, canceledSubscriptions: 0, totalRevenue: 0, totalViews: 0 }
      ) || { newSubscribers: 0, canceledSubscriptions: 0, totalRevenue: 0, totalViews: 0 }

      // Obtener posts más populares
      const { data: topPosts } = await supabase
        .from('posts')
        .select('title')
        .eq('creator_id', creatorId)
        .order('created_at', { ascending: false })
        .limit(5)

      const template = weeklySummaryEmail({
        creatorName: creator.display_name,
        stats,
        topPosts: topPosts?.map(post => ({ title: post.title, views: 0 })) || [],
      })
      
      const { data, error } = await resend.emails.send({
        from: EMAIL_FROM,
        to: creator.users.email,
        subject: template.subject,
        html: template.html,
      })

      if (error) {
        console.error('Error enviando resumen semanal:', error)
        throw error
      }

      return data
    } catch (error) {
      console.error('Error en sendWeeklySummary:', error)
      throw error
    }
  }
}