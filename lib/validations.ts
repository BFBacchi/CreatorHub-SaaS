import { z } from 'zod'

export const createCreatorProfileSchema = z.object({
  display_name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  bio: z.string().optional(),
  slug: z.string().min(2, 'El slug debe tener al menos 2 caracteres').regex(
    /^[a-z0-9-]+$/,
    'El slug solo puede contener letras minúsculas, números y guiones'
  ),
  avatar_url: z.string().url().optional(),
  banner_url: z.string().url().optional(),
})

export const createPostSchema = z.object({
  title: z.string().min(1, 'El título es requerido'),
  content_url: z.string().url('Debe ser una URL válida'),
  type: z.enum(['video', 'pdf', 'image', 'text']),
  description: z.string().optional(),
  is_premium: z.boolean().default(false),
})

export const createSubscriptionSchema = z.object({
  creator_id: z.string().uuid('ID de creador inválido'),
  plan_type: z.enum(['monthly', 'yearly']),
  success_url: z.string().url().optional(),
  cancel_url: z.string().url().optional(),
})

export const updateAnalyticsSchema = z.object({
  views: z.number().min(0).optional(),
  subscribers_count: z.number().min(0).optional(),
  revenue: z.number().min(0).optional(),
})

export type CreateCreatorProfileInput = z.infer<typeof createCreatorProfileSchema>
export type CreatePostInput = z.infer<typeof createPostSchema>
export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>
export type UpdateAnalyticsInput = z.infer<typeof updateAnalyticsSchema>