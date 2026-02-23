
"use client";

import { useState, useEffect, useMemo } from 'react';
import { Loader2, TrendingUp, TrendingDown, BarChart2, Coins, Receipt, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { subDays, startOfDay, startOfMonth, endOfMonth, format as formatDate, isBefore, isAfter } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Operation } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { getOperations, updateOperation } from '@/services/operationService';
import MetricCard from '@/components/metric-card';
import { ModalCalculator } from '@/components/finance/modal-calculator';
import * as XLSX from 'xlsx';

const statusVariantMap: { [key: string]: "default" | "secondary" | "outline" | "destructive" } = {
  'Enviada': 'outline',
  'Concluída': 'default',
  'Stand by': 'secondary',
};

// Alíquotas individuais de impostos
const TAX_RATES = {
  irpj: 0.048,
  csll: 0.0288,
  iss: 0.05,
  pis: 0.0065,
  cofins: 0.03,
  iof: 0.0038,
};

function calcTaxes(base: number, modality: string) {
  const irpj = base * TAX_RATES.irpj;
  const csll = base * TAX_RATES.csll;
  const iss = base * TAX_RATES.iss;
  const pis = base * TAX_RATES.pis;
  const cofins = base * TAX_RATES.cofins;
  const iof = modality === 'Câmbio' ? base * TAX_RATES.iof : 0;
  const total = irpj + csll + iss + pis + cofins + iof;
  return { irpj, csll, iss, pis, cofins, iof, total };
}

