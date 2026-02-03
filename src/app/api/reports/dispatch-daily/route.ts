import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { sendMailViaGraph } from '@/services/graphMailService';
import * as XLSX from 'xlsx';
import { format as formatDate } from 'date-fns';
import type { Operation } from '@/lib/types';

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

function inferRepasseHigherPercent(op: Operation): number {
  if (op.modality === 'Câmbio') {
    const p = op.repasse ?? 0;
    return p <= 40 ? Math.max(0, 100 - p) : p;
  }
  if (op.modality === 'OTC' && op.otcType === 'Indicador') {
    const indicadorPercent = op.repasse ?? 0;
    return Math.max(0, 100 - indicadorPercent);
  }
  return op.repasse ?? 0;
}

function calcPixProviderFeeBRL(op: Operation): number {
  const type = op.pixProviderFeeType;
  const value = Number(op.pixProviderFeeValue ?? 0);
  if (!type || !value || value <= 0) return 0;
  if (type === 'fixed') return value;
  const base = Number(op.faturamento ?? op.operationValue ?? op.brlValue ?? 0);
  return base * (value / 100);
}

function getTipoNI(doc: string): number {
  const cleanDoc = doc.replace(/\D/g, '');
  if (cleanDoc.length === 11) return 1;
  if (cleanDoc.length === 14 || cleanDoc.length === 13) return 2;
  return 3;
}

function getOperationCode(type: string): string {
  return 'I';
}

function getRegistro(type: string): string {
  return type === 'entrada' ? '0110' : '0120';
}

