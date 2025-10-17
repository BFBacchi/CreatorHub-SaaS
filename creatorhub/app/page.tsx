export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4">
      <section className="py-16 md:py-24">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Monetiza tu comunidad con estilo
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            CreatorHub te ayuda a vender membresías y ofrecer contenido exclusivo
            con una experiencia moderna y minimalista.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <a
              href="/auth"
              className="rounded-2xl bg-foreground px-6 py-3 text-background shadow hover:opacity-90"
            >
              Crea tu espacio
            </a>
            <a
              href="#features"
              className="rounded-2xl border px-6 py-3 hover:bg-accent hover:text-accent-foreground"
            >
              Ver funciones
            </a>
          </div>
        </div>
      </section>

      <section id="features" className="grid gap-6 pb-24 md:grid-cols-3">
        {[
          {
            title: "Membresías",
            desc: "Planes de suscripción con Stripe integrados",
          },
          {
            title: "Dashboard",
            desc: "Métricas de ingresos y suscriptores en tiempo real",
          },
          {
            title: "Contenido",
            desc: "Sube videos, PDFs e imágenes con Supabase Storage",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border p-6 shadow-sm hover:shadow-md transition"
          >
            <h3 className="text-xl font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
