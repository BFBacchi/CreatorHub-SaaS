# CreatorHub - Backend Documentation

## 📋 Descripción del Proyecto

CreatorHub es una plataforma SaaS moderna para creadores de contenido, coaches y artistas que desean vender membresías y ofrecer contenido exclusivo. El sistema maneja autenticación, suscripciones automáticas, dashboard de métricas y páginas públicas personalizadas.

## 🛠 Stack Tecnológico

- **Frontend**: Next.js 14 (App Router) + OnceUI + Tailwind CSS
- **Backend**: Next.js API Routes + Supabase
- **Base de Datos**: PostgreSQL (Supabase)
- **Autenticación**: Supabase Auth
- **Pagos**: Stripe
- **Emails**: Resend
- **Storage**: Supabase Storage
- **Deploy**: Vercel

## 🗄 Estructura de Base de Datos

### Tablas Principales

#### `users`
- Extiende `auth.users` de Supabase
- Campos: `id`, `email`, `role` (creator/subscriber), `created_at`, `updated_at`

#### `creator_profiles`
- Perfiles de creadores
- Campos: `id`, `user_id`, `display_name`, `bio`, `slug`, `avatar_url`, `banner_url`, `stripe_account_id`, `subscription_price`

#### `posts`
- Contenido creado por los creadores
- Campos: `id`, `creator_id`, `title`, `content`, `content_url`, `type`, `is_premium`
- Tipos: `text`, `video`, `audio`, `pdf`, `image`

#### `subscriptions`
- Suscripciones activas
- Campos: `id`, `subscriber_id`, `creator_id`, `stripe_customer_id`, `stripe_subscription_id`, `status`, `plan_type`

#### `analytics`
- Métricas por período
- Campos: `id`, `creator_id`, `views`, `subscribers_count`, `revenue`, `period_start`, `period_end`

## 🔐 API Routes Implementadas

### Creadores

#### `POST /api/creator/create`
Crear perfil de creador con cuenta de Stripe Connect.

**Body:**
```json
{
  "display_name": "Mi Nombre",
  "bio": "Descripción opcional",
  "slug": "mi-slug-unico",
  "subscription_price": 999
}
```

**Response:**
```json
{
  "creator_profile": {...},
  "onboarding_url": "https://connect.stripe.com/..."
}
```

#### `GET /api/creator/profile?slug=mi-slug`
Obtener perfil público de creador con posts.

#### `PUT /api/creator/profile`
Actualizar perfil de creador (requiere autenticación).

### Posts

#### `POST /api/posts/upload`
Subir contenido (texto, archivos multimedia).

**FormData:**
- `title`: Título del post
- `content`: Contenido de texto (opcional)
- `type`: Tipo de contenido
- `is_premium`: Boolean
- `file`: Archivo (opcional)

#### `GET /api/posts/upload?creator_id=uuid`
Obtener posts de un creador.

### Suscripciones

#### `POST /api/subscriptions/create`
Crear suscripción con Stripe.

**Body:**
```json
{
  "creator_id": "uuid",
  "plan_type": "monthly" | "yearly"
}
```

#### `GET /api/subscriptions?type=subscriber|creator`
Obtener suscripciones del usuario.

### Analytics

#### `GET /api/analytics?period=month|year|all`
Obtener métricas del creador autenticado.

### Webhooks

#### `POST /api/webhooks/stripe`
Webhook de Stripe para actualizar estados de suscripción.

## 🔧 Configuración del Entorno

### Variables de Entorno Requeridas

Copia `.env.local.example` a `.env.local` y configura:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_key

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Resend
RESEND_API_KEY=re_your_resend_api_key

# Next.js
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
```

### Setup de Supabase

1. Crea un proyecto en [Supabase](https://supabase.com)
2. Ejecuta el script SQL en `supabase/schema.sql`
3. Configura las políticas RLS (incluidas en el script)
4. Crea un bucket de Storage llamado `content` para archivos

### Setup de Stripe

1. Crea una cuenta en [Stripe](https://stripe.com)
2. Habilita Stripe Connect para cuentas Express
3. Configura el webhook endpoint: `https://tu-dominio.com/api/webhooks/stripe`
4. Eventos del webhook:
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`

## 🚀 Instalación y Desarrollo

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Build para producción
npm run build
npm start
```

## 🔒 Seguridad y Autenticación

### Middleware de Autenticación
- Protege rutas `/dashboard` y `/api` (excepto webhooks)
- Redirecciona usuarios no autenticados a `/auth`
- Refrescar sesiones automáticamente

### Row Level Security (RLS)
- Políticas configuradas para cada tabla
- Los creadores solo pueden ver/editar su contenido
- Los suscriptores solo ven contenido al que tienen acceso

### Validaciones
- Schemas Zod para validación de entrada
- Manejo de errores centralizado
- Sanitización de datos de usuario

## 📊 Funcionalidades del Backend

### Gestión de Usuarios
- Registro/login con Supabase Auth
- Roles: `creator` y `subscriber`
- Perfiles de creador con slugs únicos

### Sistema de Pagos
- Integración completa con Stripe
- Suscripciones mensuales/anuales
- Comisión de plataforma (5%)
- Webhooks para sincronización

### Gestión de Contenido
- Upload de archivos a Supabase Storage
- Contenido gratuito vs premium
- Control de acceso por suscripción

### Analytics
- Métricas en tiempo real
- Ingresos por período
- Conteo de suscriptores
- Tendencias mensuales

## 🔄 Flujos Principales

### Creación de Creador
1. Usuario se registra
2. Completa perfil de creador
3. Se crea cuenta Stripe Connect
4. Onboarding de Stripe
5. Perfil público disponible

### Proceso de Suscripción
1. Usuario visita perfil de creador
2. Selecciona plan (mensual/anual)
3. Pago con Stripe
4. Webhook actualiza base de datos
5. Acceso a contenido premium

### Subida de Contenido
1. Creador sube archivo/texto
2. Archivo se guarda en Supabase Storage
3. Metadata en base de datos
4. Disponible según configuración premium

## 🧪 Testing

```bash
# Linting
npm run lint

# Type checking
npm run type-check
```

## 📝 Notas de Implementación

### Webhooks de Stripe
- Verificación de firma obligatoria
- Manejo idempotente de eventos
- Logging de errores detallado

### Manejo de Archivos
- Límites de tamaño configurables
- Tipos de archivo validados
- URLs públicas para contenido

### Performance
- Índices de base de datos optimizados
- Consultas eficientes con joins
- Caching de datos estáticos

## 🤝 Colaboración con Otros Agentes

Este backend está diseñado para integrarse perfectamente con:

- **Frontend Engineer**: APIs RESTful documentadas
- **Automation Engineer**: Webhooks y eventos configurados
- **Project Orchestrator**: Estructura modular y escalable

## 📞 Soporte

Para dudas sobre la implementación del backend:
- Revisa la documentación de API
- Verifica configuración de variables de entorno
- Consulta logs de Supabase y Stripe para debugging