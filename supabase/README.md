# Supabase Setup para CreatorHub

## Configuración Inicial

### 1. Crear el Proyecto en Supabase
1. Ve a [https://supabase.com](https://supabase.com)
2. Crea un nuevo proyecto
3. Guarda las credenciales (URL y anon key)

### 2. Ejecutar el Schema SQL
1. Ve al **SQL Editor** en el dashboard de Supabase
2. Copia y pega el contenido de `schema.sql`
3. Ejecuta el script

### 3. Configurar Storage
Crea los siguientes buckets en **Storage**:

- **avatars** (público)
- **banners** (público)
- **posts** (privado)

#### Políticas de Storage

Para el bucket **posts**:
```sql
-- Permitir a los creadores subir archivos
CREATE POLICY "Creadores pueden subir posts"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'posts' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Permitir a suscriptores activos ver contenido
CREATE POLICY "Suscriptores pueden ver posts"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'posts' AND
  EXISTS (
    SELECT 1 FROM public.subscriptions
    WHERE subscriber_id = auth.uid()
    AND status = 'active'
  )
);
```

Para el bucket **avatars**:
```sql
CREATE POLICY "Todos pueden ver avatares"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Usuarios pueden subir su avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
```

Para el bucket **banners**:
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

### 4. Configurar Auth
En **Authentication > Providers**:
- Habilita **Email** (con confirmación)
- Opcional: Google, GitHub

### 5. Variables de Entorno
Copia las siguientes variables al archivo `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
SUPABASE_SERVICE_KEY=tu_service_role_key
```

## Estructura de Tablas

### users
Extiende `auth.users` con rol y metadata adicional.

### creator_profiles
Perfil público de cada creador (bio, slug, avatar, precio).

### posts
Contenido subido por creadores (videos, PDFs, imágenes, etc.).

### subscriptions
Relación entre suscriptores y creadores, con datos de Stripe.

### analytics
Métricas agregadas por creador (vistas, ingresos, suscriptores).

## Triggers Automáticos

- **create_analytics_on_creator_profile**: Crea un registro en analytics al crear un perfil de creador.
- **update_posts_count_trigger**: Actualiza el contador de posts cuando se publica contenido.
- **update_subscribers_count_trigger**: Actualiza el contador de suscriptores cuando cambia el estado de una suscripción.

## Testing Local

Para probar localmente con Supabase CLI:
```bash
npx supabase init
npx supabase start
npx supabase db reset
```
