# CreatorHub - Backend Services

SaaS moderno para creadores de contenido, coaches y artistas que desean vender membresías y ofrecer contenido exclusivo.

## 🚀 Stack Tecnológico

- **Frontend**: Next.js 14 (App Router)
- **Backend**: Next.js API Routes
- **Base de Datos**: Supabase (PostgreSQL)
- **Autenticación**: Supabase Auth
- **Pagos**: Stripe
- **Emails**: Resend
- **UI**: Tailwind CSS + OnceUI
- **Deploy**: Vercel

## 📋 Características Implementadas

### 🔐 Autenticación y Autorización
- Registro e inicio de sesión de usuarios
- Roles: `creator` y `subscriber`
- Middleware de protección de rutas
- JWT tokens con Supabase Auth

### 👤 Gestión de Perfiles
- Creación de perfiles de creador
- Slugs únicos para páginas públicas
- Avatares y banners personalizables
- Bios y información del creador

### 📝 Gestión de Contenido
- Subida de posts (videos, PDFs, imágenes, texto)
- Contenido premium y gratuito
- Organización por creador
- URLs de contenido externas

### 💳 Sistema de Suscripciones
- Integración completa con Stripe
- Suscripciones mensuales y anuales
- Webhooks para eventos de pago
- Gestión de estados de suscripción

### 📊 Analytics y Métricas
- Contador de vistas
- Número de suscriptores
- Ingresos totales
- Datos en tiempo real

### 📧 Sistema de Emails
- Emails de bienvenida automáticos
- Confirmaciones de pago
- Notificaciones a creadores
- Resúmenes semanales

## 🗄️ Esquema de Base de Datos

### Tablas Principales

#### `users`
- `id` (UUID, PK)
- `email` (VARCHAR, UNIQUE)
- `role` (ENUM: 'creator', 'subscriber')
- `created_at`, `updated_at`

#### `creator_profiles`
- `id` (UUID, PK)
- `user_id` (UUID, FK → users)
- `display_name` (VARCHAR)
- `bio` (TEXT)
- `slug` (VARCHAR, UNIQUE)
- `avatar_url`, `banner_url` (TEXT)
- `created_at`, `updated_at`

#### `posts`
- `id` (UUID, PK)
- `creator_id` (UUID, FK → creator_profiles)
- `title` (VARCHAR)
- `content_url` (TEXT)
- `type` (ENUM: 'video', 'pdf', 'image', 'text')
- `description` (TEXT)
- `is_premium` (BOOLEAN)
- `created_at`, `updated_at`

#### `subscriptions`
- `id` (UUID, PK)
- `subscriber_id` (UUID, FK → users)
- `creator_id` (UUID, FK → creator_profiles)
- `stripe_customer_id` (VARCHAR)
- `stripe_subscription_id` (VARCHAR)
- `status` (ENUM: 'active', 'canceled', 'past_due', 'unpaid')
- `plan_type` (ENUM: 'monthly', 'yearly')
- `created_at`, `updated_at`

#### `analytics`
- `id` (UUID, PK)
- `creator_id` (UUID, FK → creator_profiles)
- `views` (INTEGER)
- `subscribers_count` (INTEGER)
- `revenue` (DECIMAL)
- `updated_at`

## 🔌 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Inicio de sesión
- `POST /api/auth/logout` - Cerrar sesión

### Creadores
- `POST /api/creator/create` - Crear perfil de creador
- `GET /api/creator/[id]` - Obtener perfil de creador
- `PUT /api/creator/[id]` - Actualizar perfil de creador

### Contenido
- `POST /api/posts/upload` - Subir nuevo post
- `GET /api/posts` - Listar posts (con filtros)
- `GET /api/posts/[id]` - Obtener post específico
- `PUT /api/posts/[id]` - Actualizar post
- `DELETE /api/posts/[id]` - Eliminar post

### Suscripciones
- `POST /api/subscriptions/create` - Crear suscripción
- `GET /api/subscriptions` - Listar suscripciones del usuario
- `POST /api/subscriptions/cancel` - Cancelar suscripción

### Analytics
- `GET /api/analytics` - Obtener métricas del creador
- `PUT /api/analytics` - Actualizar métricas

### Webhooks
- `POST /api/webhooks/stripe` - Webhook de Stripe

## ⚙️ Configuración

### Variables de Entorno

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_role_key

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Email
RESEND_API_KEY=re_your_resend_api_key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
JWT_SECRET=your_jwt_secret_key
```

### Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd creatorhub-backend
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp .env.local.example .env.local
   # Editar .env.local con tus credenciales
   ```

4. **Configurar Supabase**
   - Crear proyecto en Supabase
   - Ejecutar migraciones SQL en el editor de Supabase
   - Configurar RLS (Row Level Security)

5. **Configurar Stripe**
   - Crear cuenta en Stripe
   - Obtener claves de API
   - Configurar webhooks

6. **Configurar Resend**
   - Crear cuenta en Resend
   - Obtener API key

7. **Ejecutar en desarrollo**
   ```bash
   npm run dev
   ```

## 🚀 Deploy

### Vercel

1. **Conectar repositorio a Vercel**
2. **Configurar variables de entorno en Vercel**
3. **Deploy automático**

### Configuración de Webhooks

1. **Stripe Webhook URL**: `https://tu-dominio.com/api/webhooks/stripe`
2. **Eventos a escuchar**:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`

## 🔒 Seguridad

- **Row Level Security (RLS)** habilitado en todas las tablas
- **Políticas de acceso** basadas en roles de usuario
- **Validación de datos** con Zod
- **Middleware de autenticación** en rutas protegidas
- **Tokens JWT** para autenticación
- **Webhooks verificados** con firmas de Stripe

## 📈 Monitoreo

- **Logs estructurados** en todas las operaciones
- **Manejo de errores** centralizado
- **Métricas de performance** con Supabase
- **Webhooks de Stripe** para eventos de pago

## 🤝 Contribución

1. Fork el proyecto
2. Crear rama para feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 📞 Soporte

Para soporte, contacta a [soporte@creatorhub.com](mailto:soporte@creatorhub.com)

---

**CreatorHub** - Construyendo el futuro del contenido digital 🚀