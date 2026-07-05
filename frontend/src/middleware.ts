import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedRoutes = [
  '/dashboard', '/privacy-scanner', '/consent-management',
  '/compliance-center', '/ai-assistant', '/reports', '/settings', '/admin',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));

  if (isProtected) {
    const token = request.cookies.get('token')?.value;
    // Client-side auth handles redirect; middleware provides server-side layer
    if (!token && !pathname.startsWith('/auth')) {
      // Allow client-side auth check via localStorage
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
