import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDb } from '@/lib/mongodb';
import { pbkdf2Sync, randomBytes, createHmac, timingSafeEqual } from 'crypto';

export const runtime = 'nodejs';

const AUTH_COOKIE = 'auth_token';
// Ajuste de TTL: session-only por padrão (0) ou defina menor duração
const TOKEN_TTL_MS = 86_400_000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

function hashPassword(plain: string): string {
  const iterations = 100_000;
  const salt = randomBytes(16).toString('hex');
  const hash = pbkdf2Sync(plain, salt, iterations, 32, 'sha256').toString('hex');
  return `pbkdf2:${iterations}:${salt}:${hash}`;
}

function verifyPassword(plain: string, stored: string): boolean {
  try {
    const [scheme, iterStr, salt, expected] = stored.split(':');
    if (scheme !== 'pbkdf2') return false;
    const iterations = parseInt(iterStr, 10);
    const hash = pbkdf2Sync(plain, salt, iterations, 32, 'sha256').toString('hex');
    const a = Buffer.from(hash, 'hex');
    const b = Buffer.from(expected, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function sign(payload: object): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const data = `${header}.${body}`;
  const sig = createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

async function ensureIndexes() {
  const db = await getDb();
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
}

async function findUserByEmail(email: string) {
  const db = await getDb();
  return db.collection('users').findOne({ email: email.toLowerCase() });
}

export async function POST(request: Request) {
  try {
    await ensureIndexes();
    const { email, password } = await request.json();
    if (!email || !password) return NextResponse.json({ message: 'Credenciais inválidas' }, { status: 400 });
    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ message: 'Email ou senha incorretos' }, { status: 401 });
    }
    const exp = TOKEN_TTL_MS > 0 ? Date.now() + TOKEN_TTL_MS : undefined;
    // Garantir que roles seja sempre um array (suporta tanto 'roles' quanto 'role' do banco)
    const userRoles = Array.isArray(user.roles) ? user.roles : (Array.isArray((user as any).role) ? (user as any).role : []);
    const token = sign({ sub: user._id.toString(), email: user.email, roles: userRoles, ...(exp ? { exp } : {}) });
    const res = NextResponse.json({ ok: true, email: user.email, roles: userRoles });
    res.cookies.set({ name: AUTH_COOKIE, value: token, httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', ...(TOKEN_TTL_MS > 0 ? { maxAge: TOKEN_TTL_MS / 1000 } : {}) });
    return res;
  } catch (error) {
    console.error('POST /api/auth error', error);
    return NextResponse.json({ message: 'Erro no login' }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const res = NextResponse.json({ ok: true });
    res.cookies.set({ name: AUTH_COOKIE, value: '', path: '/', maxAge: 0 });
    return res;
  } catch (error) {
    console.error('DELETE /api/auth error', error);
    return NextResponse.json({ message: 'Erro no logout' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const c = await cookies();
    const token = c.get(AUTH_COOKIE)?.value || '';
    const parts = token.split('.');
    if (parts.length !== 3) return NextResponse.json({ ok: false }, { status: 401 });
    const data = `${parts[0]}.${parts[1]}`;
    const expected = createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
    if (expected !== parts[2]) return NextResponse.json({ ok: false }, { status: 401 });
    const bodyB64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = bodyB64 + '='.repeat((4 - (bodyB64.length % 4)) % 4);
    const json = Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(json);
    if (payload.exp && typeof payload.exp === 'number' && Date.now() > payload.exp) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }
    return NextResponse.json({ ok: true, email: payload.email, roles: payload.roles || [] });
  } catch (error) {
    console.error('GET /api/auth error', error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}


