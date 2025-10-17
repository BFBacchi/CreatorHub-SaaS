import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CreatorHub - Plataforma para Creadores de Contenido',
  description: 'SaaS moderno para creadores de contenido, coaches y artistas que desean vender membresías y ofrecer contenido exclusivo.',
  keywords: ['creadores', 'contenido', 'membresías', 'suscripciones', 'SaaS'],
  authors: [{ name: 'CreatorHub Team' }],
  creator: 'CreatorHub',
  publisher: 'CreatorHub',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    title: 'CreatorHub - Plataforma para Creadores de Contenido',
    description: 'SaaS moderno para creadores de contenido, coaches y artistas que desean vender membresías y ofrecer contenido exclusivo.',
    siteName: 'CreatorHub',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CreatorHub - Plataforma para Creadores de Contenido',
    description: 'SaaS moderno para creadores de contenido, coaches y artistas que desean vender membresías y ofrecer contenido exclusivo.',
    creator: '@creatorhub',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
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