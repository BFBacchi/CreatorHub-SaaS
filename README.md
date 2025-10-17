# CreatorHub - SaaS para Creadores de Contenido

Plataforma web moderna para creadores de contenido, coaches y artistas que desean vender membresías y ofrecer contenido exclusivo.

## 🚀 Stack Tecnológico

- **Frontend:** Next.js 14 (App Router) + OnceUI + Tailwind CSS
- **Backend:** Next.js API Routes
- **Base de datos:** Supabase (PostgreSQL)
- **Autenticación:** Supabase Auth
- **Pagos:** Stripe (Checkout + Subscriptions)
- **Emails:** Resend / Mailgun
- **Storage:** Supabase Storage
- **Deploy:** Vercel

## ✨ Características

### Para Creadores
- 📝 Perfil público personalizado con slug único
- 📹 Subida de contenido multimedia (videos, PDFs, imágenes, audio)
- 💰 Gestión de suscripciones mensuales/anuales
- 📊 Dashboard con métricas en tiempo real
- 💳 Cobros automáticos con Stripe
- 📧 Emails automáticos a suscriptores

### Para Suscriptores
- 🔍 Exploración de creadores
- 💳 Suscripción fácil con Stripe Checkout
- 🔒 Acceso a contenido exclusivo
- 📱 Interfaz responsive y moderna
- 🌓 Modo claro/oscuro

## 📁 Estructura del Proyecto

```
creatorhub/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── creator/              # Endpoints de creadores
│   │   │   ├── create/           # POST/GET perfil de creador
│   │   │   └── [slug]/           # GET perfil público
│   │   ├── posts/                # Endpoints de contenido
│   │   │   └── upload/           # POST/GET posts
│   │   ├── subscriptions/        # Endpoints de suscripciones
│   │   │   └── create/           # POST/GET suscripciones
│   │   ├── analytics/            # GET métricas del creador
│   │   ├── auth/                 # Callbacks de autenticación
│   │   └── webhooks/             # Webhooks de Stripe
│   ├── (auth)/                   # Rutas de autenticación
│   ├── (dashboard)/              # Dashboard del creador
│   ├── [slug]/                   # Páginas públicas de creadores
│   └── page.tsx                  # Landing page
├── lib/                          # Utilidades
│   ├── supabase.ts               # Cliente de Supabase
│   ├── stripe.ts                 # Cliente de Stripe
│   ├── validations.ts            # Schemas de Zod
│   ├── errors.ts                 # Manejo de errores
│   └── auth-helpers.ts           # Helpers de autenticación
├── supabase/                     # Configuración de Supabase
│   ├── schema.sql                # Schema de la base de datos
│   ├── functions.sql             # Funciones SQL personalizadas
│   └── README.md                 # Guía de setup de Supabase
├── docs/                         # Documentación
│   ├── API.md                    # Documentación de API
│   └── SETUP.md                  # Guía de configuración
├── middleware.ts                 # Middleware de autenticación
├── next.config.js                # Configuración de Next.js
├── tsconfig.json                 # Configuración de TypeScript
└── package.json                  # Dependencias
```

## 🗄️ Modelo de Datos

### Tablas Principales

#### `users`
Extiende `auth.users` de Supabase con roles adicionales.
- `id` (UUID) - Primary key
- `email` (TEXT) - Email del usuario
- `role` (TEXT) - `creator` | `subscriber` | `admin`

#### `creator_profiles`
Perfiles públicos de los creadores.
- `id` (UUID) - Primary key
- `user_id` (UUID) - Foreign key a users
- `display_name` (TEXT) - Nombre público
- `bio` (TEXT) - Biografía
- `slug` (TEXT) - URL única (ej: `/juan-perez`)
- `avatar_url` (TEXT) - URL del avatar
- `banner_url` (TEXT) - URL del banner
- `subscription_price` (DECIMAL) - Precio mensual
- `currency` (TEXT) - Moneda (usd, eur, etc.)

#### `posts`
Contenido subido por creadores.
- `id` (UUID) - Primary key
- `creator_id` (UUID) - Foreign key a creator_profiles
- `title` (TEXT) - Título del post
- `description` (TEXT) - Descripción
- `content_url` (TEXT) - URL del archivo en Storage
- `type` (TEXT) - `video` | `pdf` | `image` | `audio` | `text`
- `is_premium` (BOOLEAN) - Requiere suscripción
- `published` (BOOLEAN) - Visible públicamente

#### `subscriptions`
Suscripciones activas entre usuarios y creadores.
- `id` (UUID) - Primary key
- `subscriber_id` (UUID) - Foreign key a users
- `creator_id` (UUID) - Foreign key a creator_profiles
- `stripe_customer_id` (TEXT) - ID de customer en Stripe
- `stripe_subscription_id` (TEXT) - ID de subscription en Stripe
- `status` (TEXT) - `active` | `canceled` | `past_due` | `incomplete`
- `plan_type` (TEXT) - `monthly` | `yearly`

#### `analytics`
Métricas agregadas por creador.
- `id` (UUID) - Primary key
- `creator_id` (UUID) - Foreign key a creator_profiles
- `views` (INTEGER) - Vistas del perfil
- `subscribers_count` (INTEGER) - Suscriptores activos
- `revenue` (DECIMAL) - Ingresos totales
- `posts_count` (INTEGER) - Posts publicados

## 🔧 Configuración Rápida

### 1. Clonar el repositorio
```bash
git clone <repo-url>
cd creatorhub
npm install
```

### 2. Configurar Supabase
Ver [docs/SETUP.md](docs/SETUP.md) para instrucciones detalladas.

### 3. Configurar Stripe
```bash
# Instalar Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Escuchar webhooks
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

### 4. Variables de Entorno
Copia `.env.example` a `.env.local` y completa las variables:

```bash
cp .env.example .env.local
```

### 5. Ejecutar en desarrollo
```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## 📚 Documentación

- **[Guía de Setup](docs/SETUP.md)** - Configuración completa paso a paso
- **[API Reference](docs/API.md)** - Documentación de todos los endpoints
- **[Supabase Setup](supabase/README.md)** - Configuración de base de datos

## 🔐 Seguridad

- ✅ Row Level Security (RLS) habilitado en todas las tablas
- ✅ Autenticación JWT con Supabase
- ✅ Validación de webhooks de Stripe
- ✅ Validación de datos con Zod
- ✅ Middleware de protección de rutas
- ✅ Políticas de Storage para archivos privados

## 🚀 Deploy a Producción

### Vercel (Recomendado)
```bash
vercel
```

### Configuración adicional
1. Agrega las variables de entorno en Vercel
2. Actualiza las Redirect URLs en Supabase
3. Configura el webhook de Stripe con tu dominio
4. Verifica las políticas de CORS

## 📝 Scripts Disponibles

```bash
npm run dev       # Modo desarrollo
npm run build     # Build de producción
npm run start     # Servidor de producción
npm run lint      # Linter
```

## 🤝 Contribuir

Este proyecto fue generado como parte del sistema multi-agente de CreatorHub:

- **Agente 1:** Frontend Engineer (UI & UX)
- **Agente 2:** Backend Engineer (Database & API) ✅
- **Agente 3:** Automation Engineer (Integraciones & Emails)
- **Agente 4:** Project Orchestrator

## 📄 Licencia

MIT

## 🆘 Soporte

Para problemas y preguntas:
- Ver [docs/SETUP.md](docs/SETUP.md) para troubleshooting
- Revisar los logs de Supabase
- Revisar los logs de Stripe webhooks

---

**Hecho con ❤️ para creadores de contenido**
