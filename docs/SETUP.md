# Guía de Configuración - CreatorHub Backend

## Requisitos Previos

- Node.js 18+ instalado
- Cuenta de Supabase (gratuita)
- Cuenta de Stripe (modo test)
- Cuenta de Resend (opcional, para emails)

---

## 1. Instalación del Proyecto

```bash
# Clonar el repositorio
git clone <repo-url>
cd creatorhub

# Instalar dependencias
npm install
```

---

## 2. Configurar Supabase

### 2.1 Crear Proyecto
1. Ve a [https://supabase.com](https://supabase.com)
2. Crea un nuevo proyecto
3. Anota tu **URL** y **anon key**

### 2.2 Ejecutar Schema SQL
1. Abre el **SQL Editor** en Supabase
2. Copia el contenido de `supabase/schema.sql`
3. Ejecuta el script
4. Copia el contenido de `supabase/functions.sql`
5. Ejecuta el script

### 2.3 Configurar Storage Buckets
Crea los siguientes buckets en **Storage**:

#### Bucket: `avatars` (público)
```sql
-- Política de lectura
CREATE POLICY "Todos pueden ver avatares"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

-- Política de subida
CREATE POLICY "Usuarios pueden subir su avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
```

#### Bucket: `banners` (público)
```sql
CREATE POLICY "Todos pueden ver banners"
ON storage.objects FOR SELECT
USING (bucket_id = 'banners');

CREATE POLICY "Usuarios pueden subir su banner"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'banners' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
```

#### Bucket: `posts` (privado)
```sql
CREATE POLICY "Creadores pueden subir posts"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'posts' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Suscriptores pueden ver posts"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'posts' AND
  (
    -- El usuario es el creador
    auth.uid()::text = (storage.foldername(name))[1]
    OR
    -- El usuario está suscrito
    EXISTS (
      SELECT 1 FROM public.subscriptions s
      JOIN public.creator_profiles cp ON cp.id = s.creator_id
      WHERE s.subscriber_id = auth.uid()
      AND s.status = 'active'
      AND cp.user_id::text = (storage.foldername(name))[1]
    )
  )
);
```

### 2.4 Configurar Auth
En **Authentication > Providers**:
- ✅ Habilita **Email**
- Configura la **Site URL**: `http://localhost:3000`
- Agrega **Redirect URLs**:
  - `http://localhost:3000/api/auth/callback`
  - `https://your-domain.vercel.app/api/auth/callback` (producción)

---

## 3. Configurar Stripe

### 3.1 Obtener API Keys
1. Ve a [https://dashboard.stripe.com/test/apikeys](https://dashboard.stripe.com/test/apikeys)
2. Copia tu **Secret key** (sk_test_...)
3. Copia tu **Publishable key** (pk_test_...)

### 3.2 Configurar Webhooks (Local)
```bash
# Instalar Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Escuchar webhooks localmente
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copia el **webhook signing secret** que aparece (whsec_...).

### 3.3 Configurar Webhooks (Producción)
1. Ve a [Webhooks](https://dashboard.stripe.com/test/webhooks)
2. Crea un nuevo endpoint: `https://your-domain.vercel.app/api/webhooks/stripe`
3. Selecciona estos eventos:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Copia el **webhook secret**

---

## 4. Configurar Resend (Emails)

### 4.1 Crear cuenta
1. Ve a [https://resend.com](https://resend.com)
2. Verifica tu dominio (o usa el dominio de prueba)
3. Copia tu **API Key**

---

## 5. Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Resend
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=noreply@yourdomain.com

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 6. Ejecutar el Proyecto

```bash
# Modo desarrollo
npm run dev

# Abrir http://localhost:3000
```

---

## 7. Testing

### Test Manual de APIs

#### 7.1 Crear un usuario de prueba
```bash
# Ir a Supabase > Authentication > Users > Add User
# Email: creator@test.com
# Password: test123456
```

#### 7.2 Probar crear perfil de creador
```bash
curl -X POST http://localhost:3000/api/creator/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "displayName": "Test Creator",
    "slug": "test-creator",
    "bio": "Testing creator profile",
    "subscriptionPrice": 9.99
  }'
```

#### 7.3 Probar webhook de Stripe
```bash
# En otra terminal, ejecutar:
stripe trigger checkout.session.completed
```

---

## 8. Deploy a Vercel

### 8.1 Conectar Repositorio
```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel
```

### 8.2 Configurar Variables de Entorno en Vercel
1. Ve a tu proyecto en Vercel
2. **Settings > Environment Variables**
3. Agrega todas las variables de `.env.local`
4. Marca las variables que empiezan con `NEXT_PUBLIC_` como disponibles en **Preview** y **Production**

### 8.3 Actualizar URLs
- Actualiza `NEXT_PUBLIC_APP_URL` con tu dominio de Vercel
- Actualiza las **Redirect URLs** en Supabase
- Actualiza el **webhook endpoint** en Stripe

---

## 9. Troubleshooting

### Error: "Supabase client not initialized"
- Verifica que las variables `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` estén configuradas

### Error: "Stripe webhook signature verification failed"
- Asegúrate de usar el webhook secret correcto
- En local, usa el secret que genera `stripe listen`
- En producción, usa el secret del dashboard de Stripe

### Error: "RLS policy violation"
- Verifica que las políticas RLS estén creadas correctamente
- Asegúrate de estar autenticado al hacer requests

### Error al subir archivos
- Verifica que los buckets de Storage existan
- Verifica que las políticas de Storage estén configuradas
- Asegúrate de enviar el `Content-Type: multipart/form-data`

---

## 10. Próximos Pasos

1. ✅ Backend configurado
2. ⏭️ Implementar Frontend (Agente 1)
3. ⏭️ Configurar automatizaciones de email (Agente 3)
4. ⏭️ Testing completo
5. ⏭️ Deploy a producción

---

## Recursos Útiles

- [Documentación de Supabase](https://supabase.com/docs)
- [Documentación de Stripe](https://stripe.com/docs)
- [Documentación de Next.js](https://nextjs.org/docs)
- [API Reference](./API.md)
