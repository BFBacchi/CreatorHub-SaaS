# API Reference - CreatorHub

## Base URL

```
Development: http://localhost:3000/api
Production: https://tu-dominio.com/api
```

## Autenticación

Todas las peticiones a rutas protegidas deben incluir cookies de sesión de Supabase Auth.

## Endpoints

### 🎨 Gestión de Creadores

#### Crear Perfil de Creador

```http
POST /creator/create
Content-Type: application/json
```

**Request Body:**
```json
{
  "display_name": "string (2-50 chars)",
  "bio": "string (max 500 chars, opcional)",
  "slug": "string (3-30 chars, solo minúsculas, números y guiones)"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "display_name": "string",
    "bio": "string",
    "slug": "string",
    "avatar_url": null,
    "banner_url": null,
    "stripe_account_id": null,
    "created_at": "timestamp",
    "updated_at": "timestamp"
  }
}
```

**Errores:**
- `400` - Datos inválidos o slug ya existe
- `401` - No autenticado

#### Obtener Perfil de Creador

```http
GET /creator/{id}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "display_name": "string",
    "bio": "string",
    "slug": "string",
    "avatar_url": "string",
    "banner_url": "string",
    "stats": {
      "views": 1234,
      "revenue": 999.99,
      "new_subscribers": 10
    }
  }
}
```

#### Actualizar Perfil de Creador

```http
PATCH /creator/{id}
Content-Type: application/json
```

**Request Body:**
```json
{
  "display_name": "string (opcional)",
  "bio": "string (opcional)",
  "avatar_url": "string (opcional)",
  "banner_url": "string (opcional)"
}
```

#### Listar Suscriptores

```http
GET /creator/{id}/subscribers?page=1&limit=20&status=active
```

**Query Parameters:**
- `page` - Número de página (default: 1)
- `limit` - Resultados por página (default: 20)
- `status` - Filtrar por estado: active, canceled (opcional)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "subscriber": {
        "email": "user@example.com"
      },
      "plan_type": "basic|premium",
      "status": "active",
      "created_at": "timestamp"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

### 📝 Gestión de Contenido

#### Subir Contenido

```http
POST /posts/upload
Content-Type: multipart/form-data
```

**Form Data:**
- `file` - Archivo a subir (opcional, max 100MB)
- `metadata` - JSON string con los metadatos

**Metadata Structure:**
```json
{
  "title": "string (requerido)",
  "description": "string (opcional)",
  "content_type": "text|video|image|pdf",
  "is_public": false,
  "min_tier_required": "free|basic|premium"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "string",
    "content_url": "https://...",
    "content_type": "video",
    "is_public": false,
    "min_tier_required": "basic"
  }
}
```

#### Obtener Post

```http
GET /posts/{id}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "string",
    "description": "string",
    "content_url": "string",
    "content_type": "video",
    "is_public": false,
    "min_tier_required": "basic",
    "creator": {
      "id": "uuid",
      "display_name": "string",
      "slug": "string",
      "avatar_url": "string"
    }
  }
}
```

**Errores:**
- `401` - Requiere autenticación
- `403` - Sin permisos (requiere suscripción)
- `404` - Post no encontrado

#### Actualizar Post

```http
PATCH /posts/{id}
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "string (opcional)",
  "description": "string (opcional)",
  "is_public": true,
  "min_tier_required": "premium"
}
```

#### Eliminar Post

```http
DELETE /posts/{id}
```

**Response:**
```json
{
  "success": true,
  "message": "Post eliminado exitosamente"
}
```

### 💳 Gestión de Suscripciones

#### Crear Suscripción

```http
POST /subscriptions/create
Content-Type: application/json
```

**Request Body:**
```json
{
  "creatorId": "uuid",
  "planType": "basic|premium"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "checkoutUrl": "https://checkout.stripe.com/...",
    "sessionId": "cs_..."
  }
}
```

#### Cancelar Suscripción

```http
POST /subscriptions/cancel
Content-Type: application/json
```

**Request Body:**
```json
{
  "subscriptionId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Suscripción cancelada exitosamente",
    "cancelAt": "timestamp"
  }
}
```

#### Portal de Cliente

```http
POST /subscriptions/portal
```

**Response:**
```json
{
  "success": true,
  "data": {
    "portalUrl": "https://billing.stripe.com/..."
  }
}
```

### 📊 Analytics

#### Registrar Evento

```http
POST /analytics/track
Content-Type: application/json
```

**Request Body:**
```json
{
  "eventType": "page_view|post_view",
  "creatorId": "uuid",
  "postId": "uuid (opcional)"
}
```

#### Dashboard de Analytics

```http
GET /analytics/dashboard?period=30d
```

**Query Parameters:**
- `period` - 7d, 30d, 90d (default: 7d)

**Response:**
```json
{
  "success": true,
  "data": {
    "period": "30d",
    "totals": {
      "views": 15234,
      "uniqueVisitors": 8921,
      "newSubscribers": 45,
      "canceledSubscriptions": 3,
      "revenue": 1899.50,
      "activeSubscribers": 156
    },
    "planDistribution": {
      "basic": 100,
      "premium": 56
    },
    "dailyStats": [...],
    "topPosts": [...],
    "growth": {
      "views": 23,
      "subscribers": 15,
      "revenue": 18
    }
  }
}
```

#### Exportar Analytics

```http
GET /analytics/export?format=csv&start_date=2024-01-01&end_date=2024-01-31
```

**Query Parameters:**
- `format` - csv o json
- `start_date` - YYYY-MM-DD
- `end_date` - YYYY-MM-DD

### 🔔 Webhooks

#### Stripe Webhook

```http
POST /webhooks/stripe
Stripe-Signature: t=timestamp,v1=signature
```

Eventos manejados:
- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

### ⏰ Cron Jobs

#### Resumen Semanal

```http
GET /cron/weekly-summary
Authorization: Bearer {CRON_SECRET}
```

**Response:**
```json
{
  "success": true,
  "message": "Resúmenes semanales enviados",
  "results": [
    {
      "creatorId": "uuid",
      "success": true
    }
  ]
}
```

## Códigos de Error

- `400` - Bad Request (datos inválidos)
- `401` - Unauthorized (no autenticado)
- `403` - Forbidden (sin permisos)
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

- API general: 100 requests/minuto
- Upload de archivos: 10 requests/minuto
- Analytics tracking: 1000 requests/minuto

## Ejemplos de Uso

### JavaScript/TypeScript

```typescript
// Crear suscripción
const response = await fetch('/api/subscriptions/create', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    creatorId: 'uuid-here',
    planType: 'premium'
  }),
  credentials: 'include'
})

const data = await response.json()
if (data.success) {
  window.location.href = data.data.checkoutUrl
}
```

### cURL

```bash
# Obtener perfil de creador
curl -X GET "https://api.creatorhub.com/creator/uuid-here" \
  -H "Cookie: sb-access-token=..."

# Subir contenido
curl -X POST "https://api.creatorhub.com/posts/upload" \
  -H "Cookie: sb-access-token=..." \
  -F "file=@video.mp4" \
  -F 'metadata={"title":"Mi Video","content_type":"video"}'
```