import { NextResponse } from 'next/server';
import { unifiedExchangeService } from '@/services/unifiedExchangeService';

export const runtime = 'nodejs';

export async function GET(_req: Request, { params }: { params: { currency: string } }) {
  try {
    const rate = await unifiedExchangeService.getRate(params.currency.toUpperCase());
    if (!rate) return NextResponse.json({ message: 'Cotação não encontrada' }, { status: 404 });
    return NextResponse.json({ ...rate, lastUpdated: new Date(rate.lastUpdated).toISOString() });
  } catch (error) {
    console.error('GET /api/rates/[currency] error', error);
    return NextResponse.json({ message: 'Erro ao obter cotação' }, { status: 500 });
  }
}