export default function FinanceDashboard() {
  const [operations, setOperations] = useState<Operation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feesMap, setFeesMap] = useState<Map<string, number>>(new Map());
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>(() => {
    const to = startOfDay(new Date());
    const from = startOfDay(subDays(to, 29));
    return { from, to };
  });

  const [selectedOperation, setSelectedOperation] = useState<Operation | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const { toast } = useToast();

  const [selectedOp, setSelectedOp] = useState<Operation | null>(null);
  const [isCalcOpen, setIsCalcOpen] = useState(false);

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

  const filteredOperationsFinance = useMemo(() => {
    return operations.filter((op) => {
      if (!op.date) return false;
      const opDate = startOfDay(op.date instanceof Date ? op.date : new Date(op.date));
      return !isBefore(opDate, dateRange.from) && !isAfter(opDate, dateRange.to);
    });
  }, [operations, dateRange]);

  const handleSaveModal = async (
    operationId: string,
    data: {
      faturamento: number;
      receitaBruta: number;
      repasse: number;
      receitaLiquida: number;

      outputReceipts?: { url: string; name: string }[];

      pixProviderFeeType: "fixed" | "percent";
      pixProviderFeeValue: number;
      pixProviderFeeBRL: number;
    }
  ) => {
    try {
      await updateOperation(operationId, {
        faturamento: data.faturamento,
        operationValue: data.faturamento,

        receitaBruta: data.receitaBruta,
        repasse: data.repasse,
        receitaLiquida: data.receitaLiquida,

        outputReceipts: data.outputReceipts,

        // tasa PIX (manual, fixa ou %)
        pixProviderFeeType: data.pixProviderFeeType,
        pixProviderFeeValue: data.pixProviderFeeValue,
      });

      toast({
        title: "Operação atualizada",
        description: "Modal e taxa PIX salvos com sucesso.",
      });

      setIsCalcOpen(false);
      setSelectedOp(null);

      await fetchOperations();
    } catch (e) {
      console.error(e);
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description: "Não foi possível salvar os dados da operação.",
      });
    }
  };

  useEffect(() => {
    fetchOperations();

    // Verificar se usuário é admin
    const checkAdmin = async () => {
      try {
        const res = await fetch('/api/auth', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setIsAdmin((data.roles || []).includes('admin'));
        }
      } catch (error) {
        console.error('Erro ao verificar permissões:', error);
      }
    };
    checkAdmin();
  }, []);

  useEffect(() => {
    const loadFees = async () => {
      try {
        const res = await fetch('/api/admin/spreads', { cache: 'no-store' });
        const data = await res.json();
        const map = new Map<string, number>();
        (data.fees || []).forEach((f: { name: string; feePercent: number }) => {
          if (f && typeof f.name === 'string') {
            map.set(f.name.toLowerCase(), Number(f.feePercent) || 0);
          }
        });
        setFeesMap(map);
      } catch (e) {
        console.error('Erro ao carregar taxas de bancos/corretoras', e);
      }
    };
    loadFees();
  }, []);

  // Filtrar operações por data
  const filteredOperations = useMemo(() => {
    return operations.filter((op) => {
      if (!op.date) return false;
      const opDate = startOfDay(op.date instanceof Date ? op.date : new Date(op.date));
      return !isBefore(opDate, dateRange.from) && !isAfter(opDate, dateRange.to);
    });
  }, [operations, dateRange]);

  // Função auxiliar para inferir repasse Higher
  const inferRepasseHigherPercent = (op: Operation): number => {
    // Aplicar inferência SOMENTE para operações de Câmbio
    if (op.modality === 'Câmbio') {
      // Dados antigos: % da corretora (30, 25, 0...). Dados novos: % Higher (70, 75, 100...)
      const p = op.repasse ?? 0;
      return p <= 40 ? Math.max(0, 100 - p) : p;
    }
    // Para OTC Indicador: o repasse salvo é a % do Indicador, então Higher = 100 - repasse
    if (op.modality === 'OTC' && op.otcType === 'Indicador') {
      const indicadorPercent = op.repasse ?? 0;
      return Math.max(0, 100 - indicadorPercent);
    }
    // Para OTC Nativa, usar exatamente o valor salvo (já salva 100% no formulário)
    return op.repasse ?? 0;
  };

  const calcPixProviderFeeBRL = (op: Operation): number => {
    const type = op.pixProviderFeeType;
    const value = Number(op.pixProviderFeeValue ?? 0);

    if (!type || !value || value <= 0) return 0;

    if (type === "fixed") return value;

    const base = Number(op.faturamento ?? op.operationValue ?? op.brlValue ?? 0);
    return base * (value / 100);
  };

  const openCalculator = (op: Operation) => {
    setSelectedOp(op);
    setIsCalcOpen(true);
  };

  // Calcular métricas
  const metrics = useMemo(() => {
    const opsForeignCrypto = filteredOperations.filter(op => op.currency !== 'BRL');

    // Calcular total de valores de moedas estrangeiras/cripto (convertido para BRL)
    let totalValorForeignCrypto = 0;
    opsForeignCrypto.forEach(op => {
      const operationValue = op.operationValue ?? op.brlValue;
      totalValorForeignCrypto += operationValue ?? 0;
    });

    // Breakdown por moeda/cripto (apenas moedas estrangeiras e cripto, excluindo BRL)
    const breakdownByCurrency = new Map<string, number>();
    filteredOperations.forEach(op => {
      if (op.currency && op.currency !== 'BRL') {
        const operationValue = op.operationValue ?? op.brlValue ?? 0;
        const current = breakdownByCurrency.get(op.currency) ?? 0;
        breakdownByCurrency.set(op.currency, current + operationValue);
      }
    });

    // Converter Map para array ordenado por valor (maior primeiro)
    const breakdownArray = Array.from(breakdownByCurrency.entries())
      .map(([currency, total]) => ({ currency, total }))
      .sort((a, b) => b.total - a.total);

    let totalReceitaBruta = 0;
    let totalReceitaLiquida = 0;

    let totalTaxasPagas = 0;

    filteredOperations.forEach(op => {
      if (op.status === 'Concluída') {
        const operationValue = op.operationValue ?? op.brlValue;
        const lucroBruto = op.receitaBruta ?? (op.spreadBRL !== undefined
          ? op.spreadBRL
          : (operationValue !== undefined && op.spreadPercent !== undefined
            ? operationValue * op.spreadPercent
            : 0));

        totalReceitaBruta += lucroBruto ?? 0;

        const pixFeeBRL = calcPixProviderFeeBRL(op);


        totalTaxasPagas += pixFeeBRL;


        // Calcular receita líquida usando a mesma lógica do buildModalCalcData
        if (lucroBruto !== undefined && lucroBruto > 0) {
          // Repasse Higher (%) considerando, quando houver, taxa de banco/corretora
          const configuredFeePercent = feesMap.get((op.bank || '').toLowerCase());

          let repassePercent: number;

          if (configuredFeePercent !== undefined) {
            const isOtcIndicador = op.modality === 'OTC' && op.otcType === 'Indicador';
            const indicadorPercent = isOtcIndicador ? (op.repasse ?? 0) : 0;
            const totalDeductionPercent = indicadorPercent + configuredFeePercent;
            repassePercent = Math.max(0, 100 - totalDeductionPercent);
          } else {
            repassePercent = inferRepasseHigherPercent(op);
          }

          const repasseValor = lucroBruto * (repassePercent / 100);
          const taxes = calcTaxes(repasseValor, op.modality);

          totalTaxasPagas += taxes.total;

          // Receita Líquida Total (antes da divisão Indicador/Higher)
          const receitaLiquidaTotalCalc =
            op.receitaLiquida ?? (repasseValor - (taxes.total + pixFeeBRL));

          // Para OTC Indicador: calcular repasse do Indicador sobre Receita Líquida Total
          let receitaLiquidaFinal = receitaLiquidaTotalCalc;
          if (op.modality === 'OTC' && op.otcType === 'Indicador') {
            const indicadorPercent = op.repasse ?? 0;
            const receitaLiquidaTotal = op.receitaLiquida ?? receitaLiquidaTotalCalc;
            if (receitaLiquidaTotal !== undefined) {
              const repasseIndicadorValor = receitaLiquidaTotal * (indicadorPercent / 100);
              receitaLiquidaFinal = receitaLiquidaTotal - repasseIndicadorValor; // Restante para Higher
            }
          }

          totalReceitaLiquida += receitaLiquidaFinal ?? 0;
        } else {
          // Se não tem lucroBruto, mantém fallback para receitaLiquida salva
          totalReceitaLiquida += op.receitaLiquida ?? 0;
        }
      }
    });

    return {
      totalValorForeignCrypto,
      totalReceitaBruta,
      totalReceitaLiquida,
      totalTaxasPagas,
      breakdownByCurrency: breakdownArray,
    };
  }, [filteredOperations]);


  // Cálculo de modal agora é automático no registro da operação

  const round = (n: number | undefined, decimals: number): number => {
    if (n === undefined || isNaN(n)) return 0;
    const factor = Math.pow(10, decimals);
    return Math.round(n * factor) / factor;
  };

  const buildModalCalcData = (op: Operation) => {
    const operationValue = op.operationValue ?? op.brlValue;
    const lucroBruto = op.receitaBruta ?? (op.spreadBRL !== undefined
      ? op.spreadBRL
      : (operationValue * (op.spreadPercent ?? 0)));

    // Repasse Higher (%) e Taxa Corretora (%)
    // Regra:
    // - Se houver taxa configurada para o banco/corretora, ela é a % da corretora
    //   e o Repasse Higher passa a ser 100% - taxaCorretora.
    // - Se NÃO houver taxa configurada, usamos a inferência baseada em op.repasse
    //   (mantendo compatibilidade com registros antigos).
    const configuredFeePercent = feesMap.get((op.bank || '').toLowerCase());

    let repassePercent: number;
    let corretoraPercent: number;

    if (configuredFeePercent !== undefined) {
      const isOtcIndicador = op.modality === 'OTC' && op.otcType === 'Indicador';
      const indicadorPercent = isOtcIndicador ? (op.repasse ?? 0) : 0;

      corretoraPercent = configuredFeePercent;
      const totalDeductionPercent = indicadorPercent + corretoraPercent;
      repassePercent = Math.max(0, 100 - totalDeductionPercent);
    } else {
      // Sem taxa configurada, usa a inferência padrão
      repassePercent = inferRepasseHigherPercent(op);
      corretoraPercent = Math.max(0, 100 - repassePercent);
    }

    // Tributos calculados sobre o Repasse Higher (base de receita da Higher)
    const repasseValor = lucroBruto * (repassePercent / 100); // Repasse Higher (R$)
    const taxes = calcTaxes(repasseValor, op.modality);
    const corretoraValor = lucroBruto * (corretoraPercent / 100);
    const pixProviderFeeBRL = calcPixProviderFeeBRL(op);

    // Receita Líquida Total (antes da divisão Indicador/Higher)
    const receitaLiquidaTotal =
      op.receitaLiquida ?? (repasseValor - (taxes.total + pixProviderFeeBRL));

    // Para OTC Indicador: calcular repasse do Indicador sobre Receita Líquida Total
    let repasseIndicadorPercent = 0;
    let repasseIndicadorValor = 0;
    let receitaLiquidaFinal = receitaLiquidaTotal;

    if (op.modality === 'OTC' && op.otcType === 'Indicador') {
      repasseIndicadorPercent = op.repasse ?? 0;
      repasseIndicadorValor = receitaLiquidaTotal * (repasseIndicadorPercent / 100);
      receitaLiquidaFinal = receitaLiquidaTotal - repasseIndicadorValor; // Restante para Higher
    }

    // Provedor unificado: Câmbio -> cambioProvider; OTC Indicador -> otcIndicator; OTC Nativa Higher -> "Higher"
    const provider = op.modality === 'Câmbio'
      ? (op.cambioProvider || '')
      : (op.otcType === 'Indicador' ? (op.otcIndicator || '') : 'Higher');

    return {
      id: op.id,
      date: formatDate(op.date instanceof Date ? op.date : new Date(op.date), 'dd/MM/yyyy'),
      companyName: op.companyName,
      cnpj: op.cnpj || '',
      modality: op.modality,
      operationType: op.operationType,
      flow: op.flow,
      currency: op.currency,
      currencyValue: round(op.currencyValue, 6),
      brlValue: round(op.brlValue, 2),
      clientRate: round(op.clientRate, 4),
      levelingRate: round(op.levelingRate, 4),
      spreadAbsolute: round(op.spreadPercent, 6),
      spreadBRL: round(op.spreadBRL, 2),
      cambioProvider: op.cambioProvider,
      provider,
      bank: op.bank,
      corretoraPercentSource: configuredFeePercent !== undefined ? 'config' : 'fallback',
      repasseHigherPercent: round(repassePercent, 2),
      repasseHigherValor: round(repasseValor, 2),
      corretoraPercent: round(corretoraPercent, 2),
      corretoraValor: round(corretoraValor, 2),
      operationValue: round(operationValue, 2),
      lucroBruto: round(lucroBruto, 2),
      repasseIndicadorPercent: round(repasseIndicadorPercent, 2),
      repasseIndicadorValor: round(repasseIndicadorValor, 2),
      irpj: round(taxes.irpj, 2),
      csll: round(taxes.csll, 2),
      iss: round(taxes.iss, 2),
      pis: round(taxes.pis, 2),
      cofins: round(taxes.cofins, 2),
      iof: round(taxes.iof, 2),
      totalImpostos: round(taxes.total, 2),
      repasseValor: round(repasseValor, 2),
      pixProviderFeeBRL: round(pixProviderFeeBRL, 2),
      receitaLiquida: round(receitaLiquidaFinal, 2),
      receitaLiquidaTotal: round(receitaLiquidaTotal, 2),
      walletAddress: op.customerWalletAddress,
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
    const modalOps = filteredOperations.filter(o => o.status === 'Concluída');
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
      cnpj: 'CNPJ/CPF',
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
      bank: 'Banco/Corretora',
      repasseHigherPercent: '% Repasse Higher',
      repasseHigherValor: 'Repasse Higher (R$)',
      corretoraPercent: '% Taxa Corretora',
      corretoraValor: 'Taxa Corretora (R$)',
      repasseIndicadorPercent: '% Repasse Indicador',
      repasseIndicadorValor: 'Repasse Indicador (R$)',
      lucroBruto: 'Receita Bruta',
      irpj: 'IRPJ (4,80%)',
      csll: 'CSLL (2,88%)',
      iss: 'ISS (5%)',
      pis: 'PIS (0,65%)',
      cofins: 'COFINS (3%)',
      iof: 'IOF (0,38%)',
      totalImpostos: 'Total Impostos',
      repasseValor: 'Repasse (R$)',
      pixProviderFeeBRL: 'Tarifa PIX Provedora (R$)',
      receitaLiquidaTotal: 'Receita Líquida',
    };
    const allKeys = Object.keys(rows[0] as Record<string, any>);
    // Remove campos indesejados e coluna duplicada repassePercent
    const keys = allKeys.filter(k => !['id', 'cambioProvider', 'repassePercent', 'corretoraPercentSource', 'receitaLiquida'].includes(k));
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
        'date', 'companyName', 'cnpj', 'modality', 'operationType', 'currency', 'currencyValue', 'brlValue',
        'clientRate', 'levelingRate', 'spreadAbsolute', 'spreadBRL',
        'provider', 'bank', 'repasseIndicadorPercent', 'repasseIndicadorValor', 'lucroBruto',
        'corretoraPercent', 'corretoraValor',
        'repasseHigherPercent', 'repasseHigherValor',
        'irpj', 'csll', 'iss', 'pis', 'cofins', 'iof', 'totalImpostos',
        'pixProviderFeeBRL',
        'receitaLiquidaTotal'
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
        <th>CNPJ/CPF</th>
        <th>Moeda</th>
        <th>Valor (Moeda)</th>
        <th>Valor (BRL)</th>
        <th>Spread Absoluto</th>
        <th>Spread (BRL)</th>
        <th>Provedor</th>
        <th>Banco/Corretora</th>
        <th>% Repasse Indicador</th>
        <th>Repasse Indicador (R$)</th>
        <th>Receita Bruta</th>
        <th>% Taxa Corretora</th>
        <th>Taxa Corretora (R$)</th>
        <th>% Repasse Higher</th>
        <th>Repasse Higher (R$)</th>
        <th>IRPJ (4,80%)</th>
        <th>CSLL (2,88%)</th>
        <th>ISS (5%)</th>
        <th>PIS (0,65%)</th>
        <th>COFINS (3%)</th>
        <th>IOF (0,38%)</th>
        <th>Total Impostos</th>
        <th>Tarifa PIX Provedora (R$)</th>
        <th>Receita Líquida</th>
      </tr>
    `;
    const tableRows = rows.map(r => `
      <tr>
        <td>${r.date}</td>
        <td>${toStr(r.companyName)}</td>
        <td>${toStr(r.cnpj)}</td>
        <td>${toStr(r.currency)}</td>
        <td>${toStr(r.currencyValue)}</td>
        <td>${toBRL(r.brlValue)}</td>
        <td>${toStr(r.spreadAbsolute)}</td>
        <td>${toBRL(r.spreadBRL)}</td>
        <td>${toStr(r.provider)}</td>
        <td>${toStr(r.bank)}</td>
        <td>${toStr(r.repasseIndicadorPercent)}%</td>
        <td>${toBRL(r.repasseIndicadorValor)}</td>
        <td>${toBRL(r.lucroBruto)}</td>
        <td>${toStr(r.corretoraPercent ?? (r.repasseHigherPercent != null ? (100 - r.repasseHigherPercent) : ''))}%</td>
        <td>${toBRL(r.corretoraValor ?? 0)}</td>
        <td>${toStr(r.repasseHigherPercent)}%</td>
        <td>${toBRL(r.repasseHigherValor ?? r.repasseValor)}</td>
        <td>${toBRL(r.irpj)}</td>
        <td>${toBRL(r.csll)}</td>
        <td>${toBRL(r.iss)}</td>
        <td>${toBRL(r.pis)}</td>
        <td>${toBRL(r.cofins)}</td>
        <td>${toBRL(r.iof)}</td>
        <td>${toBRL(r.totalImpostos)}</td>
        <td>${toBRL((r as any).pixProviderFeeBRL ?? 0)}</td>
        <td>${toBRL(r.receitaLiquidaTotal)}</td>
      </tr>
    `).join('');
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"/>${style}</head><body>${header}<table><thead>${tableHead}</thead><tbody>${tableRows}</tbody></table></body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  const handleExportIN1888 = () => {
    // Filtrar apenas operações com criptomoedas (excluindo BRL, USD, EUR, etc.)
    // Assumindo que tudo que NÃO for BRL, USD, EUR é cripto.
    // Ou verificando explicitamente se currency !== 'BRL' e !== 'USD' e !== 'EUR' ...
    // Ajuste conforme as moedas fiduciárias que o sistema suporta.
    const fiatCurrencies = ['BRL', 'USD', 'EUR', 'GBP'];
    const rows = buildAllModalData().filter(r => !fiatCurrencies.includes(r.currency));

    if (rows.length === 0) {
      toast({
        variant: "destructive",
        title: "Nenhuma operação com criptoativos encontrada",
        description: "Não há operações com criptoativos concluídas para exportar.",
      });
      return;
    }

    const getTipoNI = (doc: string): number => {
      const cleanDoc = doc.replace(/\D/g, '');
      if (cleanDoc.length === 11) return 1; // CPF
      if (cleanDoc.length === 14 || cleanDoc.length === 13) return 2; // CNPJ
      return 3; // Estrangeiro
    };

    const getOperationCode = (type: string): string => 'I';

    const getRegistro = (type: string): string => {
      // entrada = compra = 0110
      // saida = venda = 0120
      return type === 'entrada' ? '0110' : '0120';
    };

    const data = rows.map(r => {
      const doc = r.cnpj || '';
      return {
        'Data': r.date,
        'Empresa': r.companyName,
        'CNPJ/CPF': doc,
        'Carteira': r.walletAddress,
        'Tipo de NI': getTipoNI(doc),
        'Registro': getRegistro(r.operationType),
        'Código da Operação': getOperationCode(r.operationType),
        'País': 'BR',
        'Banco/Corretora': r.bank,
        'Fluxo': r.flow,
        'Moeda': r.currency,
        'Taxa Cliente': r.clientRate,
        'Taxa Nivela': r.levelingRate,
        'Spread (BRL)': r.spreadBRL,
        'Valor (Moeda)': r.currencyValue,
        'Valor Operação': (r.brlValue || 0) - (r.spreadBRL || 0),
        'Receita Liquida': r.receitaLiquidaTotal
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "IN1888");
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    XLSX.writeFile(workbook, `in1888-export-${ts}.xlsx`);
  };

  const pendingOperations = filteredOperations.filter(op => op.status === 'Concluída');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Calendário e Filtros */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm">
          <span>Período:</span>
          <DateRangePicker dateRange={dateRange} onDateRangeChange={setDateRange} />
        </div>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-6 gap-5">
        <div className="col-span-3">
          <MetricCard
            title="Total de Operações"
            value={isLoading ? "---" : metrics.totalValorForeignCrypto.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            icon={Coins}
          />
        </div>
        <div className="col-span-3">
          <MetricCard
            title="Quantidade de operações"
            value={isLoading ? "---" : filteredOperationsFinance.length.toString()}
            icon={BarChart2}
          />
        </div>
        <div className="col-span-2">
          <MetricCard
            title="Total de Receita Bruta"
            value={isLoading ? "---" : metrics.totalReceitaBruta.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            icon={TrendingUp}
            backgroundColor="bg-gradient-to-br from-yellow-100 to-yellow-200"
            iconColor="text-yellow-700"
          />
        </div>
        <div className="col-span-2">
          <MetricCard
            title="Total de Taxas / Tarifas Pagas"
            value={isLoading ? "---" : metrics.totalTaxasPagas.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            icon={TrendingDown}
            backgroundColor="bg-gradient-to-br from-red-100 to-red-200"
            iconColor="text-red-700"
          />
        </div>
        <div className="col-span-2">
          <MetricCard
            title="Total de Receita Líquida"
            value={isLoading ? "---" : metrics.totalReceitaLiquida.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            icon={Receipt}
            backgroundColor="bg-gradient-to-br from-green-100 to-green-200"
            iconColor="text-green-700"
          />
        </div>
      </div>

      {/* Breakdown por Moeda/Cripto */}
      {metrics.breakdownByCurrency.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Total por Moeda/Cripto</CardTitle>
            <CardDescription>Valor total de operações em cada moeda/cripto (convertido para BRL)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {metrics.breakdownByCurrency.map(({ currency, total }) => (
                <div key={currency} className="p-4 border rounded-lg bg-muted/30">
                  <div className="text-sm text-muted-foreground mb-1">{currency}</div>
                  <div className="text-2xl font-bold">
                    {isLoading ? "---" : total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle>Detalhes das Operações</CardTitle>
              <CardDescription>Operações recebidas do setor Operacional aguardando processamento.</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={handleExportIN1888}>Exportar IN1888</Button>
              <Button variant="secondary" size="sm" onClick={handleExportAllJson}>Exportar JSON</Button>
              <Button variant="secondary" size="sm" onClick={handleExportAllCsv}>Exportar CSV</Button>
              <Button variant="secondary" size="sm" onClick={handleExportAllPdf}>Exportar PDF</Button>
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
                      <div><p className="text-sm text-muted-foreground">ID Cliente</p><p className="font-mono text-sm">{op.clientId || '-'}</p></div>
                      <div><p className="text-sm text-muted-foreground">ID Transação</p><p className="font-mono text-sm">{op.transactionId || '-'}</p></div>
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
                      <div><p className="text-sm text-muted-foreground">Tarifa (BRL)</p><p>{op.fee != null ? op.fee.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '-'}</p></div>
                      {op.modality === 'Câmbio' && <div><p className="text-sm text-muted-foreground">Provedor Câmbio</p><p>{op.cambioProvider}</p></div>}
                      {op.modality === 'OTC' && op.otcType === 'Indicador' && <div><p className="text-sm text-muted-foreground">Indicador OTC</p><p>{op.otcIndicator}</p></div>}
                      {op.modality === 'OTC' && <div><p className="text-sm text-muted-foreground">Tipo OTC</p><p>{op.otcType}</p></div>}
                    </div>

                    <div className="mt-4 px-4">
                      <Button variant="secondary" size="sm" onClick={() => openCalculator(op)}>
                        Abrir Calculadora / Salvar Modal
                      </Button>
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

                      // Repasse Higher (%) e Taxa Corretora (%) no detalhe:
                      // - Se houver taxa configurada para o banco/corretora, ela é a % da corretora
                      //   e o Repasse Higher passa a ser 100% - taxaCorretora.
                      // - Caso contrário, usamos a inferência baseada em op.repasse.
                      const configuredFeePercent = feesMap.get((op.bank || '').toLowerCase());

                      let repassePercent = 0;
                      let corretoraPercent = 0;

                      if (configuredFeePercent !== undefined) {
                        const isOtcIndicador = op.modality === 'OTC' && op.otcType === 'Indicador';
                        const indicadorPercent = isOtcIndicador ? (op.repasse ?? 0) : 0;

                        corretoraPercent = configuredFeePercent;
                        const totalDeductionPercent = indicadorPercent + corretoraPercent;
                        repassePercent = Math.max(0, 100 - totalDeductionPercent);
                      } else {
                        repassePercent = inferRepasseHigherPercent(op); // Repasse Higher (%)
                        corretoraPercent = repassePercent !== undefined
                          ? Math.max(0, 100 - repassePercent)
                          : 0;
                      }

                      const repasseValor = lucroBruto !== undefined ? lucroBruto * (repassePercent / 100) : undefined; // Repasse Higher (R$)
                      const taxes = repasseValor !== undefined ? calcTaxes(repasseValor, op.modality) : undefined;
                      const corretoraValor = lucroBruto !== undefined && corretoraPercent !== undefined ? lucroBruto * (corretoraPercent / 100) : undefined;
                      const pixFeeBRL = calcPixProviderFeeBRL(op);

                      // Receita Líquida Total: Repasse Higher - Impostos - PIX
                      const receitaLiquidaTotalCalc =
                        repasseValor !== undefined && taxes !== undefined
                          ? (
                            repasseValor
                            - (taxes.total + pixFeeBRL)
                          )
                          : undefined;

                      // Para OTC Indicador: calcular repasse do Indicador sobre Receita Líquida Total
                      let repasseIndicadorPercent = 0;
                      let repasseIndicadorValor = 0;
                      let receitaLiquidaFinal = receitaLiquidaTotalCalc;

                      if (op.modality === 'OTC' && op.otcType === 'Indicador') {
                        repasseIndicadorPercent = op.repasse ?? 0;
                        const receitaLiquidaTotal = op.receitaLiquida ?? receitaLiquidaTotalCalc;
                        if (receitaLiquidaTotal !== undefined) {
                          repasseIndicadorValor = receitaLiquidaTotal * (repasseIndicadorPercent / 100);
                          receitaLiquidaFinal = receitaLiquidaTotal - repasseIndicadorValor; // Restante para Higher
                        }
                      }

                      const receitaBrutaDisplay = op.receitaBruta ?? lucroBruto;
                      const receitaLiquidaDisplay = op.receitaLiquida ?? receitaLiquidaFinal;

                      if (operationValue === undefined) return null;
                      return (
                        <div className="mt-4 pt-4 border-t">
                          <div className="px-4 mb-2">
                            <h4 className="font-semibold">Detalhes do Modal</h4>
                          </div>
                          <div className="p-4 bg-muted/50 rounded-md">
                            <div className={`grid grid-cols-1 md:grid-cols-2 ${op.modality === 'OTC' && op.otcType === 'Indicador' ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-6`}>
                              <div>
                                <p className="text-sm text-muted-foreground">Valor da Operação (BRL)</p>
                                <p className="font-semibold">{operationValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                                <p className="text-sm text-muted-foreground mt-3">Receita Bruta</p>
                                <p className="font-semibold">{(receitaBrutaDisplay ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                              </div>
                              {op.modality === 'OTC' && op.otcType === 'Indicador' && (
                                <div>
                                  <p className="text-sm text-muted-foreground">Repasse Indicador %</p>
                                  <p>{repasseIndicadorPercent}%</p>
                                  <p className="text-sm text-muted-foreground mt-3">Repasse Indicador (R$)</p>
                                  <p className="font-semibold text-blue-600">{(repasseIndicadorValor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                                  <p className="text-xs text-muted-foreground mt-1">Sobre Receita Líquida Total</p>
                                </div>
                              )}
                              <div>
                                <p className="text-sm text-muted-foreground">Banco/Corretora</p>
                                <p>{op.bank || '-'}</p>
                                <p className="text-sm text-muted-foreground mt-3">Taxa Corretora</p>
                                <p>{(corretoraPercent ?? 0)}%</p>
                                <p className="text-sm text-muted-foreground mt-3">Taxa Corretora (R$)</p>
                                <p>{(corretoraValor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                                <p className="text-xs text-muted-foreground mt-1">Fonte: {configuredFeePercent !== undefined ? 'Configuração (Admin > Taxas)' : 'Fallback (100% - Repasse Higher)'}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Repasse Higher %</p>
                                <p>{repassePercent}%</p>
                                <p className="text-sm text-muted-foreground mt-3">Repasse Higher (R$)</p>
                                <p className="font-semibold">{(repasseValor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                              </div>

                            </div>

                            {/* Impostos e Taxas */}
                            <div className="mt-4 pt-4 border-t">
                              <div className="mb-3">
                                <h5 className="text-sm font-semibold">Impostos e Taxas</h5>
                              </div>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-2">
                                <div className="flex justify-between text-xs">
                                  <span className="text-muted-foreground">IRPJ (4,80%)</span>
                                  <span className="font-medium tabular-nums">{(taxes?.irpj ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                  <span className="text-muted-foreground">CSLL (2,88%)</span>
                                  <span className="font-medium tabular-nums">{(taxes?.csll ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                  <span className="text-muted-foreground">ISS (5%)</span>
                                  <span className="font-medium tabular-nums">{(taxes?.iss ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                  <span className="text-muted-foreground">PIS (0,65%)</span>
                                  <span className="font-medium tabular-nums">{(taxes?.pis ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                  <span className="text-muted-foreground">COFINS (3%)</span>
                                  <span className="font-medium tabular-nums">{(taxes?.cofins ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                </div>
                                {op.modality === 'Câmbio' && (
                                  <div className="flex justify-between text-xs">
                                    <span className="text-muted-foreground">IOF (0,38%)</span>
                                    <span className="font-medium tabular-nums">{(taxes?.iof ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                  </div>
                                )}
                                <div className="flex justify-between text-xs">
                                  <span className="text-muted-foreground">Tarifa PIX</span>
                                  <span className="font-medium tabular-nums">{(pixFeeBRL ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                </div>
                              </div>
                              <div className="mt-3 pt-2 border-t flex items-start justify-between">
                                <div className="text-xs text-muted-foreground pt-1">
                                  Cálculo: Repasse - (IRPJ + CSLL + ISS + PIS + COFINS{op.modality === 'Câmbio' ? ' + IOF' : ''} + PIX)
                                </div>
                                <div className="text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <span className="text-sm text-muted-foreground">Receita Líquida{op.modality === 'OTC' && op.otcType === 'Indicador' ? ' (Higher)' : ''}</span>
                                    <span className="font-semibold text-lg text-green-600">{(receitaLiquidaTotalCalc ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                  </div>
                                  <div className="flex items-center justify-end gap-2 mt-1">
                                    <span className="text-xs text-muted-foreground">Total Impostos</span>
                                    <span className="text-sm font-semibold">{((taxes?.total ?? 0) + (pixFeeBRL ?? 0)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                    <div className="mt-4 pt-4 border-t">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedOperation(op);
                          setIsModalOpen(true);
                        }}
                      >
                        Calcular Modal
                      </Button>
                    </div>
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

      <ModalCalculator
        operation={selectedOp}
        isOpen={isCalcOpen}
        onOpenChange={(open) => {
          setIsCalcOpen(open);
          if (!open) setSelectedOp(null);
        }}
        onSaveModal={handleSaveModal}
      />
    </div >
  );
}
