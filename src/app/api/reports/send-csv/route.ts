import { NextResponse } from 'next/server';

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
    const fromEmail = process.env.SENDER_EMAIL || 'no-reply@higher.local';
    const resendApiKey = process.env.RESEND_API_KEY;

    if (!csv || csv.length < 5) {
      return NextResponse.json({ message: 'CSV inválido ou vazio' }, { status: 400 });
    }
    if (!toEmail) {
      return NextResponse.json({ message: 'Destinatário ausente. Configure ACCOUNTING_EMAIL ou envie em to.' }, { status: 400 });
    }
    if (!resendApiKey) {
      return NextResponse.json({ message: 'RESEND_API_KEY não configurada no ambiente' }, { status: 500 });
    }

    const filename = `relatorio-${new Date().toISOString().replace(/[:.]/g, '-')}.csv`;
    const base64 = Buffer.from(csv, 'utf-8').toString('base64');

    const payload = {
      from: fromEmail,
      to: [toEmail],
      subject,
      text: 'Segue em anexo o relatório em CSV.',
      attachments: [
        {
          filename,
          content: base64,
        },
      ],
    } as const;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json({ message: 'Falha ao enviar e-mail', detail: errText }, { status: 502 });
    }

    const data = await res.json();
    return NextResponse.json({ ok: true, id: data?.id || null });
  } catch (error) {
    console.error('POST /api/reports/send-csv error', error);
    return NextResponse.json({ message: 'Erro interno ao enviar e-mail' }, { status: 500 });
  }
}


