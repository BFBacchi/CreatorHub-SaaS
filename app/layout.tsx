import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CreatorHub - Monetiza tu contenido',
  description: 'Plataforma SaaS para creadores de contenido, coaches y artistas que desean vender membresías y ofrecer contenido exclusivo.',
  keywords: ['creadores', 'contenido', 'membresías', 'suscripciones', 'monetización'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={inter.className}>
        <div className="min-h-screen bg-background">
          {children}
        </div>
      </body>
    </html>
  )
}