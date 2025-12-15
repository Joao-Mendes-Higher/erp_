import { NextResponse, NextRequest } from 'next/server';

function decodeToken(token: string): { email: string; roles: string[] } | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const bodyB64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = bodyB64 + '='.repeat((4 - (bodyB64.length % 4)) % 4);
    const json = typeof atob !== 'undefined' ? atob(padded) : Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(json);
    // Valida expiração se presente
    if (payload.exp && typeof payload.exp === 'number' && Date.now() > payload.exp) {
      return null;
    }
    return { email: payload.email, roles: payload.roles };
  } catch {
    return null;
  }
}

type Sector = 'financeiro' | 'operacional' | 'comercial';

function canAccess(roles: string[], sector: Sector): boolean {
  if (roles.includes('admin')) return true;
  if (roles.includes('viewer')) return true;
  if (sector === 'financeiro') return roles.includes('financeiro');
  if (sector === 'operacional') return roles.includes('operacional');
  return roles.includes('comercial');
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // Bloqueio de arquivos sensíveis na raiz
  const sensitivePaths = [
    '/next-env.d.ts',
    '/package.json',
    '/package-lock.json',
    '/README.md',
    '/OMIE_INTEGRATION_GUIDE.md',
    '/TESTE_BINANCE.md',
    '/Dockerfile',
    '/.git',
    '/node_modules',
  ];
  if (sensitivePaths.some(p => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.json({ message: 'Not Found' }, { status: 404 });
  }
  // Ignorar APIs, assets e arquivos públicos
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/assets/')
  ) {
    return NextResponse.next();
  }
  // Bloco Admin
  if (pathname.startsWith('/admin/')) {
    // Permitir acesso à página de login sem autenticação
    if (pathname === `/admin/login` || pathname.startsWith(`/admin/login`)) {
      const token = req.cookies.get('auth_token')?.value;
      const user = token ? decodeToken(token) : null;
      if (user && (user.roles || []).includes('admin')) {
        const url = req.nextUrl.clone();
        url.pathname = `/admin/spreads`;
        return NextResponse.redirect(url);
      }
      return NextResponse.next();
    }

    const token = req.cookies.get('auth_token')?.value;
    const user = token ? decodeToken(token) : null;
    if (!user || !((user.roles || []).includes('admin') || (pathname === '/admin/spreads' && (user.roles || []).includes('operacional')))) {
      const url = req.nextUrl.clone();
      url.pathname = `/admin/login`;
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // Protege dashboards por setor
  const sectorMatch = pathname.match(/^\/(financeiro|operacional|comercial)\//);
  if (!sectorMatch) {
    return NextResponse.next();
  }
  const sector = sectorMatch[1] as Sector;
  // Permitir acesso à página de login sem autenticação
  if (pathname === `/${sector}/login` || pathname.startsWith(`/${sector}/login`)) {
    // Se já estiver autenticado e tentar acessar o login, manda para o dashboard
    const token = req.cookies.get('auth_token')?.value;
    const user = token ? decodeToken(token) : null;
    if (user && canAccess(user.roles ?? [], sector)) {
      const url = req.nextUrl.clone();
      url.pathname = `/${sector}/dashboard`;
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }
  const token = req.cookies.get('auth_token')?.value;
  const user = token ? decodeToken(token) : null;
  if (!user) {
    const url = req.nextUrl.clone();
    url.pathname = `/${sector}/login`;
    return NextResponse.redirect(url);
  }
  if (!canAccess(user.roles ?? [], sector)) {
    const url = req.nextUrl.clone();
    url.pathname = `/${sector}/login`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/financeiro/:path*',
    '/operacional/:path*',
    '/comercial/:path*',
    '/admin/:path*',
  ],
};


