import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen">
      <section className="max-w-6xl mx-auto px-6 py-20 grid gap-10 md:grid-cols-2 items-center">
        <div className="space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Monetiza tu comunidad con CreatorHub</h1>
          <p className="text-lg text-muted-foreground">Vende membresías, comparte contenido exclusivo y gestiona tus ingresos desde un dashboard moderno.</p>
          <div className="flex gap-3">
            <Link href="/auth" className="rounded-2xl border px-5 py-3">Crea tu espacio</Link>
            <a href="#features" className="rounded-2xl border px-5 py-3">Ver características</a>
          </div>
        </div>
        <div className="rounded-3xl border p-6 h-full">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border p-4">Ingresos</div>
            <div className="rounded-2xl border p-4">Suscriptores</div>
            <div className="rounded-2xl border p-4">Posts</div>
            <div className="rounded-2xl border p-4 col-span-3">Vista previa del dashboard</div>
          </div>
        </div>
      </section>
      <section id="features" className="max-w-6xl mx-auto px-6 py-16 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border p-6">
          <h3 className="font-semibold mb-2">Auth y pagos</h3>
          <p className="text-muted-foreground">Supabase Auth + Stripe para suscripciones seguras.</p>
        </div>
        <div className="rounded-2xl border p-6">
          <h3 className="font-semibold mb-2">Contenido protegido</h3>
          <p className="text-muted-foreground">Almacena y sirve videos, PDFs e imágenes.</p>
        </div>
        <div className="rounded-2xl border p-6">
          <h3 className="font-semibold mb-2">Analytics en tiempo real</h3>
          <p className="text-muted-foreground">Métricas claras para entender tu crecimiento.</p>
        </div>
      </section>
    </main>
  );
}
