import { NextResponse } from 'next/server';
import { unifiedExchangeService } from '@/services/unifiedExchangeService';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const strategyParam = searchParams.get('strategy') as
      | 'binance_first'
      | 'bacen_first'
      | 'parallel'
      | 'fallback_only'
      | null;

    const ratesMap = await unifiedExchangeService.getAllRates(strategyParam ?? undefined);
    const ratesArray = Array.from(ratesMap.values()).map((r) => ({
      ...r,
      lastUpdated: new Date(r.lastUpdated).toISOString(),
    }));

    return NextResponse.json(ratesArray);
  } catch (error) {
    console.error('GET /api/rates error', error);
    return NextResponse.json({ message: 'Erro ao obter cotações' }, { status: 500 });
  }
}


