# CreatorHub - Backend Services & Integrations

Plataforma SaaS para creadores de contenido con membresías, pagos automáticos y analytics.

## 🚀 Stack Tecnológico

- **Framework**: Next.js 14 (App Router)
- **Base de datos**: Supabase (PostgreSQL)
- **Pagos**: Stripe
- **Emails**: Resend
- **Deploy**: Vercel
- **UI**: OnceUI + Tailwind CSS

## 📋 Configuración Inicial

### 1. Variables de Entorno

Crea un archivo `.env.local` con las siguientes variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=tu_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
SUPABASE_SERVICE_KEY=tu_supabase_service_key

# Stripe
STRIPE_SECRET_KEY=tu_stripe_secret_key
STRIPE_WEBHOOK_SECRET=tu_stripe_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=tu_stripe_publishable_key
STRIPE_BASIC_PRICE_ID=price_xxxxx
STRIPE_PREMIUM_PRICE_ID=price_xxxxx

# Email (Resend)
RESEND_API_KEY=tu_resend_api_key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Cron Jobs
CRON_SECRET=tu_cron_secret
```

### 2. Configuración de Supabase

1. Crea un nuevo proyecto en [Supabase](https://supabase.com)
2. Ejecuta el script SQL en `supabase/migrations/001_initial_schema.sql`
3. Configura los buckets de Storage:
   - `images` - Para imágenes de perfil y banners
   - `content` - Para videos, PDFs y otros archivos

### 3. Configuración de Stripe

1. Crea una cuenta en [Stripe](https://stripe.com)
2. Configura los productos y precios:
   - Plan Básico: $9.99/mes
   - Plan Premium: $19.99/mes
3. Configura el webhook endpoint: `https://tu-dominio.com/api/webhooks/stripe`
4. Eventos del webhook a escuchar:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`

### 4. Instalación

```bash
npm install
npm run dev
```

## 📚 Documentación de APIs

### Autenticación

Todas las rutas protegidas requieren autenticación mediante Supabase Auth.

### API Routes

#### Creadores

**POST** `/api/creator/create`
- Crear perfil de creador
- Body: `{ display_name, bio?, slug }`

**GET** `/api/creator/[id]`
- Obtener perfil de creador con estadísticas

**PATCH** `/api/creator/[id]`
- Actualizar perfil de creador
- Body: `{ display_name?, bio?, avatar_url?, banner_url? }`

**GET** `/api/creator/[id]/subscribers`
- Obtener lista de suscriptores (solo creador)
- Query: `?page=1&limit=20&status=active`

#### Posts/Contenido

**POST** `/api/posts/upload`
- Subir nuevo contenido
- FormData: `file + metadata`
- Metadata: `{ title, description?, content_type, is_public, min_tier_required }`

**GET** `/api/posts/[id]`
- Obtener post (verifica permisos)

**PATCH** `/api/posts/[id]`
- Actualizar post
- Body: `{ title?, description?, is_public?, min_tier_required? }`

**DELETE** `/api/posts/[id]`
- Eliminar post

#### Suscripciones

**POST** `/api/subscriptions/create`
- Crear checkout de Stripe
- Body: `{ creatorId, planType }`
- Response: `{ checkoutUrl, sessionId }`

**POST** `/api/subscriptions/cancel`
- Cancelar suscripción
- Body: `{ subscriptionId }`

**POST** `/api/subscriptions/portal`
- Crear portal de cliente de Stripe
- Response: `{ portalUrl }`

#### Analytics

**POST** `/api/analytics/track`
- Registrar evento (vista de página/post)
- Body: `{ eventType, creatorId, postId? }`

**GET** `/api/analytics/dashboard`
- Obtener métricas del dashboard
- Query: `?period=7d|30d|90d`

**GET** `/api/analytics/export`
- Exportar datos
- Query: `?format=csv|json&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD`

#### Webhooks

**POST** `/api/webhooks/stripe`
- Webhook de Stripe (eventos de pago)

**GET** `/api/cron/weekly-summary`
- Cron job para enviar resúmenes semanales
- Header: `Authorization: Bearer ${CRON_SECRET}`

## 🔒 Seguridad

### Middleware de Autenticación

El middleware en `middleware.ts` protege:
- `/dashboard/*` - Requiere autenticación
- `/dashboard/posts`, `/dashboard/analytics`, `/dashboard/subscribers` - Requiere rol de creador
- `/api/*` - Rutas de API protegidas

### Row Level Security (RLS)

Todas las tablas tienen RLS habilitado con políticas específicas:
- Los usuarios solo pueden ver/editar su propia información
- Los creadores pueden gestionar su contenido
- Los suscriptores acceden según su nivel de membresía

## 📧 Sistema de Emails

### Plantillas Disponibles

1. **Bienvenida** - Nuevo suscriptor
2. **Confirmación de Pago** - Pago procesado
3. **Recordatorio de Renovación** - 3 días antes
4. **Nuevo Suscriptor** - Notificación al creador
5. **Resumen Semanal** - Estadísticas para creadores

### Configuración de Cron Jobs

Para Vercel Cron, añade a `vercel.json`:

```json
{
  "crons": [{
    "path": "/api/cron/weekly-summary",
    "schedule": "0 9 * * 1"
  }]
}
```

## 🚀 Deploy en Vercel

1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno
3. Añade el dominio personalizado
4. Configura los webhooks de Stripe con la URL de producción

## 📊 Métricas y Analytics

El sistema trackea automáticamente:
- Vistas de páginas y posts
- Visitantes únicos
- Nuevos suscriptores
- Cancelaciones
- Ingresos (80% para el creador, 20% plataforma)

## 🛠️ Desarrollo Local

### Stripe CLI para webhooks locales

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

### Generar tipos de TypeScript desde Supabase

```bash
npx supabase gen types typescript --project-id tu_project_id > types/database.ts
```

## 📝 Próximos Pasos

1. Implementar sistema de comentarios
2. Añadir live streaming
3. Sistema de mensajería directa
4. Programa de afiliados
5. App móvil con React Native

---

Desarrollado con ❤️ por el equipo de CreatorHub