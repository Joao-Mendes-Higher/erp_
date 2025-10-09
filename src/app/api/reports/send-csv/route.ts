import { NextResponse } from 'next/server';
import { sendMailViaGraph } from '@/services/graphMailService';

export const runtime = 'nodejs';

interface SendCsvRequestBody {
  csv: string;
  subject?: string;
  to?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SendCsvRequestBody;
    const csv = body?.csv || '';
    const subject = body?.subject || 'Relatório Financeiro - CSV';
    const toEmail = body?.to || process.env.ACCOUNTING_EMAIL;
    const fromEmail = process.env.SENDER_EMAIL;
    const tenantId = process.env.GRAPH_TENANT_ID;
    const clientId = process.env.GRAPH_CLIENT_ID;
    const clientSecret = process.env.GRAPH_CLIENT_SECRET;

    if (!csv || csv.length < 5) {
      return NextResponse.json({ message: 'CSV inválido ou vazio' }, { status: 400 });
    }
    if (!toEmail) {
      return NextResponse.json({ message: 'Destinatário ausente. Configure ACCOUNTING_EMAIL ou envie em to.' }, { status: 400 });
    }
    if (!fromEmail) {
      return NextResponse.json({ message: 'Remetente ausente. Configure SENDER_EMAIL.' }, { status: 500 });
    }
    if (!tenantId || !clientId || !clientSecret) {
      return NextResponse.json({ message: 'Variáveis GRAPH_TENANT_ID/GRAPH_CLIENT_ID/GRAPH_CLIENT_SECRET ausentes' }, { status: 500 });
    }

    const filename = `relatorio-${new Date().toISOString().replace(/[:.]/g, '-')}.csv`;
    const base64 = Buffer.from(csv, 'utf-8').toString('base64');

    await sendMailViaGraph({
      fromEmail,
      toEmail,
      subject,
      bodyText: 'Segue em anexo o relatório em CSV.',
      attachmentBase64: base64,
      attachmentFilename: filename,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('POST /api/reports/send-csv error', error);
    const message = error instanceof Error ? error.message : 'Erro interno ao enviar e-mail';
    return NextResponse.json({ message }, { status: 500 });
  }
}


