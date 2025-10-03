import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';

export const runtime = 'nodejs';

function startOfLocalDay(d: Date): Date {
  const nd = new Date(d);
  nd.setHours(0, 0, 0, 0);
  return nd;
}

function endOfLocalDay(d: Date): Date {
  const nd = new Date(d);
  nd.setHours(24, 0, 0, 0);
  return nd;
}

export async function POST() {
  try {
    const toEmail = process.env.ACCOUNTING_EMAIL;
    const resendApiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.SENDER_EMAIL || 'joao.mendes@higherglobal.com.br';

    if (!toEmail) {
      return NextResponse.json({ message: 'ACCOUNTING_EMAIL não configurado' }, { status: 400 });
    }
    if (!resendApiKey) {
      return NextResponse.json({ message: 'RESEND_API_KEY não configurada' }, { status: 500 });
    }

    const now = new Date();
    const start = startOfLocalDay(now);
    const end = endOfLocalDay(now);

    const db = await getDb();
    const ops = await db
      .collection('operations')
      .find({
        status: 'Concluída',
        date: { $gte: start, $lt: end },
      })
      .sort({ date: 1 })
      .toArray();

    if (!ops || ops.length === 0) {
      return NextResponse.json({ ok: true, message: 'Sem operações concluídas hoje. Nada a enviar.' }, { status: 200 });
    }

    // Monta CSV similar ao FinanceDashboard
    const rows = ops.map((op: any) => {
      const operationValue: number = op.operationValue ?? op.brlValue ?? 0;
      const spreadBRL: number = op.spreadBRL ?? 0;
      const spreadPercent: number = op.spreadPercent ?? 0;
      const lucroBruto = op.receitaBruta ?? (spreadBRL !== undefined ? spreadBRL : (operationValue * spreadPercent));

      const repasse = op.repasse ?? 0;
      const repasseHigherPercent = op.modality === 'Câmbio' ? (repasse <= 40 ? Math.max(0, 100 - repasse) : repasse) : repasse;
      const repasseValor = (lucroBruto || 0) * (repasseHigherPercent / 100);
      const impostosIOF = repasseValor * 0.0038;
      const corretoraPercent = Math.max(0, 100 - repasseHigherPercent);
      const corretoraValor = (lucroBruto || 0) * (corretoraPercent / 100);
      const pisCofins = repasseValor * 0.0465;
      const reportBc = repasseValor * 0.18;
      const receitaLiquida = op.receitaLiquida ?? (repasseValor - (impostosIOF + pisCofins + reportBc));

      const provider = op.modality === 'Câmbio' ? (op.cambioProvider || '') : (op.otcType === 'Indicador' ? (op.otcIndicator || '') : 'Higher');

      return {
        date: new Date(op.date).toISOString(),
        companyName: op.companyName,
        modality: op.modality,
        operationType: op.operationType,
        currency: op.currency,
        currencyValue: Number(op.currencyValue) || 0,
        brlValue: Number(op.brlValue) || 0,
        clientRate: Number(op.clientRate) || 0,
        levelingRate: Number(op.levelingRate) || 0,
        spreadAbsolute: Number(op.spreadPercent) || 0,
        spreadBRL: Number(op.spreadBRL) || 0,
        provider,
        operationValue: Number(operationValue) || 0,
        lucroBruto: Number(lucroBruto) || 0,
        corretoraPercent: Number(corretoraPercent) || 0,
        corretoraValor: Number(corretoraValor) || 0,
        repasseHigherPercent: Number(repasseHigherPercent) || 0,
        repasseHigherValor: Number(repasseValor) || 0,
        impostosIOF: Number(impostosIOF) || 0,
        pisCofins: Number(pisCofins) || 0,
        repasseValor: Number(repasseValor) || 0,
        reportBc: Number(reportBc) || 0,
        receitaLiquida: Number(receitaLiquida) || 0,
      };
    });

    const headerMap: Record<string, string> = {
      date: 'Data',
      companyName: 'Empresa',
      modality: 'Modalidade',
      operationType: 'Tipo de Operação',
      currency: 'Moeda',
      currencyValue: 'Valor (Moeda)',
      brlValue: 'Valor (BRL)',
      clientRate: 'Taxa Cliente',
      levelingRate: 'Taxa Nivela',
      spreadAbsolute: 'Spread Absoluto',
      spreadBRL: 'Spread (BRL)',
      provider: 'Provedor',
      operationValue: 'Valor da Operação',
      lucroBruto: 'Receita Bruta',
      corretoraPercent: '% Taxa Corretora',
      corretoraValor: 'Taxa Corretora (R$)',
      repasseHigherPercent: '% Repasse Higher',
      repasseHigherValor: 'Repasse Higher (R$)',
      impostosIOF: 'IOF',
      pisCofins: 'PIS/COFINS',
      repasseValor: 'Repasse (R$)',
      reportBc: 'Report BC',
      receitaLiquida: 'Receita Líquida',
    };

    const keys = Object.keys(rows[0] as Record<string, any>);
    const order = (ks: string[]) => {
      const kSet = new Set(ks);
      const desired = [
        'date','companyName','modality','operationType','currency','currencyValue','brlValue',
        'clientRate','levelingRate','spreadAbsolute','spreadBRL',
        'provider','operationValue','lucroBruto',
        'corretoraPercent','corretoraValor',
        'repasseHigherPercent','repasseHigherValor',
        'impostosIOF','pisCofins','reportBc','receitaLiquida'
      ];
      return desired.filter(k => kSet.has(k));
    };
    const orderedKeys = order(keys);
    const sep = ';';
    const formatValue = (v: any) => {
      if (v === null || v === undefined) return '';
      if (typeof v === 'number') {
        return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 6 });
      }
      return String(v).replace(/\"/g, '""');
    };
    const esc = (v: any) => `"${formatValue(v)}"`;
    const header = orderedKeys.map(k => headerMap[k] ?? k).join(sep);
    const lines = rows.map(r => orderedKeys.map(k => esc((r as any)[k])).join(sep));
    const csv = [header, ...lines].join('\n');

    const filename = `relatorio-${start.toISOString().slice(0,10)}.csv`;
    const base64 = Buffer.from(csv, 'utf-8').toString('base64');
    const subject = `Relatório CSV - Diário (${start.toLocaleDateString('pt-BR')})`;

    const payload = {
      from: fromEmail,
      to: [toEmail],
      subject,
      text: 'Segue em anexo o relatório diário em CSV.',
      attachments: [
        { filename, content: base64 },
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
    return NextResponse.json({ ok: true, id: data?.id || null, sent: rows.length });
  } catch (error) {
    console.error('POST /api/reports/dispatch-daily error', error);
    return NextResponse.json({ message: 'Erro interno' }, { status: 500 });
  }
}


