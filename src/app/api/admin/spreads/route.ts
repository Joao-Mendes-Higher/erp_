import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';

export const runtime = 'nodejs';

export async function GET() {
  const db = await getDb();
  const doc = await db.collection('settings').findOne({ _id: 'min_spreads' });
  const spreads = doc?.spreads || [
    { currency: 'USD', minSpread: 0 },
    { currency: 'EUR', minSpread: 0 },
    { currency: 'AED', minSpread: 0 },
    { currency: 'BTC', minSpread: 0 },
    { currency: 'TRX', minSpread: 0 },
    { currency: 'USDT', minSpread: 0 },
  ];
  return NextResponse.json({ spreads });
}

export async function POST(request: Request) {
  const db = await getDb();
  const { spreads } = await request.json();
  await db.collection('settings').updateOne({ _id: 'min_spreads' }, { $set: { spreads } }, { upsert: true });
  return NextResponse.json({ ok: true });
}


