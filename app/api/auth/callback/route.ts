/**
 * GET /api/auth/callback
 * Callback para autenticación de Supabase
 */

import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');

  if (code) {
    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });
    await supabase.auth.exchangeCodeForSession(code);
  }

  // Redirigir al usuario después del login
  const redirectTo = requestUrl.searchParams.get('redirect') || '/dashboard';
  return NextResponse.redirect(new URL(redirectTo, requestUrl.origin));
}
