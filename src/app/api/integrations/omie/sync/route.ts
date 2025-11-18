import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  erpClientSchema,
  erpMonthlyVolumeSchema,
  erpOpportunitySchema,
} from '@/types/omie.types';
import { omieService } from '@/services/omieService';

export const runtime = 'nodejs';

const payloadSchema = z
  .object({
    clients: z.array(erpClientSchema).optional(),
    opportunities: z.array(erpOpportunitySchema).optional(),
    monthlyVolumes: z.array(erpMonthlyVolumeSchema).optional(),
  })
  .refine(
    (data) => (data.clients?.length ?? 0) + (data.opportunities?.length ?? 0) + (data.monthlyVolumes?.length ?? 0) > 0,
    'Informe pelo menos um conjunto de dados para sincronizar.',
  );

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = payloadSchema.parse(json);

    const reports = [];

    if (payload.clients?.length) {
      const report = await omieService.syncClients(payload.clients);
      reports.push({ type: 'clients', report });
    }

    if (payload.opportunities?.length) {
      const report = await omieService.syncOpportunities(payload.opportunities);
      reports.push({ type: 'opportunities', report });
    }

    if (payload.monthlyVolumes?.length) {
      const report = await omieService.syncMonthlyVolumes(payload.monthlyVolumes);
      reports.push({ type: 'monthlyVolumes', report });
    }

    return NextResponse.json({
      message: 'Sincronização com Omie concluída',
      reports,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          message: 'Payload inválido',
          issues: error.issues,
        },
        { status: 400 },
      );
    }

    console.error('[Omie] Erro ao sincronizar dados', error);
    return NextResponse.json(
      {
        message: 'Erro ao sincronizar dados com Omie',
      },
      { status: 500 },
    );
  }
}


