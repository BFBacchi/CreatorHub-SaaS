import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container-custom">
        {/* Header */}
        <header className="py-6">
          <nav className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">C</span>
              </div>
              <span className="text-2xl font-bold text-gradient">CreatorHub</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                href="/auth/login" 
                className="btn-outline"
              >
                Iniciar Sesión
              </Link>
              <Link 
                href="/auth/register" 
                className="btn-primary"
              >
                Crear Cuenta
              </Link>
            </div>
          </nav>
        </header>

        {/* Hero Section */}
        <section className="section-padding text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-foreground mb-6">
              Crea tu{' '}
              <span className="text-gradient">espacio</span>
              <br />
              de contenido
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Plataforma SaaS moderna para creadores de contenido, coaches y artistas. 
              Vende membresías, ofrece contenido exclusivo y construye tu comunidad.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/auth/register?role=creator" 
                className="btn-primary text-lg px-8 py-4"
              >
                Comenzar como Creador
              </Link>
              <Link 
                href="/auth/register?role=subscriber" 
                className="btn-outline text-lg px-8 py-4"
              >
                Suscribirse
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="section-padding">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Todo lo que necesitas para crecer
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Herramientas profesionales diseñadas específicamente para creadores de contenido
            </p>
          </div>

          <div className="grid-responsive">
            <div className="card-hover p-6 rounded-2xl bg-card border">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🎥</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Contenido Exclusivo</h3>
              <p className="text-muted-foreground">
                Sube videos, PDFs, imágenes y texto. Organiza tu contenido premium para suscriptores.
              </p>
            </div>

            <div className="card-hover p-6 rounded-2xl bg-card border">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">💳</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Pagos Automáticos</h3>
              <p className="text-muted-foreground">
                Integración completa con Stripe para suscripciones mensuales y anuales.
              </p>
            </div>

            <div className="card-hover p-6 rounded-2xl bg-card border">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📊</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Analytics Detallados</h3>
              <p className="text-muted-foreground">
                Métricas en tiempo real: vistas, suscriptores, ingresos y más.
              </p>
            </div>

            <div className="card-hover p-6 rounded-2xl bg-card border">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🌐</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Página Pública</h3>
              <p className="text-muted-foreground">
                Cada creador tiene su propia página personalizada con su contenido.
              </p>
            </div>

            <div className="card-hover p-6 rounded-2xl bg-card border">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📧</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Emails Automáticos</h3>
              <p className="text-muted-foreground">
                Notificaciones automáticas para nuevos suscriptores y pagos.
              </p>
            </div>

            <div className="card-hover p-6 rounded-2xl bg-card border">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🔒</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Seguridad Total</h3>
              <p className="text-muted-foreground">
                Autenticación robusta y control de acceso por roles y suscripciones.
              </p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="section-padding">
          <div className="bg-primary rounded-3xl p-8 sm:p-12 text-center text-primary-foreground">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              ¿Listo para comenzar?
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Únete a miles de creadores que ya están monetizando su contenido
            </p>
            <Link 
              href="/auth/register?role=creator" 
              className="bg-white text-primary hover:bg-gray-100 px-8 py-4 rounded-lg font-semibold text-lg transition-colors inline-block"
            >
              Crear mi Espacio
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 border-t border-border">
          <div className="text-center text-muted-foreground">
            <p>&copy; 2024 CreatorHub. Todos los derechos reservados.</p>
          </div>
        </footer>
      </div>
    </div>
  )
}