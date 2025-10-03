
"use client";

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from '@/components/ui/badge';
import type { Operation } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { getOperations, updateOperation } from '@/services/operationService';


const statusVariantMap: { [key: string]: "default" | "secondary" | "outline" | "destructive" } = {
  'Enviada': 'outline',
  'Concluída': 'default',
  'Stand by': 'secondary',
};

export default function FinanceDashboard() {
  const [operations, setOperations] = useState<Operation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  
  const fetchOperations = async () => {
    setIsLoading(true);
    try {
      const ops = await getOperations();
      setOperations(ops);
    } catch (error) {
      console.error("Error fetching operations: ", error);
      toast({ variant: 'destructive', title: 'Erro ao buscar operações', description: 'Não foi possível carregar os dados do banco de dados.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOperations();
  }, []);

  // Cálculo de modal agora é automático no registro da operação

  const round = (n: number | undefined, decimals: number): number => {
    if (n === undefined || isNaN(n)) return 0;
    const factor = Math.pow(10, decimals);
    return Math.round(n * factor) / factor;
  };

  const inferRepasseHigherPercent = (op: Operation): number => {
    // Aplicar inferência SOMENTE para operações de Câmbio
    if (op.modality === 'Câmbio') {
      // Dados antigos: % da corretora (30, 25, 0...). Dados novos: % Higher (70, 75, 100...)
      const p = op.repasse ?? 0;
      return p <= 40 ? Math.max(0, 100 - p) : p;
    }
    // Para OTC, usar exatamente o valor salvo (OTC Nativa já salva 100% no formulário)
    return op.repasse ?? 0;
  };

  const buildModalCalcData = (op: Operation) => {
    const operationValue = op.operationValue ?? op.brlValue;
    const lucroBruto = op.receitaBruta ?? (op.spreadBRL !== undefined
      ? op.spreadBRL
      : (operationValue * (op.spreadPercent ?? 0)));
    // IOF não compõe o abatimento da Receita Líquida do modal
    // Tributos calculados sobre o Repasse Higher (base de receita da Higher)
    // Repasse Higher (%)
    const repassePercent = inferRepasseHigherPercent(op);
    const repasseValor = lucroBruto * (repassePercent / 100); // Repasse Higher (R$)
    const impostosIOF = repasseValor * 0.0038;
    const corretoraPercent = Math.max(0, 100 - repassePercent);
    const corretoraValor = lucroBruto * (corretoraPercent / 100);
    const pisCofins = repasseValor * 0.0465;
    const reportBc = repasseValor * 0.18;
    // Receita Líquida: Repasse Higher - IOF - PIS/COFINS - Report BC
    const receitaLiquida = op.receitaLiquida ?? (repasseValor - (impostosIOF + pisCofins + reportBc));

    // Provedor unificado: Câmbio -> cambioProvider; OTC Indicador -> otcIndicator; OTC Nativa Higher -> "Higher"
    const provider = op.modality === 'Câmbio'
      ? (op.cambioProvider || '')
      : (op.otcType === 'Indicador' ? (op.otcIndicator || '') : 'Higher');

    return {
      id: op.id,
      date: op.date instanceof Date ? op.date.toISOString() : new Date(op.date).toISOString(),
      companyName: op.companyName,
      modality: op.modality,
      operationType: op.operationType,
      currency: op.currency,
      currencyValue: round(op.currencyValue, 6),
      brlValue: round(op.brlValue, 2),
      clientRate: round(op.clientRate, 4),
      levelingRate: round(op.levelingRate, 4),
      spreadAbsolute: round(op.spreadPercent, 6),
      spreadBRL: round(op.spreadBRL, 2),
      cambioProvider: op.cambioProvider,
      provider,
      repasseHigherPercent: round(repassePercent, 2),
      repasseHigherValor: round(repasseValor, 2),
      corretoraPercent: round(corretoraPercent, 2),
      corretoraValor: round(corretoraValor, 2),
      operationValue: round(operationValue, 2),
      lucroBruto: round(lucroBruto, 2),
      impostosIOF: round(impostosIOF, 2),
      pisCofins: round(pisCofins, 2),
      repasseValor: round(repasseValor, 2),
      reportBc: round(reportBc, 2),
      receitaLiquida: round(receitaLiquida, 2),
    };
  };

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Conversão simples para Latin-1 (ISO-8859-1): caracteres fora da faixa 0-255 viram '?'
  const stringToLatin1Bytes = (input: string): Uint8Array => {
    const bytes = new Uint8Array(input.length);
    for (let i = 0; i < input.length; i++) {
      const code = input.charCodeAt(i);
      bytes[i] = code <= 0xFF ? code : 0x3F; // '?'
    }
    return bytes;
  };

  const downloadBinary = (filename: string, bytes: Uint8Array, mime: string) => {
    const ab = new ArrayBuffer(bytes.length);
    const view = new Uint8Array(ab);
    view.set(bytes);
    const blob = new Blob([ab], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Exportações individuais removidas (apenas em lote)

  // Exportações em lote (somente operações concluídas)
  const buildAllModalData = (): ReturnType<typeof buildModalCalcData>[] => {
    const modalOps = operations.filter(o => o.status === 'Concluída');
    return modalOps.map(buildModalCalcData);
  };

  const handleExportAllJson = () => {
    const data = buildAllModalData();
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    downloadFile(`modais-calculo-${ts}.json`, JSON.stringify(data, null, 2), 'application/json');
  };

  const handleExportAllCsv = () => {
    const rows = buildAllModalData();
    if (rows.length === 0) return;
    // Mapeia chaves -> rótulos PT-BR e remove ID
    const headerMap: Record<string, string> = {
      // id: 'ID', // removido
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
      repasseHigherPercent: '% Repasse Higher',
      repasseHigherValor: 'Repasse Higher (R$)',
      corretoraPercent: '% Taxa Corretora',
      corretoraValor: 'Taxa Corretora (R$)',
      operationValue: 'Valor da Operação',
      lucroBruto: 'Receita Bruta',
      impostosIOF: 'IOF',
      pisCofins: 'PIS/COFINS',
      repasseValor: 'Repasse (R$)',
      reportBc: 'Report BC',
      receitaLiquida: 'Receita Líquida',
    };
    const allKeys = Object.keys(rows[0] as Record<string, any>);
    // Remove campos indesejados e coluna duplicada repassePercent
    const keys = allKeys.filter(k => !['id', 'cambioProvider', 'repassePercent'].includes(k));
    const sep = ';';
    const formatValue = (v: any) => {
      if (v === null || v === undefined) return '';
      if (typeof v === 'number') {
        // Formata em pt-BR, com vírgula como separador decimal
        return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 6 });
      }
      return String(v).replace(/\"/g, '""');
    };
    const esc = (v: any) => `"${formatValue(v)}"`;

    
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
    const header = orderedKeys.map(k => headerMap[k] ?? k).join(sep);
    const lines = rows.map(r => orderedKeys.map(k => esc((r as any)[k])).join(sep));
    const csv = [header, ...lines].join('\n');
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    const bytes = stringToLatin1Bytes(csv);
    downloadBinary(`modais-calculo-${ts}.csv`, bytes, 'text/csv;charset=ISO-8859-1');
  };

  const handleSendCsvToAccounting = async () => {
    const rows = buildAllModalData();
    if (rows.length === 0) {
      toast({ title: 'Sem dados', description: 'Não há operações concluídas para enviar.' });
      return;
    }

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
      repasseHigherPercent: '% Repasse Higher',
      repasseHigherValor: 'Repasse Higher (R$)',
      corretoraPercent: '% Taxa Corretora',
      corretoraValor: 'Taxa Corretora (R$)',
      operationValue: 'Valor da Operação',
      lucroBruto: 'Receita Bruta',
      impostosIOF: 'IOF',
      pisCofins: 'PIS/COFINS',
      repasseValor: 'Repasse (R$)',
      reportBc: 'Report BC',
      receitaLiquida: 'Receita Líquida',
    };

    const allKeys = Object.keys(rows[0] as Record<string, any>);
    const keys = allKeys.filter(k => !['id', 'cambioProvider', 'repassePercent'].includes(k));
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

    try {
      const res = await fetch('/api/reports/send-csv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv, subject: 'Relatório CSV - Financeiro' })
      });
      if (!res.ok) {
        const detail = await res.json().catch(() => ({}));
        toast({ variant: 'destructive', title: 'Falha ao enviar', description: (detail as any)?.message || 'Erro ao enviar e-mail.' });
        return;
      }
      toast({ title: 'Enviado!', description: 'CSV enviado à contabilidade com sucesso.' });
    } catch (e) {
      toast({ variant: 'destructive', title: 'Erro ao enviar', description: 'Verifique sua conexão e tente novamente.' });
    }
  };

  const handleExportAllPdf = () => {
    const rows = buildAllModalData();
    const w = window.open('', '_blank');
    if (!w) return;
    const style = `
      <style>
        body { font-family: Arial, sans-serif; margin: 24px; }
        h1 { font-size: 18px; margin: 0 0 12px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #ddd; padding: 6px 8px; text-align: left; }
        th { background: #f3f4f6; }
        .muted { color: #666; font-size: 11px; margin-bottom: 16px; }
      </style>
    `;
    const header = `
      <h1>Relatório de Cálculos do Modal</h1>
      <div class="muted">Gerado em ${new Date().toLocaleString('pt-BR')}</div>
    `;
    const toBRL = (n: number) => (n ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const toStr = (v: any) => v === undefined || v === null ? '' : String(v);
    const tableHead = `
      <tr>
        <th>Data</th>
        <th>Empresa</th>
        <th>Moeda</th>
        <th>Valor (Moeda)</th>
        <th>Valor (BRL)</th>
        <th>Spread Absoluto</th>
        <th>Spread (BRL)</th>
        <th>Provedor</th>
        <th>Valor da Operação</th>
        <th>Receita Bruta</th>
        <th>% Taxa Corretora</th>
        <th>Taxa Corretora (R$)</th>
        <th>% Repasse Higher</th>
        <th>Repasse Higher (R$)</th>
        <th>IOF</th>
        <th>PIS/COFINS</th>
        <th>Report BC</th>
        <th>Receita Líquida</th>
      </tr>
    `;
    const tableRows = rows.map(r => `
      <tr>
        <td>${new Date(r.date).toLocaleString('pt-BR')}</td>
        <td>${toStr(r.companyName)}</td>
        <td>${toStr(r.currency)}</td>
        <td>${toStr(r.currencyValue)}</td>
        <td>${toBRL(r.brlValue)}</td>
        <td>${toStr(r.spreadAbsolute)}</td>
        <td>${toBRL(r.spreadBRL)}</td>
        <td>${toStr(r.provider)}</td>
        <td>${toBRL(r.operationValue)}</td>
        <td>${toBRL(r.lucroBruto)}</td>
        <td>${toStr(r.corretoraPercent ?? (r.repasseHigherPercent != null ? (100 - r.repasseHigherPercent) : ''))}%</td>
        <td>${toBRL(r.corretoraValor ?? 0)}</td>
        <td>${toStr(r.repasseHigherPercent)}%</td>
        <td>${toBRL(r.repasseHigherValor ?? r.repasseValor)}</td>
        <td>${toBRL(r.impostosIOF)}</td>
        <td>${toBRL(r.pisCofins)}</td>
        <td>${toBRL(r.reportBc)}</td>
        <td>${toBRL(r.receitaLiquida)}</td>
      </tr>
    `).join('');
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"/>${style}</head><body>${header}<table><thead>${tableHead}</thead><tbody>${tableRows}</tbody></table></body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };
  
  const pendingOperations = operations.filter(op => op.status === 'Concluída');

  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle>Operações Pendentes</CardTitle>
              <CardDescription>Operações recebidas do setor Operacional aguardando processamento.</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={handleExportAllJson}>Exportar JSON</Button>
              <Button variant="secondary" size="sm" onClick={handleExportAllCsv}>Exportar CSV</Button>
              <Button variant="secondary" size="sm" onClick={handleExportAllPdf}>Exportar PDF</Button>
              <Button variant="default" size="sm" onClick={handleSendCsvToAccounting}>Enviar à Contabilidade</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {pendingOperations.length > 0 ? pendingOperations.map((op) => (
                <AccordionItem value={op.id} key={op.id}>
                  <AccordionTrigger>
                      <div className="flex items-center justify-between w-full pr-4">
                        <div className="flex items-center gap-4 text-left">
                            <span className="font-semibold">{op.companyName}</span>
                            <Badge variant="outline">{op.modality}</Badge>
                            <Badge variant={statusVariantMap[op.status] || 'default'} className="capitalize">{op.status}</Badge>
                        </div>
                      </div>
                  </AccordionTrigger>
                  <AccordionContent>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-md">
                          <div><p className="text-sm text-muted-foreground">Data</p><p>{new Date(op.date).toLocaleDateString('pt-BR')}</p></div>
                          <div><p className="text-sm text-muted-foreground">Tipo</p><p className="capitalize">{op.operationType}</p></div>
                          <div><p className="text-sm text-muted-foreground">Valor ({op.currency})</p><p>{op.currencyValue != null ? op.currencyValue.toLocaleString('pt-BR') : '-'}</p></div>
                           <div>                   
                             <p className="text-sm text-muted-foreground">Valor (BRL)</p>
                             <p>{(() => {
                               const byClientRate = op.operationValue ?? (op.clientRate ? Math.round((op.currencyValue * op.clientRate) * 100) / 100 : undefined);
                               return byClientRate != null ? byClientRate.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '-';
                             })()}</p>
                           </div>
                          <div><p className="text-sm text-muted-foreground">Taxa Cliente</p><p>{op.clientRate ?? '-'}</p></div>
                          <div><p className="text-sm text-muted-foreground">Taxa Nivela</p><p>{op.levelingRate ?? '-'}</p></div>
                          <div><p className="text-sm text-muted-foreground">Spread Absoluto</p><p>{op.spreadPercent != null ? op.spreadPercent.toFixed(4) : '-'}</p></div>
                          <div><p className="text-sm text-muted-foreground">Spread BRL</p><p>{op.spreadBRL != null ? op.spreadBRL.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '-'}</p></div>
                          {op.modality === 'Câmbio' && <div><p className="text-sm text-muted-foreground">Provedor Câmbio</p><p>{op.cambioProvider}</p></div>}
                          {op.modality === 'OTC' && op.otcType === 'Indicador' && <div><p className="text-sm text-muted-foreground">Indicador OTC</p><p>{op.otcIndicator}</p></div>}
                          {op.modality === 'OTC' && <div><p className="text-sm text-muted-foreground">Tipo OTC</p><p>{op.otcType}</p></div>}
                      </div>
                       {(() => {
                           if (op.status !== 'Concluída') return null;
                          // Fallbacks para registros antigos sem campos calculados
                          const operationValue = op.operationValue ?? op.brlValue;
                          const lucroBruto = op.receitaBruta ?? (op.spreadBRL !== undefined
                            ? op.spreadBRL
                            : (operationValue !== undefined && op.spreadPercent !== undefined
                              ? operationValue * op.spreadPercent
                              : undefined));
                          const repassePercent = inferRepasseHigherPercent(op); // Repasse Higher (%)
                          const repasseValor = lucroBruto !== undefined ? lucroBruto * (repassePercent / 100) : undefined; // Repasse Higher (R$)
                          const impostosIOF = repasseValor !== undefined ? repasseValor * 0.0038 : undefined;
                          const corretoraPercent = repassePercent !== undefined ? Math.max(0, 100 - repassePercent) : undefined;
                          const corretoraValor = lucroBruto !== undefined && corretoraPercent !== undefined ? lucroBruto * (corretoraPercent / 100) : undefined;
                          const pisCofins = repasseValor !== undefined ? repasseValor * 0.0465 : undefined;
                          const reportBc = repasseValor !== undefined ? repasseValor * 0.18 : undefined;
                          // Receita Líquida: Repasse Higher - IOF - PIS/COFINS - Report BC
                          const receitaLiquidaCalc = repasseValor !== undefined && impostosIOF !== undefined && pisCofins !== undefined && reportBc !== undefined
                            ? (repasseValor - (impostosIOF + pisCofins + reportBc))
                            : undefined;

                          const receitaBrutaDisplay = op.receitaBruta ?? lucroBruto;
                          const receitaLiquidaDisplay = op.receitaLiquida ?? receitaLiquidaCalc;

                          if (operationValue === undefined) return null;
                          return (
                          <div className="mt-4 pt-4 border-t">
                            <div className="px-4 mb-2">
                              <h4 className="font-semibold">Detalhes do Modal</h4>
                            </div>
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-4 bg-muted/50 rounded-md">
                            <div>
                              <p className="text-sm text-muted-foreground">Valor da Operação (BRL)</p>
                              <p>{operationValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                              <p className="text-sm text-muted-foreground mt-3">Receita Bruta</p>
                              <p>{(receitaBrutaDisplay ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Taxa Corretora</p>
                              <p>{(corretoraPercent ?? 0)}%</p>
                              <p className="text-sm text-muted-foreground mt-3">Taxa Corretora (R$)</p>
                              <p>{(corretoraValor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Repasse Higher %</p>
                              <p>{repassePercent}%</p>
                              <p className="text-sm text-muted-foreground mt-3">Repasse Higher (R$)</p>
                              <p>{(repasseValor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Receita Líquida</p>
                              <p>{(receitaLiquidaDisplay ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                            </div>
                          </div>
                          </div>
                          );
                       })()}
                  </AccordionContent>
                </AccordionItem>
              )) : (
                 <div className="text-center py-12 text-muted-foreground">
                    <p>Nenhuma operação pendente no momento.</p>
                 </div>
              )}
            </Accordion>
          )}
        </CardContent>
      </Card>
      

    </div>
  );
}
