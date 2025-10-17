import { z } from 'zod'

// Creator profile validation
export const createCreatorProfileSchema = z.object({
  display_name: z.string().min(1, 'Display name is required').max(100),
  bio: z.string().max(500).optional(),
  slug: z.string()
    .min(3, 'Slug must be at least 3 characters')
    .max(50, 'Slug must be less than 50 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  subscription_price: z.number().min(100, 'Minimum price is $1.00').max(100000, 'Maximum price is $1000.00'),
})

// Post creation validation
export const createPostSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  content: z.string().optional(),
  type: z.enum(['text', 'video', 'audio', 'pdf', 'image']),
  is_premium: z.boolean().default(false),
})

// Subscription creation validation
export const createSubscriptionSchema = z.object({
  creator_id: z.string().uuid(),
  plan_type: z.enum(['monthly', 'yearly']),
  payment_method_id: z.string().optional(),
})

// File upload validation
export const fileUploadSchema = z.object({
  file: z.any(),
  post_id: z.string().uuid(),
  type: z.enum(['video', 'audio', 'pdf', 'image']),
})

export type CreateCreatorProfileInput = z.infer<typeof createCreatorProfileSchema>
export type CreatePostInput = z.infer<typeof createPostSchema>
export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>
export type FileUploadInput = z.infer<typeof fileUploadSchema>