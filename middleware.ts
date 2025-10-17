/**
 * Middleware de Next.js para autenticación con Supabase
 * Protege rutas privadas y maneja la sesión del usuario
 */

import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req: request, res });

  // Refrescar sesión si es necesario
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const { pathname } = request.nextUrl;

  // Rutas públicas que no requieren autenticación
  const publicRoutes = ['/', '/auth'];
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));

  // Rutas de API públicas
  const publicApiRoutes = ['/api/webhooks'];
  const isPublicApiRoute = publicApiRoutes.some(route => pathname.startsWith(route));

  // Si es una ruta pública, permitir acceso
  if (isPublicRoute || isPublicApiRoute) {
    return res;
  }

  // Rutas que requieren autenticación
  const protectedRoutes = ['/dashboard'];
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  if (isProtectedRoute && !session) {
    // Redirigir a login si no está autenticado
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/auth';
    redirectUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(redirectUrl);
  }

  // Si está autenticado pero intenta acceder a /auth, redirigir a dashboard
  if (pathname.startsWith('/auth') && session) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/dashboard';
    return NextResponse.redirect(redirectUrl);
  }

  return res;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};
