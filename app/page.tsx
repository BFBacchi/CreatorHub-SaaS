/**
 * Landing Page - CreatorHub
 * Página principal con hero, features y CTA
 */

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold mb-6">
            Bienvenido a CreatorHub
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            La plataforma para creadores de contenido que quieren monetizar su pasión
          </p>
          <div className="space-x-4">
            <a
              href="/auth"
              className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Comenzar Gratis
            </a>
            <a
              href="#features"
              className="inline-block bg-gray-200 text-gray-800 px-8 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              Ver Características
            </a>
          </div>
        </div>

        {/* Features Section */}
        <div id="features" className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="p-6 bg-white rounded-xl shadow-sm">
            <div className="text-4xl mb-4">🎨</div>
            <h3 className="text-xl font-semibold mb-2">Tu Espacio Único</h3>
            <p className="text-gray-600">
              Crea tu página personalizada con tu propio diseño y contenido exclusivo
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl shadow-sm">
            <div className="text-4xl mb-4">💰</div>
            <h3 className="text-xl font-semibold mb-2">Monetiza Fácilmente</h3>
            <p className="text-gray-600">
              Recibe pagos automáticos de tus suscriptores mediante Stripe
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl shadow-sm">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-semibold mb-2">Dashboard Completo</h3>
            <p className="text-gray-600">
              Visualiza métricas, ingresos y gestiona tu contenido desde un solo lugar
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
