# Documentación de API - CreatorHub Backend

## Tabla de Contenidos
1. [Autenticación](#autenticación)
2. [Endpoints de Creadores](#endpoints-de-creadores)
3. [Endpoints de Posts](#endpoints-de-posts)
4. [Endpoints de Suscripciones](#endpoints-de-suscripciones)
5. [Endpoints de Analytics](#endpoints-de-analytics)
6. [Webhooks](#webhooks)

---

## Autenticación

CreatorHub usa **Supabase Auth** para la autenticación. Todos los endpoints protegidos requieren un token JWT válido.

### Headers requeridos
```
Authorization: Bearer {supabase_jwt_token}
```

### Callback de Auth
**Endpoint:** `GET /api/auth/callback`

Procesa el callback de autenticación de Supabase después del login.

**Query Parameters:**
- `code` - Código de autorización de Supabase
- `redirect` - URL de redirección después del login (opcional)

---

## Endpoints de Creadores

### 1. Crear Perfil de Creador
**Endpoint:** `POST /api/creator/create`

Crea un nuevo perfil de creador para el usuario autenticado.

**Body:**
```json
{
  "displayName": "Juan Pérez",
  "bio": "Creador de contenido educativo",
  "slug": "juan-perez",
  "subscriptionPrice": 9.99,
  "currency": "usd"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "display_name": "Juan Pérez",
    "bio": "Creador de contenido educativo",
    "slug": "juan-perez",
    "subscription_price": 9.99,
    "currency": "usd",
    "created_at": "2024-01-01T00:00:00Z"
  },
  "message": "Perfil de creador creado exitosamente"
}
```

**Errores:**
- `401` - No autenticado
- `409` - Ya tienes un perfil de creador / Slug ya existe
- `400` - Error de validación

---

### 2. Obtener Perfil de Creador Autenticado
**Endpoint:** `GET /api/creator/create`

Obtiene el perfil del creador autenticado.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "display_name": "Juan Pérez",
    "slug": "juan-perez",
    ...
  }
}
```

---

### 3. Obtener Perfil Público por Slug
**Endpoint:** `GET /api/creator/[slug]`

Obtiene el perfil público de un creador, sus posts y estadísticas.

**Parámetros:**
- `slug` - Slug único del creador

**Response (200):**
```json
{
  "success": true,
  "data": {
    "creator": {
      "id": "uuid",
      "display_name": "Juan Pérez",
      "bio": "...",
      "slug": "juan-perez",
      "avatar_url": "https://...",
      "subscription_price": 9.99
    },
    "posts": [
      {
        "id": "uuid",
        "title": "Mi primer video",
        "type": "video",
        "published": true,
        "created_at": "2024-01-01T00:00:00Z"
      }
    ],
    "stats": {
      "subscribers_count": 150,
      "posts_count": 25
    }
  }
}
```

---

## Endpoints de Posts

### 1. Subir Contenido
**Endpoint:** `POST /api/posts/upload`

Sube un archivo a Supabase Storage y crea un post asociado.

**Content-Type:** `multipart/form-data`

**Form Data:**
- `file` - Archivo a subir (video, PDF, imagen, audio)
- `title` - Título del post
- `description` - Descripción (opcional)
- `type` - Tipo: `video`, `pdf`, `image`, `audio`, `text`
- `isPremium` - `true` o `false` (por defecto: `true`)
- `published` - `true` o `false` (por defecto: `false`)

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "creator_id": "uuid",
    "title": "Mi primer video",
    "content_url": "https://...",
    "type": "video",
    "is_premium": true,
    "published": false,
    "created_at": "2024-01-01T00:00:00Z"
  },
  "message": "Contenido subido exitosamente"
}
```

**Errores:**
- `401` - Solo los creadores pueden subir contenido
- `400` - Archivo faltante o validación fallida

---

### 2. Obtener Posts del Creador
**Endpoint:** `GET /api/posts/upload`

Obtiene todos los posts del creador autenticado.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Mi primer video",
      "type": "video",
      "published": true,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

## Endpoints de Suscripciones

### 1. Crear Suscripción (Checkout)
**Endpoint:** `POST /api/subscriptions/create`

Crea una sesión de checkout de Stripe para suscribirse a un creador.

**Body:**
```json
{
  "creatorId": "uuid-del-creador",
  "planType": "monthly"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "sessionId": "cs_test_...",
    "url": "https://checkout.stripe.com/..."
  },
  "message": "Sesión de pago creada"
}
```

**Uso:**
Redirige al usuario a `data.url` para completar el pago.

**Errores:**
- `401` - No autenticado
- `404` - Creador no encontrado
- `409` - Ya estás suscrito / No puedes suscribirte a ti mismo

---

### 2. Obtener Suscripciones del Usuario
**Endpoint:** `GET /api/subscriptions/create`

Obtiene todas las suscripciones del usuario autenticado.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "creator_id": "uuid",
      "status": "active",
      "plan_type": "monthly",
      "current_period_end": "2024-02-01T00:00:00Z",
      "creator": {
        "display_name": "Juan Pérez",
        "slug": "juan-perez"
      }
    }
  ]
}
```

---

## Endpoints de Analytics

### 1. Obtener Métricas del Creador
**Endpoint:** `GET /api/analytics`

Obtiene las métricas y estadísticas del creador autenticado.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "analytics": {
      "views": 1500,
      "subscribers_count": 150,
      "revenue": 1499.85,
      "posts_count": 25
    },
    "subscriptions": [
      {
        "id": "uuid",
        "subscriber": {
          "email": "user@example.com"
        },
        "status": "active",
        "created_at": "2024-01-01T00:00:00Z"
      }
    ],
    "mrr": 1499.85
  }
}
```

**Errores:**
- `401` - Solo los creadores pueden acceder

---

### 2. Registrar Vista de Perfil
**Endpoint:** `PUT /api/analytics`

Incrementa el contador de vistas de un perfil de creador.

**Body:**
```json
{
  "creatorId": "uuid-del-creador"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Vista registrada"
}
```

---

## Webhooks

### Webhook de Stripe
**Endpoint:** `POST /api/webhooks/stripe`

Recibe eventos de Stripe para actualizar el estado de las suscripciones.

**Headers requeridos:**
- `stripe-signature` - Firma del webhook de Stripe

**Eventos manejados:**
- `checkout.session.completed` - Suscripción creada
- `customer.subscription.updated` - Suscripción actualizada
- `customer.subscription.deleted` - Suscripción cancelada
- `invoice.payment_succeeded` - Pago exitoso (actualiza revenue)
- `invoice.payment_failed` - Pago fallido

**Configuración:**
1. Instala Stripe CLI: `stripe login`
2. Escucha webhooks localmente:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
3. Copia el webhook secret a `.env.local`:
   ```
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

---

## Códigos de Error Comunes

| Código | Descripción |
|--------|-------------|
| `401`  | No autenticado |
| `403`  | Sin permisos |
| `404`  | Recurso no encontrado |
| `409`  | Conflicto (recurso ya existe) |
| `400`  | Error de validación |
| `500`  | Error interno del servidor |

---

## Rate Limiting

Por ahora no hay límites de rate, pero se recomienda:
- Máximo 100 requests por minuto por usuario
- Máximo 10 uploads por hora por creador

---

## Notas de Seguridad

1. **Nunca expongas** `SUPABASE_SERVICE_KEY` en el cliente
2. **Valida siempre** la firma de los webhooks de Stripe
3. **Usa HTTPS** en producción
4. **Row Level Security (RLS)** está habilitado en todas las tablas
5. Los archivos en el bucket `posts` son privados y requieren autenticación

---

## Ejemplos de Uso

### Crear un creador completo (Flow)

```typescript
// 1. Login con Supabase
const { data: { user } } = await supabase.auth.signInWithPassword({
  email: 'creator@example.com',
  password: 'password123'
});

// 2. Crear perfil de creador
const response = await fetch('/api/creator/create', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${user.access_token}`
  },
  body: JSON.stringify({
    displayName: 'Juan Pérez',
    slug: 'juan-perez',
    bio: 'Creador de contenido educativo',
    subscriptionPrice: 9.99
  })
});

// 3. Subir contenido
const formData = new FormData();
formData.append('file', videoFile);
formData.append('title', 'Mi primer video');
formData.append('type', 'video');
formData.append('published', 'true');

await fetch('/api/posts/upload', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${user.access_token}`
  },
  body: formData
});
```

### Suscribirse a un creador

```typescript
// 1. Crear sesión de checkout
const response = await fetch('/api/subscriptions/create', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${user.access_token}`
  },
  body: JSON.stringify({
    creatorId: 'uuid-del-creador',
    planType: 'monthly'
  })
});

const { data } = await response.json();

// 2. Redirigir a Stripe Checkout
window.location.href = data.url;
```
