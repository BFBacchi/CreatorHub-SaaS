# API Routes

- POST `/api/creator/create`
  - body: `{ display_name, bio?, slug, avatar_url?, banner_url? }`
  - auth: required
  - response: `{ profile }`

- POST `/api/posts/upload`
  - form-data: `file` (File), `type` (video|pdf|image), `title` (string)
  - auth: required
  - response: `{ post }`

- POST `/api/subscriptions/create`
  - body: `{ price_id: string, creator_id: string }`
  - auth: required
  - response: `{ url }` (Stripe Checkout)

- POST `/api/webhooks/stripe`
  - raw body + `stripe-signature` header
  - no auth
  - effect: actualiza `subscriptions` y envía email de bienvenida
