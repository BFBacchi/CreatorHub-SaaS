import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold text-primary">
            CreatorHub
          </div>
          <div className="flex items-center space-x-4">
            <Link
              href="/auth"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Iniciar Sesión
            </Link>
            <Link
              href="/auth"
              className="bg-primary text-primary-foreground px-4 py-2 rounded-xl hover:bg-primary/90 transition-colors"
            >
              Comenzar Gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="container mx-auto px-6 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
            Monetiza tu contenido
            <span className="text-primary block">como nunca antes</span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Crea tu espacio exclusivo, vende membresías y conecta con tu audiencia. 
            La plataforma todo-en-uno para creadores de contenido.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/auth"
              className="bg-primary text-primary-foreground px-8 py-4 rounded-2xl text-lg font-semibold hover:bg-primary/90 transition-all transform hover:scale-105 shadow-lg"
            >
              Crea tu espacio gratis
            </Link>
            <Link
              href="#features"
              className="text-muted-foreground hover:text-foreground px-8 py-4 text-lg font-medium transition-colors"
            >
              Ver características
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="mt-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Todo lo que necesitas para crecer
            </h2>
            <p className="text-muted-foreground text-lg">
              Herramientas poderosas diseñadas para creadores ambiciosos
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card p-8 rounded-2xl shadow-lg border">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3">Suscripciones Automáticas</h3>
              <p className="text-muted-foreground">
                Configura pagos recurrentes con Stripe. Gestión automática de facturación y renovaciones.
              </p>
            </div>

            <div className="bg-card p-8 rounded-2xl shadow-lg border">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3">Dashboard Completo</h3>
              <p className="text-muted-foreground">
                Visualiza tus métricas, ingresos y crecimiento de suscriptores en tiempo real.
              </p>
            </div>

            <div className="bg-card p-8 rounded-2xl shadow-lg border">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10m-10 0a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V6a2 2 0 00-2-2M9 12l2 2 4-4" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3">Contenido Exclusivo</h3>
              <p className="text-muted-foreground">
                Sube videos, PDFs, audios e imágenes. Controla qué contenido es premium y qué es gratuito.
              </p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="mt-32 text-center">
          <div className="bg-primary/5 rounded-3xl p-12 border border-primary/10">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              ¿Listo para comenzar?
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Únete a cientos de creadores que ya están monetizando su contenido con CreatorHub.
            </p>
            <Link
              href="/auth"
              className="inline-block bg-primary text-primary-foreground px-8 py-4 rounded-2xl text-lg font-semibold hover:bg-primary/90 transition-all transform hover:scale-105 shadow-lg"
            >
              Comenzar ahora - Es gratis
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-8 mt-20 border-t">
        <div className="text-center text-muted-foreground">
          <p>&copy; 2024 CreatorHub. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  )
}