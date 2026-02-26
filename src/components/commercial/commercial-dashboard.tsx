"use client";

import { useEffect, useMemo, useState } from "react";
import { subDays, startOfDay, startOfMonth, endOfMonth, format as formatDate, isBefore, isAfter, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Loader2, TrendingUp, BarChart2, ArrowUpDown, ArrowUp, ArrowDown, Search, Eye } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import MetricCard from "@/components/metric-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
import { getOperations } from "@/services/operationService";
import type { Operation } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

const DEFAULT_RANGE_DAYS = 29;

// Alíquotas individuais de impostos
const TAX_RATES = {
  irpj: 0.048,
  csll: 0.0288,
  iss: 0.05,
  pis: 0.0065,
  cofins: 0.03,
  iof: 0.0038,
};

function calcTaxesTotal(base: number, modality: string) {
  const irpj = base * TAX_RATES.irpj;
  const csll = base * TAX_RATES.csll;
  const iss = base * TAX_RATES.iss;
  const pis = base * TAX_RATES.pis;
  const cofins = base * TAX_RATES.cofins;
  const iof = modality === 'Câmbio' ? base * TAX_RATES.iof : 0;
  return irpj + csll + iss + pis + cofins + iof;
}

type SortField = "client" | "volume" | "count" | "receitaBruta" | "receitaLiquida";
type SortDirection = "asc" | "desc" | null;

function getLast12Months(): Array<{ value: string; label: string }> {
  const months: Array<{ value: string; label: string }> = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const value = `${year}-${month}`;
    const label = formatDate(date, "MMMM/yyyy", { locale: ptBR });
    months.push({ value, label: label.charAt(0).toUpperCase() + label.slice(1) });
  }
  return months;
}

