"use client";

import { useEffect, useMemo, useState } from "react";
import { subDays, startOfDay, format as formatDate, isBefore, isAfter, addDays } from "date-fns";
import { Loader2, TrendingUp, BarChart2, ArrowUpDown, ArrowUp, ArrowDown, Search, Eye } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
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

export default function CommercialDashboard() {
  const { toast } = useToast();
  const [operations, setOperations] = useState<Operation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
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

  const clientAggregations = useMemo(() => {
    const map = new Map<
      string,
      {
        client: string;
        volume: number;
        count: number;
      }
    >();

    filteredOperations.forEach((op) => {
      const client = op.companyName || op.customer || "Cliente não informado";
      const current = map.get(client) ?? { client, volume: 0, count: 0 };
      current.volume += computeVolume(op);
      current.count += 1;
      map.set(client, current);
    });

    return Array.from(map.values());
  }, [filteredOperations]);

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
        if (sortField === "client") {
          comparison = a.client.localeCompare(b.client, "pt-BR");
        } else if (sortField === "volume") {
          comparison = a.volume - b.volume;
        } else if (sortField === "count") {
          comparison = a.count - b.count;
        }
        return sortDirection === "asc" ? comparison : -comparison;
      });
    } else {
      // Ordenação padrão por volume (maior para menor)
      result.sort((a, b) => b.volume - a.volume);
    }

    return result;
  }, [clientAggregations, searchQuery, sortField, sortDirection]);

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

  const handleViewDetails = (clientName: string) => {
    setSelectedClient(clientName);
    setIsDetailDialogOpen(true);
  };

  const clientDetailOperations = useMemo(() => {
    if (!selectedClient) return [];
    return filteredOperations.filter(
      (op) => (op.companyName || op.customer || "Cliente não informado") === selectedClient
    );
  }, [filteredOperations, selectedClient]);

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
          <CardDescription>Detalhamento de volumetria e quantidade de operações por cliente</CardDescription>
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
              {searchQuery ? "Nenhum cliente encontrado com o termo pesquisado." : "Nenhum cliente com operações no período selecionado."}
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
                        Volumetria (R$)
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
                        Qtd. Operações
                        {getSortIcon("count")}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">Detalhado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedAndFilteredClients.map((client) => (
                    <TableRow key={client.client}>
                      <TableCell className="font-medium">{client.client}</TableCell>
                      <TableCell className="text-right">{client.volume.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</TableCell>
                      <TableCell className="text-right">{client.count}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(client.client)}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          Ver detalhes
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalhamento - {selectedClient}</DialogTitle>
            <DialogDescription>
              Operações do cliente no período de {rangeLabel}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            {clientDetailOperations.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma operação encontrada para este cliente no período selecionado.</p>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Total de Operações</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{clientDetailOperations.length}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Volumetria Total</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {clientDetailOperations
                          .reduce((sum, op) => sum + computeVolume(op), 0)
                          .toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                      </div>
                    </CardContent>
                  </Card>
                </div>
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Moeda</TableHead>
                        <TableHead className="text-right">Valor Moeda</TableHead>
                        <TableHead className="text-right">Valor BRL</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {clientDetailOperations
                        .sort((a, b) => {
                          const dateA = a.date instanceof Date ? a.date : new Date(a.date);
                          const dateB = b.date instanceof Date ? b.date : new Date(b.date);
                          return dateB.getTime() - dateA.getTime();
                        })
                        .map((op, idx) => (
                          <TableRow key={op.id || idx}>
                            <TableCell>
                              {op.date
                                ? formatDate(op.date instanceof Date ? op.date : new Date(op.date), "dd/MM/yyyy")
                                : "-"}
                            </TableCell>
                            <TableCell>{op.operationType || "-"}</TableCell>
                            <TableCell>{op.currency || "-"}</TableCell>
                            <TableCell className="text-right">
                              {op.currencyValue
                                ? op.currencyValue.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                : "-"}
                            </TableCell>
                            <TableCell className="text-right">
                              {computeVolume(op).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                            </TableCell>
                            <TableCell>{op.status || "-"}</TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}