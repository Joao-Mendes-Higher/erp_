import { NextResponse } from 'next/server';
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
  const { fees } = await request.json() as { fees: Array<{ name: string; feePercent: number }> };
  await db.collection('settings').updateOne({ _id: 'bank_broker_fees' as any }, { $set: { fees } }, { upsert: true });
  return NextResponse.json({ ok: true });
}


