import { Resend } from 'resend'

if (!process.env.RESEND_API_KEY) {
  throw new Error('RESEND_API_KEY no está configurada')
}

export const resend = new Resend(process.env.RESEND_API_KEY)

export const EMAIL_FROM = 'CreatorHub <noreply@creatorhub.com>'

export interface EmailTemplate {
  subject: string
  html: string
  text?: string
}