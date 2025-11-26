"use client";

import { useEffect, useMemo, useState } from "react";
import { subDays, startOfDay, startOfMonth, endOfMonth, format as formatDate, isBefore, isAfter, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Loader2, TrendingUp, BarChart2, ArrowUpDown, ArrowUp, ArrowDown, Search, Eye } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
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

type SortField = "client" | "volume" | "count";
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
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [dateRange, setDateRange] = useState(() => {
    const to = startOfDay(new Date());
    const from = startOfDay(subDays(to, DEFAULT_RANGE_DAYS));
    return { from, to };
  });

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
    if (typeof operation.receitaBruta === "number") return operation.receitaBruta;
    if (typeof operation.spreadBRL === "number") return operation.spreadBRL;
    const volume = computeVolume(operation);
    if (typeof operation.spreadPercent === "number") {
      return volume * operation.spreadPercent;
    }
    return 0;
  };

  const [periodFilter, setPeriodFilter] = useState<"today" | "last7" | "last30" | "last60" | "currentMonth" | "custom">("currentMonth");
  const [customMonthFilter, setCustomMonthFilter] = useState(() => {
    const now = new Date();
    return formatDate(now, "yyyy-MM");
  });

  const [savingEstimate, setSavingEstimate] = useState(false);
  const [estimateMode, setEstimateMode] = useState<"view" | "edit">("edit");

  const periodRange = useMemo(() => {
    const now = new Date();
    const today = startOfDay(now);
    
    switch (periodFilter) {
      case "today":
        return { from: today, to: today };
      case "last7":
        return { from: startOfDay(subDays(today, 6)), to: today };
      case "last30":
        return { from: startOfDay(subDays(today, 29)), to: today };
      case "last60":
        return { from: startOfDay(subDays(today, 59)), to: today };
      case "currentMonth":
        return { from: startOfMonth(now), to: endOfMonth(now) };
      case "custom": {
        const [year, month] = customMonthFilter.split("-").map(Number);
        if (!year || !month) return { from: startOfMonth(now), to: endOfMonth(now) };
        return { from: startOfMonth(new Date(year, month - 1, 1)), to: endOfMonth(new Date(year, month - 1, 1)) };
      }
      default:
        return { from: startOfMonth(now), to: endOfMonth(now) };
    }
  }, [periodFilter, customMonthFilter]);

  const monthStart = periodRange.from;
  const monthEnd = periodRange.to;

  const clientAggregations = useMemo(() => {
    const map = new Map<
      string,
      {
        client: string;
        volume: number;
        count: number;
        revenue: number;
        avgMargin: number;
      }
    >();

    filteredOperations.forEach((op) => {
      const client = op.companyName || op.customer || "Cliente não informado";
      const volume = computeVolume(op);
      const revenue = computeRevenue(op);
      const current =
        map.get(client) ?? { client, volume: 0, count: 0, revenue: 0, avgMargin: 0 };
      current.volume += volume;
      current.count += 1;
      current.revenue += revenue;
      map.set(client, current);
    });

    return Array.from(map.values()).map((item) => ({
      ...item,
      avgMargin: item.volume > 0 ? item.revenue / item.volume : 0,
    }));
  }, [filteredOperations]);

  const currentMonthStats = useMemo(() => {
    const map = new Map<
      string,
      {
        monthVolume: number;
        monthRevenue: number;
        monthCount: number;
      }
    >();

    operations.forEach((op) => {
      if (!op.date) return;
      const d = op.date instanceof Date ? op.date : new Date(op.date);
      if (d < monthStart || d > monthEnd) return;
      const client = op.companyName || op.customer || "Cliente não informado";
      const volume = computeVolume(op);
      const revenue = computeRevenue(op);
      const current =
        map.get(client) ?? { monthVolume: 0, monthRevenue: 0, monthCount: 0 };
      current.monthVolume += volume;
      current.monthRevenue += revenue;
      current.monthCount += 1;
      map.set(client, current);
    });

    const obj: Record<
      string,
      { monthVolume: number; monthRevenue: number; monthCount: number }
    > = {};
    map.forEach((value, key) => {
      obj[key] = value;
    });
    return obj;
  }, [operations, monthStart, monthEnd]);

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
        const aMonth = currentMonthStats[a.client] ?? {
          monthVolume: 0,
          monthRevenue: 0,
          monthCount: 0,
        };
        const bMonth = currentMonthStats[b.client] ?? {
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
        }
        return sortDirection === "asc" ? comparison : -comparison;
      });
    } else {
      // Ordenação padrão por volume (maior para menor) usando mês atual
      result.sort((a, b) => {
        const aMonth = currentMonthStats[a.client]?.monthVolume ?? 0;
        const bMonth = currentMonthStats[b.client]?.monthVolume ?? 0;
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

  const openDetail = (clientName: string) => {
    setSelectedClient(clientName);
    setIsDetailDialogOpen(true);
    setEstimateMode("edit");
  };

  // Carregar estimativa salva quando o modal abre ou quando cliente/mês muda
  useEffect(() => {
    if (!selectedClient || !isDetailDialogOpen) return;

    const loadEstimate = async () => {
      try {
        const monthKey = periodFilter === "custom" ? customMonthFilter : formatDate(new Date(), "yyyy-MM");
        const res = await fetch(`/api/commercial-estimates?clientName=${encodeURIComponent(selectedClient)}&month=${monthKey}`);
        const data = await res.json();
        
        if (data.ok && data.estimate && typeof data.estimate.volumeEstimate === "number") {
          const estimateValue = data.estimate.volumeEstimate.toFixed(2).replace(".", ",");
          const monthKeyForState = `${selectedClient}-${monthKey}`;
          setClientEstimates((prev) => ({
            ...prev,
            [monthKeyForState]: estimateValue,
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
  }, [selectedClient, isDetailDialogOpen, periodFilter, customMonthFilter]);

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

  const rangeLabel = useMemo(() => {
    return `${formatDate(dateRange.from, "dd/MM/yyyy")} — ${formatDate(dateRange.to, "dd/MM/yyyy")}`;
  }, [dateRange]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Visão Comercial</h2>
          <p className="text-sm text-muted-foreground">Acompanhamento por cliente dentro do período selecionado.</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Período:</span>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="font-normal">
                {rangeLabel}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="range"
                numberOfMonths={2}
                selected={{ from: dateRange.from, to: dateRange.to }}
                onSelect={(range: any) => {
                  if (!range?.from || !range?.to) return;
                  setDateRange({ from: startOfDay(range.from), to: startOfDay(range.to) });
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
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
                    <TableHead className="text-right">Detalhado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedAndFilteredClients.map((client) => {
                    const monthStats = currentMonthStats[client.client] ?? {
                      monthVolume: 0,
                      monthRevenue: 0,
                      monthCount: 0,
                    };

                    return (
                      <TableRow key={client.client}>
                        <TableCell className="font-medium">{client.client}</TableCell>
                        <TableCell className="text-right">
                          {monthStats.monthVolume.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          })}
                        </TableCell>
                        <TableCell className="text-right">{monthStats.monthCount}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openDetail(client.client)}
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
            <DialogTitle>Detalhado - {selectedClient}</DialogTitle>
            <DialogDescription className="space-y-3">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <span>Estimativa e realizado para o período selecionado.</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-muted-foreground">Período:</span>
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    variant={periodFilter === "today" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPeriodFilter("today")}
                    className="h-7 text-xs"
                  >
                    Hoje
                  </Button>
                  <Button
                    variant={periodFilter === "last7" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPeriodFilter("last7")}
                    className="h-7 text-xs"
                  >
                    Última semana
                  </Button>
                  <Button
                    variant={periodFilter === "last30" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPeriodFilter("last30")}
                    className="h-7 text-xs"
                  >
                    30 dias
                  </Button>
                  <Button
                    variant={periodFilter === "last60" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPeriodFilter("last60")}
                    className="h-7 text-xs"
                  >
                    60 dias
                  </Button>
                  <Button
                    variant={periodFilter === "currentMonth" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPeriodFilter("currentMonth")}
                    className="h-7 text-xs"
                  >
                    Mês atual
                  </Button>
                  <Button
                    variant={periodFilter === "custom" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPeriodFilter("custom")}
                    className="h-7 text-xs"
                  >
                    Mês específico
                  </Button>
                </div>
                {periodFilter === "custom" && (
                  <Select value={customMonthFilter} onValueChange={setCustomMonthFilter}>
                    <SelectTrigger className="h-7 w-36 text-xs">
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
                )}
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
                };
                const monthKeyForApi = periodFilter === "custom" ? customMonthFilter : formatDate(new Date(), "yyyy-MM");
                const monthKey = `${selectedClient}-${monthKeyForApi}`;
                const estimateString = clientEstimates[monthKey] ?? "";
                const estimateValue =
                  estimateString.trim() === "" ? 0 : parseFloat(estimateString.replace(",", ".")) || 0;
                const agg = clientAggregations.find((c) => c.client === selectedClient);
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
                                    const monthKeyForApi = periodFilter === "custom" ? customMonthFilter : formatDate(new Date(), "yyyy-MM");
                                    await fetch("/api/commercial-estimates", {
                                      method: "POST",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({
                                        clientName: selectedClient,
                                        month: monthKeyForApi,
                                        volumeEstimate,
                                        revenueEstimate,
                                      }),
                                    });
                                    setClientEstimates((prev) => ({
                                      ...prev,
                                      [monthKey]: estimateString,
                                    }));
                                    setEstimateMode("view");
                                    toast({
                                      title: "Estimativa salva",
                                      description: "A estimativa de volumetria e receita foi registrada para este mês.",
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
                                  [monthKey]: e.target.value,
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