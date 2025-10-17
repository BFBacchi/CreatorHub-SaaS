/**
 * Schemas de validación con Zod
 */

import { z } from 'zod';

// Validación para crear perfil de creador
export const createCreatorSchema = z.object({
  displayName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(50),
  bio: z.string().max(500).optional(),
  slug: z
    .string()
    .min(3, 'El slug debe tener al menos 3 caracteres')
    .max(30)
    .regex(/^[a-z0-9-]+$/, 'El slug solo puede contener letras minúsculas, números y guiones'),
  subscriptionPrice: z.number().min(1).max(1000).default(9.99),
  currency: z.string().default('usd'),
});

// Validación para crear post
export const createPostSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres').max(100),
  description: z.string().max(500).optional(),
  type: z.enum(['video', 'pdf', 'image', 'audio', 'text']),
  isPremium: z.boolean().default(true),
  published: z.boolean().default(false),
});

// Validación para crear suscripción
export const createSubscriptionSchema = z.object({
  creatorId: z.string().uuid(),
  planType: z.enum(['monthly', 'yearly']).default('monthly'),
});

// Validación para actualizar perfil
export const updateCreatorProfileSchema = z.object({
  displayName: z.string().min(2).max(50).optional(),
  bio: z.string().max(500).optional(),
  subscriptionPrice: z.number().min(1).max(1000).optional(),
});

// Validación para subir archivo
export const uploadFileSchema = z.object({
  file: z.instanceof(File),
  bucket: z.enum(['avatars', 'banners', 'posts']),
});
