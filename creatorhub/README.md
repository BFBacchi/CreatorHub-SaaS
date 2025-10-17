## CreatorHub

SaaS para creadores: membresías, contenido exclusivo, dashboard y páginas públicas.

### Requisitos
- Node 18+ (probado con Node 22)
- Variables de entorno (ver `.env.example`)

### Instalación
```bash
npm install
npm run dev
```

### Variables de entorno
Copiar `.env.example` a `.env.local` y completar:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
RESEND_API_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Supabase
1. Crear proyecto y configurar Auth (email + OAuth opcional)
2. Ejecutar `src/db/schema.sql` en el SQL editor
3. Crear bucket público `creator-content`

### Rutas principales
- `/` Landing
- `/auth` Login/Registro
- `/dashboard` Privada creador
- `/[slug]` Página pública del creador

### API
Ver `src/app/api/route-docs.md`.

### Webhooks y automatización
- Configurar Stripe CLI: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
- Endpoint semanal: `/api/cron/weekly-summary` (usar cron de Vercel)

### Deploy
- Vercel (Node.js runtime). Añadir variables en Project Settings.
