import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createHmac } from 'crypto';
import { getDb } from '@/lib/mongodb';

export const runtime = 'nodejs';

export async function GET() {
  const db = await getDb();
  const doc = await db.collection('settings').findOne({ _id: 'bank_broker_fees' as any });
  const fees = doc?.fees || [];
  return NextResponse.json({ fees });
}

export async function POST(request: Request) {
  const db = await getDb();
  const c = await cookies();
  const token = c.get('auth_token')?.value || '';
  const parts = token.split('.');
  if (parts.length !== 3) return NextResponse.json({ ok: false, message: 'Não autorizado' }, { status: 401 });
  const signedData = `${parts[0]}.${parts[1]}`;
  const expected = createHmac('sha256', process.env.JWT_SECRET || 'dev-secret-change-me').update(signedData).digest('base64url');
  if (expected !== parts[2]) return NextResponse.json({ ok: false, message: 'Não autorizado' }, { status: 401 });
  const bodyB64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const padded = bodyB64 + '='.repeat((4 - (bodyB64.length % 4)) % 4);
  const jsonPayload = Buffer.from(padded, 'base64').toString('utf8');
  const payload = JSON.parse(jsonPayload);
  const roles: string[] = payload.roles || [];
  const canMutate = roles.includes('admin') || roles.includes('operacional');
  if (!canMutate) return NextResponse.json({ ok: false, message: 'Permissão negada' }, { status: 403 });
  const { fees } = await request.json() as { fees: Array<{ name: string; feePercent: number }> };
  await db.collection('settings').updateOne({ _id: 'bank_broker_fees' as any }, { $set: { fees } }, { upsert: true });
  return NextResponse.json({ ok: true });
}