export default function CommercialDashboard() {
  const { toast } = useToast();
  const [operations, setOperations] = useState<Operation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [clientEstimates, setClientEstimates] = useState<Record<string, string>>({});
  const [clientSalespersons, setClientSalespersons] = useState<Record<string, string>>({});
  const [editingSalesperson, setEditingSalesperson] = useState<string | null>(null);
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [dateRange, setDateRange] = useState(() => {
    const to = startOfDay(new Date());
    const from = startOfDay(subDays(to, DEFAULT_RANGE_DAYS));
    return { from, to };
  });
  const [feesMap, setFeesMap] = useState<Map<string, number>>(new Map());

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

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const data = await getOperations();
        setOperations(data);
      } catch (error) {
        console.error("Erro ao buscar operações comerciais", error);
        toast({
          variant: "destructive",
          title: "Falha ao carregar dados",
          description: "Não foi possível carregar as operações para o comercial.",
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [toast]);

  const filteredOperations = useMemo(() => {
    return operations.filter((op) => {
      if (!op.date) return false;
      const opDate = startOfDay(op.date instanceof Date ? op.date : new Date(op.date));
      return !isBefore(opDate, dateRange.from) && !isAfter(opDate, dateRange.to);
    });
  }, [operations, dateRange]);

  const computeVolume = (operation: Operation) => {
    const { operationValue, brlValue, currencyValue, clientRate } = operation;
    const fallback = currencyValue && clientRate ? currencyValue * clientRate : 0;
    const value = operationValue ?? brlValue ?? fallback;
    return Number.isFinite(value) ? value : 0;
  };

  const computeRevenue = (operation: Operation) => {
    if (typeof operation.receitaLiquida === "number") return operation.receitaLiquida;
    if (typeof operation.receitaBruta === "number") return operation.receitaBruta;
    if (typeof operation.spreadBRL === "number") return operation.spreadBRL;
    const volume = computeVolume(operation);
    if (typeof operation.spreadPercent === "number") {
      return volume * operation.spreadPercent;
    }
    return 0;
  };

  const [monthFilter, setMonthFilter] = useState(() => {
    const now = new Date();
    return formatDate(now, "yyyy-MM");
  });

  const [savingEstimate, setSavingEstimate] = useState(false);
  const [estimateMode, setEstimateMode] = useState<"view" | "edit">("edit");

  const monthStart = useMemo(() => {
    const [year, month] = monthFilter.split("-").map(Number);
    if (!year || !month) return startOfMonth(new Date());
    return startOfMonth(new Date(year, month - 1, 1));
  }, [monthFilter]);

  const monthEnd = useMemo(() => {
    const [year, month] = monthFilter.split("-").map(Number);
    if (!year || !month) return endOfMonth(new Date());
    return endOfMonth(new Date(year, month - 1, 1));
  }, [monthFilter]);

  const clientAggregations = useMemo(() => {
    const map = new Map<
      string,
      {
        client: string;
        cnpj: string;
        clientKey: string;
        volume: number;
        count: number;
        revenue: number;
        avgMargin: number;
      }
    >();

    filteredOperations.forEach((op) => {
      const client = op.companyName || op.customer || "Cliente não informado";
      const cnpj = (op.cnpj || '').trim();
      const clientKey = `${client}|${cnpj}`;
      const volume = computeVolume(op);
      const revenue = computeRevenue(op);
      const current =
        map.get(clientKey) ?? { client, cnpj, clientKey, volume: 0, count: 0, revenue: 0, avgMargin: 0 };
      current.volume += volume;
      current.count += 1;
      current.revenue += revenue;
      map.set(clientKey, current);
    });

    return Array.from(map.values()).map((item) => ({
      ...item,
      avgMargin: item.volume > 0 ? item.revenue / item.volume : 0,
    }));
  }, [filteredOperations]);

  const computeReceitaBruta = (op: Operation): number => {
    return op.receitaBruta ?? (op.spreadBRL !== undefined
      ? op.spreadBRL
      : (op.operationValue !== undefined && op.spreadPercent !== undefined
        ? op.operationValue * op.spreadPercent
        : 0));
  };

  const inferRepasseHigherPercent = (op: Operation): number => {
    if (op.modality === 'Câmbio') {
      const p = op.repasse ?? 0;
      return p <= 40 ? Math.max(0, 100 - p) : p;
    }
    if (op.modality === 'OTC' && op.otcType === 'Indicador') {
      return Math.max(0, 100 - (op.repasse ?? 0));
    }
    return op.repasse ?? 0;
  };

  const calcPixFeeBRL = (op: Operation): number => {
    const type = op.pixProviderFeeType;
    const value = Number(op.pixProviderFeeValue ?? 0);
    if (!type || !value || value <= 0) return 0;
    if (type === 'fixed') return value;
    const base = Number(op.faturamento ?? op.operationValue ?? op.brlValue ?? 0);
    return base * (value / 100);
  };

  const computeOpTaxes = (op: Operation): number => {
    if (op.status !== 'Concluída') return 0;
    const lucroBruto = op.receitaBruta ?? (op.spreadBRL !== undefined ? op.spreadBRL : (op.operationValue !== undefined && op.spreadPercent !== undefined ? op.operationValue * op.spreadPercent : 0));
    const cfp = feesMap.get((op.bank || '').toLowerCase());
    const rhp = cfp !== undefined ? Math.max(0, 100 - cfp) : inferRepasseHigherPercent(op);
    const rhv = lucroBruto * (rhp / 100);
    const corretoraValor = lucroBruto - rhv;
    const taxesVal = calcTaxesTotal(rhv, op.modality);
    const pixFee = calcPixFeeBRL(op);
    let total = corretoraValor + taxesVal + pixFee;

    // Incluir repasse para indicador
    if (op.modality === 'OTC' && op.otcType === 'Indicador') {
      const receitaLiquidaTotal = rhv - (taxesVal + pixFee);
      const repasseIndicadorPercent = op.repasse ?? 0;
      total += receitaLiquidaTotal * (repasseIndicadorPercent / 100);
    }

    return total;
  };

  // Recalcular receita líquida de verdade (espelhando finance-clients.tsx)
  const computeReceitaLiquida = (op: Operation): number => {
    if (op.status !== 'Concluída') return 0;
    const lucroBruto = op.receitaBruta ?? (op.spreadBRL !== undefined ? op.spreadBRL : (op.operationValue !== undefined && op.spreadPercent !== undefined ? op.operationValue * op.spreadPercent : 0));
    const cfp = feesMap.get((op.bank || '').toLowerCase());
    const rhp = cfp !== undefined ? Math.max(0, 100 - cfp) : inferRepasseHigherPercent(op);
    const rhv = lucroBruto * (rhp / 100);
    const pixFee = calcPixFeeBRL(op);
    const taxesVal = calcTaxesTotal(rhv, op.modality);
    const receitaLiquidaTotal = rhv - (taxesVal + pixFee);

    if (op.modality === 'OTC' && op.otcType === 'Indicador') {
      const repasseIndicadorPercent = op.repasse ?? 0;
      const repasseIndicadorValor = receitaLiquidaTotal * (repasseIndicadorPercent / 100);
      return receitaLiquidaTotal - repasseIndicadorValor;
    }
    return receitaLiquidaTotal;
  };

  const currentMonthStats = useMemo(() => {
    const map = new Map<
      string,
      {
        monthVolume: number;
        monthRevenue: number;
        monthCount: number;
        monthTaxes: number;
        monthReceitaBruta: number;
      }
    >();

    operations.forEach((op) => {
      if (!op.date) return;
      const d = op.date instanceof Date ? op.date : new Date(op.date);
      if (d < monthStart || d > monthEnd) return;
      const client = op.companyName || op.customer || "Cliente não informado";
      const cnpj = (op.cnpj || '').trim();
      const clientKey = `${client}|${cnpj}`;
      const volume = computeVolume(op);
      const revenue = computeReceitaLiquida(op);
      const taxes = computeOpTaxes(op);
      const receitaBruta = computeReceitaBruta(op);
      const current =
        map.get(clientKey) ?? { monthVolume: 0, monthRevenue: 0, monthCount: 0, monthTaxes: 0, monthReceitaBruta: 0 };
      current.monthVolume += volume;
      current.monthRevenue += revenue;
      current.monthCount += 1;
      current.monthTaxes += taxes;
      current.monthReceitaBruta += receitaBruta;
      map.set(clientKey, current);
    });

    const obj: Record<
      string,
      { monthVolume: number; monthRevenue: number; monthCount: number; monthTaxes: number; monthReceitaBruta: number }
    > = {};
    map.forEach((value, key) => {
      obj[key] = value;
    });
    return obj;
  }, [operations, monthStart, monthEnd, feesMap]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortField(null);
        setSortDirection(null);
      } else {
        setSortDirection("asc");
      }
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedAndFilteredClients = useMemo(() => {
    let result = [...clientAggregations];

    // Aplicar filtro de pesquisa
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((item) => item.client.toLowerCase().includes(query));
    }

    // Aplicar ordenação
    if (sortField && sortDirection) {
      result.sort((a, b) => {
        let comparison = 0;
        const aMonth = currentMonthStats[a.clientKey] ?? {
          monthVolume: 0,
          monthRevenue: 0,
          monthCount: 0,
        };
        const bMonth = currentMonthStats[b.clientKey] ?? {
          monthVolume: 0,
          monthRevenue: 0,
          monthCount: 0,
        };

        if (sortField === "client") {
          comparison = a.client.localeCompare(b.client, "pt-BR");
        } else if (sortField === "volume") {
          comparison = aMonth.monthVolume - bMonth.monthVolume;
        } else if (sortField === "count") {
          comparison = aMonth.monthCount - bMonth.monthCount;
        } else if (sortField === "receitaBruta") {
          comparison = (aMonth.monthReceitaBruta ?? 0) - (bMonth.monthReceitaBruta ?? 0);
        } else if (sortField === "receitaLiquida") {
          comparison = (aMonth.monthRevenue ?? 0) - (bMonth.monthRevenue ?? 0);
        }
        return sortDirection === "asc" ? comparison : -comparison;
      });
    } else {
      // Ordenação padrão por volume (maior para menor) usando mês atual
      result.sort((a, b) => {
        const aMonth = currentMonthStats[a.clientKey]?.monthVolume ?? 0;
        const bMonth = currentMonthStats[b.clientKey]?.monthVolume ?? 0;
        return bMonth - aMonth;
      });
    }

    return result;
  }, [clientAggregations, searchQuery, sortField, sortDirection, currentMonthStats]);

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />;
    }
    if (sortDirection === "asc") {
      return <ArrowUp className="ml-2 h-4 w-4" />;
    }
    if (sortDirection === "desc") {
      return <ArrowDown className="ml-2 h-4 w-4" />;
    }
    return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />;
  };

  const openDetail = (clientKey: string) => {
    setSelectedClient(clientKey);
    setIsDetailDialogOpen(true);
    setEstimateMode("edit");
  };

  // Carregar comerciais quando os clientes mudam
  useEffect(() => {
    const loadSalespersons = async () => {
      const clients = clientAggregations.map((c) => c.client);

      const salespersonsMap: Record<string, string> = {};

      await Promise.all(
        clients.map(async (clientName) => {
          try {
            const res = await fetch(`/api/client-salesperson?clientName=${encodeURIComponent(clientName)}`);
            const data = await res.json();
            if (data.ok && data.salesperson) {
              salespersonsMap[clientName] = data.salesperson;
            }
          } catch (error) {
            console.error(`Erro ao carregar comercial para ${clientName}:`, error);
          }
        })
      );

      setClientSalespersons((prev) => {
        const updated = { ...prev };
        Object.keys(salespersonsMap).forEach((key) => {
          if (salespersonsMap[key]) {
            updated[key] = salespersonsMap[key];
          }
        });
        return updated;
      });
    };

    if (clientAggregations.length > 0) {
      loadSalespersons();
    }
  }, [clientAggregations]);

  // Carregar estimativa salva quando o modal abre ou quando cliente muda
  useEffect(() => {
    if (!selectedClient || !isDetailDialogOpen) return;

    const loadEstimate = async () => {
      try {
        const res = await fetch(`/api/commercial-estimates?clientName=${encodeURIComponent(selectedClient)}`);
        const data = await res.json();

        if (data.ok && data.estimate && typeof data.estimate.volumeEstimate === "number") {
          const estimateValue = data.estimate.volumeEstimate.toFixed(2).replace(".", ",");
          // Usar apenas o nome do cliente como chave, sem mês
          setClientEstimates((prev) => ({
            ...prev,
            [selectedClient]: estimateValue,
          }));
          setEstimateMode("view");
        } else {
          setEstimateMode("edit");
        }
      } catch (error) {
        console.error("Erro ao carregar estimativa:", error);
        setEstimateMode("edit");
      }
    };

    loadEstimate();
  }, [selectedClient, isDetailDialogOpen]);

  const handleSalespersonSave = async (clientName: string, salesperson: string) => {
    try {
      await fetch("/api/client-salesperson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientName, salesperson }),
      });
      setClientSalespersons((prev) => ({
        ...prev,
        [clientName]: salesperson,
      }));
      setEditingSalesperson(null);
    } catch (error) {
      console.error("Erro ao salvar comercial:", error);
      toast({
        variant: "destructive",
        title: "Erro ao salvar comercial",
        description: "Não foi possível salvar o comercial responsável.",
      });
    }
  };

  const totalVolume = useMemo(() => {
    return filteredOperations.reduce((acc, op) => acc + computeVolume(op), 0);
  }, [filteredOperations]);

  const topClients = useMemo(() => {
    return clientAggregations.slice(0, 5).map((client, index) => ({
      key: `client_${index}`,
      label: client.client,
    }));
  }, [clientAggregations]);

  const chartData = useMemo(() => {
    if (topClients.length === 0) return [];
    const data: Array<Record<string, any>> = [];
    const dayMap = new Map<string, Record<string, any>>();
    const from = dateRange.from;
    const to = dateRange.to;

    for (let d = from; !isAfter(d, to); d = addDays(d, 1)) {
      const key = startOfDay(d).toISOString();
      const base: Record<string, any> = {
        date: formatDate(d, "dd/MM"),
      };
      topClients.forEach((client) => {
        base[client.key] = 0;
      });
      dayMap.set(key, base);
      data.push(base);
    }

    const topLabels = new Set(topClients.map((c) => c.label));
    filteredOperations.forEach((op) => {
      const clientName = op.companyName || op.customer || "Cliente não informado";
      if (!topLabels.has(clientName)) return;
      const opDate = startOfDay(op.date instanceof Date ? op.date : new Date(op.date));
      const key = opDate.toISOString();
      const dayEntry = dayMap.get(key);
      if (!dayEntry) return;
      const clientKey = topClients.find((c) => c.label === clientName)?.key;
      if (!clientKey) return;
      dayEntry[clientKey] += computeVolume(op);
    });

    return data;
  }, [filteredOperations, topClients, dateRange]);

  const chartConfig = useMemo(() => {
    const palette = ["hsl(var(--primary))", "#f97316", "#22d3ee", "#a78bfa", "#f43f5e"];
    return topClients.reduce<Record<string, { label: string; color: string }>>((acc, client, index) => {
      acc[client.key] = { label: client.label, color: palette[index % palette.length] };
      return acc;
    }, {});
  }, [topClients]);


  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Período:</span>
        <DateRangePicker dateRange={dateRange} onDateRangeChange={setDateRange} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MetricCard
          title="Volumetria (R$)"
          value={isLoading ? "---" : totalVolume.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
          icon={TrendingUp}
        />
        <MetricCard
          title="Quantidade de operações"
          value={isLoading ? "---" : filteredOperations.length.toString()}
          icon={BarChart2}
        />
      </div>

      <Card className="border border-border/70 bg-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Série temporal por cliente</CardTitle>
            <CardDescription>Curvas de volumetria dos principais clientes no período</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="flex h-48 items-center justify-center text-muted-foreground">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Carregando dados comerciais...
            </div>
          ) : chartData.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma operação encontrada no período.</p>
          ) : (
            <div className="h-80">
              <ChartContainer className="h-full w-full" config={chartConfig}>
                <LineChart data={chartData} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => value.toLocaleString("pt-BR", { notation: "compact", compactDisplay: "short" })}
                  />
                  {topClients.map((client) => (
                    <Line
                      key={client.key}
                      type="monotone"
                      dataKey={client.key}
                      stroke={`var(--color-${client.key})`}
                      strokeWidth={2}
                      dot={false}
                      name={client.label}
                    />
                  ))}
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        labelFormatter={(label) => `Dia ${label}`}
                        formatter={(value, key) => {
                          const client = topClients.find((c) => c.key === key);
                          return [`R$ ${(value as number).toLocaleString("pt-BR")}`, client?.label ?? key];
                        }}
                      />
                    }
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                </LineChart>
              </ChartContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Clientes no período</CardTitle>
          <CardDescription>Volumetria e quantidade de operações por cliente, com acesso ao detalhado.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Pesquisar por nome do cliente..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          {isLoading ? (
            <div className="flex h-32 items-center justify-center text-muted-foreground">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Carregando clientes...
            </div>
          ) : sortedAndFilteredClients.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {searchQuery ? "Nenhum cliente encontrado com o termo pesquisado." : "Nenhum cliente com operações no mês atual."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 -ml-3 hover:bg-transparent"
                        onClick={() => handleSort("client")}
                      >
                        Cliente
                        {getSortIcon("client")}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 -mr-3 hover:bg-transparent"
                        onClick={() => handleSort("volume")}
                      >
                        Volumetria mês (R$)
                        {getSortIcon("volume")}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 -mr-3 hover:bg-transparent"
                        onClick={() => handleSort("count")}
                      >
                        Qtd. operações (mês)
                        {getSortIcon("count")}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 -mr-3 hover:bg-transparent"
                        onClick={() => handleSort("receitaBruta")}
                      >
                        Receita Bruta
                        {getSortIcon("receitaBruta")}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">Taxas/Tarifas</TableHead>
                    <TableHead className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 -mr-3 hover:bg-transparent"
                        onClick={() => handleSort("receitaLiquida")}
                      >
                        Receita Líquida
                        {getSortIcon("receitaLiquida")}
                      </Button>
                    </TableHead>
                    <TableHead>Comercial</TableHead>
                    <TableHead className="text-right">Detalhado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedAndFilteredClients.map((client) => {
                    const monthStats = currentMonthStats[client.clientKey] ?? {
                      monthVolume: 0,
                      monthRevenue: 0,
                      monthCount: 0,
                      monthTaxes: 0,
                      monthReceitaBruta: 0,
                    };
                    // Verificar se há clientes com nomes iguais
                    const hasDuplicateName = sortedAndFilteredClients.filter(c => c.client === client.client).length > 1;

                    return (
                      <TableRow key={client.clientKey}>
                        <TableCell className="font-medium">
                          {client.client}
                          {hasDuplicateName && client.cnpj && (
                            <span className="block text-xs text-muted-foreground">{client.cnpj}</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {monthStats.monthVolume.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          })}
                        </TableCell>
                        <TableCell className="text-right">{monthStats.monthCount}</TableCell>
                        <TableCell className="text-right">
                          {monthStats.monthReceitaBruta.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="text-red-600">
                            {monthStats.monthTaxes.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={monthStats.monthRevenue >= 0 ? "text-emerald-600 font-semibold" : "text-red-600 font-semibold"}>
                            {monthStats.monthRevenue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                          </span>
                        </TableCell>
                        <TableCell>
                          {editingSalesperson === client.client ? (
                            <Input
                              value={clientSalespersons[client.client] || ""}
                              onChange={(e) =>
                                setClientSalespersons((prev) => ({
                                  ...prev,
                                  [client.client]: e.target.value,
                                }))
                              }
                              onBlur={() => handleSalespersonSave(client.client, clientSalespersons[client.client] || "")}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleSalespersonSave(client.client, clientSalespersons[client.client] || "");
                                } else if (e.key === "Escape") {
                                  setEditingSalesperson(null);
                                }
                              }}
                              autoFocus
                              className="h-8 w-full"
                              placeholder="Digite o comercial..."
                            />
                          ) : (
                            <div
                              onDoubleClick={() => setEditingSalesperson(client.client)}
                              className="cursor-pointer px-2 py-1 rounded hover:bg-muted min-h-[32px] flex items-center"
                            >
                              {clientSalespersons[client.client] || (
                                <span className="text-muted-foreground text-sm">Clique duas vezes para editar</span>
                              )}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openDetail(client.clientKey)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            Ver detalhado
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Detalhado - {selectedClient?.split('|')[0]}</DialogTitle>
            <DialogDescription className="flex items-center justify-between gap-4 flex-wrap">
              <span>Estimativa e realizado para o mês selecionado.</span>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-muted-foreground">Mês:</span>
                <Select value={monthFilter} onValueChange={setMonthFilter}>
                  <SelectTrigger className="h-8 w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {getLast12Months().map((month) => (
                      <SelectItem key={month.value} value={month.value}>
                        {month.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </DialogDescription>
          </DialogHeader>
          {selectedClient && (
            <div className="mt-4 space-y-6">
              {(() => {
                const monthStats = currentMonthStats[selectedClient] ?? {
                  monthVolume: 0,
                  monthRevenue: 0,
                  monthCount: 0,
                  monthTaxes: 0,
                  monthReceitaBruta: 0,
                };
                // Usar apenas o nome do cliente como chave, sem mês
                const displayName = selectedClient.split('|')[0];
                const estimateString = clientEstimates[displayName] ?? "";
                const estimateValue =
                  estimateString.trim() === "" ? 0 : parseFloat(estimateString.replace(",", ".")) || 0;
                const agg = clientAggregations.find((c) => c.clientKey === selectedClient);
                const avgMargin = agg?.avgMargin ?? 0;
                const estimatedRevenue = estimateValue * avgMargin;

                return (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader className="pb-2 flex items-center justify-between gap-2">
                          <CardTitle className="text-sm font-medium">Estimativa de volumetria mensal (R$)</CardTitle>
                          <div className="flex items-center gap-2">
                            {estimateMode === "view" ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEstimateMode("edit")}
                                className="h-7 px-2 text-xs"
                              >
                                Editar
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="default"
                                disabled={savingEstimate}
                                onClick={async () => {
                                  try {
                                    setSavingEstimate(true);
                                    const volumeEstimate = estimateValue;
                                    const revenueEstimate = estimatedRevenue;
                                    await fetch("/api/commercial-estimates", {
                                      method: "POST",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({
                                        clientName: selectedClient,
                                        volumeEstimate,
                                        revenueEstimate,
                                      }),
                                    });
                                    setClientEstimates((prev) => ({
                                      ...prev,
                                      [selectedClient]: estimateString,
                                    }));
                                    setEstimateMode("view");
                                    toast({
                                      title: "Estimativa salva",
                                      description: "A estimativa de volumetria e receita foi registrada para este cliente e será aplicada a todos os meses.",
                                    });
                                  } catch {
                                    toast({
                                      variant: "destructive",
                                      title: "Erro ao salvar estimativa",
                                      description: "Tente novamente em alguns instantes.",
                                    });
                                  } finally {
                                    setSavingEstimate(false);
                                  }
                                }}
                                className="h-7 px-2 text-xs"
                              >
                                {savingEstimate ? "Salvando..." : "Confirmar"}
                              </Button>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent>
                          {estimateMode === "view" ? (
                            <div className="text-2xl font-bold">
                              {estimateValue.toLocaleString("pt-BR", {
                                style: "currency",
                                currency: "BRL",
                              })}
                            </div>
                          ) : (
                            <Input
                              type="number"
                              inputMode="decimal"
                              step="0.01"
                              value={estimateString}
                              onChange={(e) =>
                                setClientEstimates((prev) => ({
                                  ...prev,
                                  [displayName]: e.target.value,
                                }))
                              }
                              className="h-9 max-w-xs text-right"
                              placeholder="0,00"
                            />
                          )}
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-2 flex items-center justify-between gap-2">
                          <CardTitle className="text-sm font-medium">Volumetria feita no mês (R$)</CardTitle>
                          {estimateValue > 0 && (
                            <span
                              className={
                                monthStats.monthVolume >= estimateValue
                                  ? "text-xs font-semibold text-emerald-600"
                                  : "text-xs font-semibold text-red-600"
                              }
                            >
                              {(() => {
                                const percent = (monthStats.monthVolume / estimateValue) * 100;
                                const remaining = Math.max(0, 100 - percent);
                                return `${remaining.toFixed(0)}% para bater a meta`;
                              })()}
                            </span>
                          )}
                        </CardHeader>
                        <CardContent>
                          <div
                            className={
                              "text-2xl font-bold " +
                              (estimateValue > 0 && monthStats.monthVolume < estimateValue
                                ? "text-red-600"
                                : estimateValue > 0
                                  ? "text-emerald-600"
                                  : "")
                            }
                          >
                            {monthStats.monthVolume.toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-2 flex items-center justify-between gap-2">
                          <CardTitle className="text-sm font-medium">Estimativa de receita mensal (R$)</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">
                            {estimatedRevenue.toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Baseado na margem média histórica do cliente.
                          </p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-2 flex items-center justify-between gap-2">
                          <CardTitle className="text-sm font-medium">Receita feita no mês (R$)</CardTitle>
                          {estimatedRevenue > 0 && (
                            <span
                              className={
                                monthStats.monthRevenue >= estimatedRevenue
                                  ? "text-xs font-semibold text-emerald-600"
                                  : "text-xs font-semibold text-red-600"
                              }
                            >
                              {(() => {
                                const percent = (monthStats.monthRevenue / estimatedRevenue) * 100;
                                const remaining = Math.max(0, 100 - percent);
                                return `${remaining.toFixed(0)}% para bater a meta`;
                              })()}
                            </span>
                          )}
                        </CardHeader>
                        <CardContent>
                          <div
                            className={
                              "text-2xl font-bold " +
                              (estimatedRevenue > 0 && monthStats.monthRevenue < estimatedRevenue
                                ? "text-red-600"
                                : estimatedRevenue > 0
                                  ? "text-emerald-600"
                                  : "")
                            }
                          >
                            {monthStats.monthRevenue.toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Os valores consideram todas as operações do mês corrente para este cliente.
                    </p>
                  </>
                );
              })()}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
