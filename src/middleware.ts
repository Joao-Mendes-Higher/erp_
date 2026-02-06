import { NextResponse, NextRequest } from 'next/server';

function decodeToken(token: string): { email: string; roles: string[] } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const bodyB64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = bodyB64 + '='.repeat((4 - (bodyB64.length % 4)) % 4);
    const json = typeof atob !== 'undefined' ? atob(padded) : Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(json);
    // Valida expiração se presente (exp está em milissegundos)
    if (payload.exp && typeof payload.exp === 'number' && Date.now() > payload.exp) {
      return null;
    }
    // Garantir que roles seja sempre um array
    const roles = Array.isArray(payload.roles) ? payload.roles : (payload.roles ? [payload.roles] : []);
    return { email: payload.email, roles };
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
  const search = req.nextUrl.search || '';
  // Bloqueio de padrões de injeção óbvios em path/query
  const injectionPatterns = [
    '`', '|', '&&', ';', '$(', 'base64', 'curl ', 'wget ', 'ping ', 'uname ', 'id ',
  ];
  if (injectionPatterns.some(tok => pathname.includes(tok) || search.includes(tok))) {
    return NextResponse.json({ message: 'Bad Request' }, { status: 400 });
  }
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
    const res = NextResponse.next();
    // Cabeçalhos de segurança básicos
    res.headers.set('X-Content-Type-Options', 'nosniff');
    res.headers.set('X-Frame-Options', 'DENY');
    res.headers.set('Referrer-Policy', 'no-referrer');
    return res;
  }
  // Bloco Admin
  if (pathname.startsWith('/admin/')) {
    // Permitir acesso à página de login sem autenticação
    if (pathname === `/admin/login` || pathname.startsWith(`/admin/login`)) {
      const token = req.cookies.get('auth_token')?.value;
      const user = token ? decodeToken(token) : null;
      if (user && Array.isArray(user.roles) && user.roles.includes('admin')) {
        const url = req.nextUrl.clone();
        url.pathname = `/admin/spreads`;
        return NextResponse.redirect(url);
      }
      return NextResponse.next();
    }

    const token = req.cookies.get('auth_token')?.value;
    const user = token ? decodeToken(token) : null;
    const roles = user?.roles || [];
    const hasAdminRole = Array.isArray(roles) && roles.includes('admin');
    const hasOperacionalRole = Array.isArray(roles) && roles.includes('operacional');
    const canAccessAdmin = hasAdminRole || (pathname === '/admin/spreads' && hasOperacionalRole);
    
    if (!user || !canAccessAdmin) {
      const url = req.nextUrl.clone();
      url.pathname = `/admin/login`;
      return NextResponse.redirect(url);
    }
    const res = NextResponse.next();
    res.headers.set('X-Content-Type-Options', 'nosniff');
    res.headers.set('X-Frame-Options', 'DENY');
    res.headers.set('Referrer-Policy', 'no-referrer');
    return res;
  }

  // Protege página de seleção de setores
  if (pathname === '/select-sector') {
    const token = req.cookies.get('auth_token')?.value;
    const user = token ? decodeToken(token) : null;
    if (!user) {
      const url = req.nextUrl.clone();
      url.pathname = '/';
      return NextResponse.redirect(url);
    }
    // Apenas admin e viewer podem acessar a seleção de setores
    const roles = Array.isArray(user.roles) ? user.roles : [];
    if (!roles.includes('admin') && !roles.includes('viewer')) {
      // Se tiver role de setor específico, redireciona para o dashboard do setor
      if (roles.includes('financeiro')) {
        const url = req.nextUrl.clone();
        url.pathname = '/financeiro/dashboard';
        return NextResponse.redirect(url);
      }
      if (roles.includes('comercial')) {
        const url = req.nextUrl.clone();
        url.pathname = '/comercial/dashboard';
        return NextResponse.redirect(url);
      }
      if (roles.includes('operacional')) {
        const url = req.nextUrl.clone();
        url.pathname = '/operacional/dashboard';
        return NextResponse.redirect(url);
      }
      // Se não tiver role conhecida, redireciona para login
      const url = req.nextUrl.clone();
      url.pathname = '/';
      return NextResponse.redirect(url);
    }
    const res = NextResponse.next();
    res.headers.set('X-Content-Type-Options', 'nosniff');
    res.headers.set('X-Frame-Options', 'DENY');
    res.headers.set('Referrer-Policy', 'no-referrer');
    return res;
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
  const res = NextResponse.next();
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('Referrer-Policy', 'no-referrer');
  return res;
}

export const config = {
  matcher: [
    '/financeiro/:path*',
    '/operacional/:path*',
    '/comercial/:path*',
    '/admin/:path*',
    '/select-sector',
  ],
};