export async function POST(request?: Request) {
  try {
    let debug = false;
    let variant = 'daily';
    let searchParams: URLSearchParams | null = null;
    try {
      if (request) {
        const url = new URL(request.url);
        searchParams = url.searchParams;
        debug = searchParams.get('debug') === 'true';
        variant = searchParams.get('variant') || 'daily';
      }
    } catch {
      debug = false;
      variant = 'daily';
      searchParams = null;
    }

    const toEmail = process.env.ACCOUNTING_EMAIL;
    const tenantId = process.env.GRAPH_TENANT_ID;
    const clientId = process.env.GRAPH_CLIENT_ID;
    const clientSecret = process.env.GRAPH_CLIENT_SECRET;
    const fromEmail = process.env.SENDER_EMAIL || 'joao.mendes@higherglobal.com.br';

    if (!toEmail) {
      return NextResponse.json({ message: 'ACCOUNTING_EMAIL não configurado' }, { status: 400 });
    }
    if (!tenantId || !clientId || !clientSecret) {
      return NextResponse.json({ message: 'Variáveis GRAPH_TENANT_ID/GRAPH_CLIENT_ID/GRAPH_CLIENT_SECRET ausentes' }, { status: 500 });
    }

    const db = await getDb();

    if (variant === 'in1888-monthly') {
      const now = new Date();
      let year = now.getFullYear();
      let monthIndex = now.getMonth() - 1;
      if (searchParams) {
        const yearParam = searchParams.get('year');
        const monthParam = searchParams.get('month');
        if (yearParam && monthParam) {
          const y = Number(yearParam);
          const m = Number(monthParam);
          if (Number.isFinite(y) && Number.isFinite(m) && m >= 1 && m <= 12) {
            year = y;
            monthIndex = m - 1;
          }
        }
      }
      if (monthIndex < 0) {
        monthIndex = 11;
        year -= 1;
      }

      const start = new Date(year, monthIndex, 1);
      start.setHours(0, 0, 0, 0);
      const end = new Date(year, monthIndex + 1, 1);
      end.setHours(0, 0, 0, 0);

      console.log(`[DispatchDaily] Gerando IN1888 mensal para ${year}-${String(monthIndex + 1).padStart(2, '0')} entre ${start.toISOString()} e ${end.toISOString()}`);

      const fiatCurrencies = ['BRL', 'USD', 'EUR', 'GBP'];
      const ops = await db
        .collection('operations')
        .find({
          status: 'Concluída',
          date: { $gte: start, $lt: end },
          currency: { $nin: fiatCurrencies },
        })
        .sort({ date: 1 })
        .toArray();

      console.log(`[DispatchDaily] Encontradas ${ops.length} operações concluídas com cripto no período`);

      if (!ops || ops.length === 0) {
        const resp = { ok: true, message: 'Sem operações com cripto concluídas no período. Nada a enviar.', start, end, year, month: monthIndex + 1 };
        console.log(`[DispatchDaily] ${resp.message}`);
        return NextResponse.json(debug ? resp : { ok: true, message: resp.message }, { status: 200 });
      }

      const data = ops.map((op: any) => {
        const opDate = op.date instanceof Date ? op.date : new Date(op.date as any);
        const dateStr = formatDate(opDate, 'dd/MM/yyyy');
        const operationValue = op.operationValue ?? op.brlValue ?? (op.currencyValue && op.clientRate ? op.currencyValue * op.clientRate : 0);
        const lucroBruto = op.receitaBruta ?? (op.spreadBRL !== undefined ? op.spreadBRL : (operationValue * (op.spreadPercent ?? 0)));
        const repasseHigherPercent = inferRepasseHigherPercent(op as Operation);
        const repasseValor = (lucroBruto || 0) * (repasseHigherPercent / 100);
        const impostosIOF = repasseValor * 0.0038;
        const pisCofins = repasseValor * 0.0465;
        const reportBc = repasseValor * 0.18;
        const pixProviderFeeBRL = calcPixProviderFeeBRL(op as Operation);
        const receitaLiquidaTotal = op.receitaLiquida ?? (repasseValor - (impostosIOF + pisCofins + reportBc + pixProviderFeeBRL));
        const doc = op.cnpj || '';
        return {
          'Data': dateStr,
          'Empresa': op.companyName,
          'CNPJ/CPF': doc,
          'Tipo de NI': getTipoNI(doc),
          'Registro': getRegistro(op.operationType),
          'Código da Operação': getOperationCode(op.operationType),
          'País': 'BR',
          'Banco/Corretora': op.bank,
          'Fluxo': op.flow,
          'Moeda': op.currency,
          'Taxa Cliente': op.clientRate,
          'Taxa Nivela': op.levelingRate,
          'Spread (BRL)': op.spreadBRL,
          'Valor (Moeda)': op.currencyValue,
          'Valor Operação': (op.brlValue || 0) - (op.spreadBRL || 0),
          'Receita Liquida': receitaLiquidaTotal,
          'Carteira': op.customerWalletAddress,
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'IN1888');
      const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' }) as Buffer;
      const base64 = Buffer.from(wbout).toString('base64');

      const monthText = String(monthIndex + 1).padStart(2, '0');
      const filename = `in1888-export-${year}-${monthText}.xlsx`;
      const subject = `Exportação IN1888 - ${monthText}/${year}`;

      console.log(`[DispatchDaily] Enviando IN1888 mensal para ${toEmail} com ${data.length} operações`);

      await sendMailViaGraph({
        fromEmail,
        toEmail,
        subject,
        bodyText: 'Segue em anexo o arquivo IN1888 mensal.',
        attachmentBase64: base64,
        attachmentFilename: filename,
      });

      console.log(`[DispatchDaily] IN1888 mensal enviado com sucesso. Assunto: ${subject}`);

      const resp = { ok: true, sent: data.length, toEmail, subject, start, end, year, month: monthIndex + 1 };
      return NextResponse.json(debug ? resp : { ok: true, sent: data.length });
    }

    const now = new Date();
    const start = startOfLocalDay(now);
    const end = endOfLocalDay(now);

    console.log(`[DispatchDaily] Buscando operações entre ${start.toISOString()} e ${end.toISOString()}`);

    const ops = await db
      .collection('operations')
      .find({
        status: 'Concluída',
        date: { $gte: start, $lt: end },
      })
      .sort({ date: 1 })
      .toArray();

    console.log(`[DispatchDaily] Encontradas ${ops.length} operações concluídas hoje`);

    if (!ops || ops.length === 0) {
      const resp = { ok: true, message: 'Sem operações concluídas hoje. Nada a enviar.', start, end };
      console.log(`[DispatchDaily] ${resp.message}`);
      return NextResponse.json(debug ? resp : { ok: true, message: resp.message }, { status: 200 });
    }

    const rows = ops.map((op: any) => {
      const operationValue: number = op.operationValue ?? op.brlValue ?? 0;
      const spreadBRL: number = op.spreadBRL ?? 0;
      const spreadPercent: number = op.spreadPercent ?? 0;
      const lucroBruto = op.receitaBruta ?? (spreadBRL !== undefined ? spreadBRL : (operationValue * spreadPercent));

      const repasse = op.repasse ?? 0;
      let repasseHigherPercent = 0;
      if (op.modality === 'Câmbio') {
        repasseHigherPercent = repasse <= 40 ? Math.max(0, 100 - repasse) : repasse;
      } else if (op.modality === 'OTC' && op.otcType === 'Indicador') {
        repasseHigherPercent = Math.max(0, 100 - repasse);
      } else {
        repasseHigherPercent = repasse;
      }
      const repasseValor = (lucroBruto || 0) * (repasseHigherPercent / 100);
      const impostosIOF = repasseValor * 0.0038;
      const corretoraPercent = Math.max(0, 100 - repasseHigherPercent);
      const corretoraValor = (lucroBruto || 0) * (corretoraPercent / 100);
      const pisCofins = repasseValor * 0.0465;
      const reportBc = repasseValor * 0.18;
      const receitaLiquidaTotal = op.receitaLiquida ?? (repasseValor - (impostosIOF + pisCofins + reportBc));
      let repasseIndicadorPercent = 0;
      let repasseIndicadorValor = 0;
      let receitaLiquidaFinal = receitaLiquidaTotal;
      if (op.modality === 'OTC' && op.otcType === 'Indicador') {
        repasseIndicadorPercent = repasse;
        repasseIndicadorValor = receitaLiquidaTotal * (repasseIndicadorPercent / 100);
        receitaLiquidaFinal = receitaLiquidaTotal - repasseIndicadorValor;
      }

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
        repasseIndicadorPercent: Number(repasseIndicadorPercent) || 0,
        repasseIndicadorValor: Number(repasseIndicadorValor) || 0,
        lucroBruto: Number(lucroBruto) || 0,
        corretoraPercent: Number(corretoraPercent) || 0,
        corretoraValor: Number(corretoraValor) || 0,
        repasseHigherPercent: Number(repasseHigherPercent) || 0,
        repasseHigherValor: Number(repasseValor) || 0,
        impostosIOF: Number(impostosIOF) || 0,
        pisCofins: Number(pisCofins) || 0,
        repasseValor: Number(repasseValor) || 0,
        reportBc: Number(reportBc) || 0,
        receitaLiquida: Number(receitaLiquidaFinal) || 0,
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

    console.log(`[DispatchDaily] Enviando e-mail para ${toEmail} com ${rows.length} operações`);
    
    await sendMailViaGraph({
      fromEmail,
      toEmail,
      subject,
      bodyText: 'Segue em anexo o relatório diário em CSV.',
      attachmentBase64: base64,
      attachmentFilename: filename,
    });

    console.log(`[DispatchDaily] E-mail enviado com sucesso! Assunto: ${subject}`);
    
    const resp = { ok: true, sent: rows.length, toEmail, subject, start, end };
    return NextResponse.json(debug ? resp : { ok: true, sent: rows.length });
  } catch (error) {
    console.error('POST /api/reports/dispatch-daily error', error);
    return NextResponse.json({ message: 'Erro interno' }, { status: 500 });
  }
}


