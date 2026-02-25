"use client";

import { useEffect, useMemo, useState } from "react";
import { startOfMonth, endOfMonth, format as formatDate } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getOperations } from "@/services/operationService";
import type { Operation } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";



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

function computeRevenue(operation: Operation): number {
  if (typeof operation.receitaLiquida === "number") return operation.receitaLiquida;
  if (typeof operation.receitaBruta === "number") return operation.receitaBruta;
  if (typeof operation.spreadBRL === "number") return operation.spreadBRL;
  const volume = operation.operationValue ?? operation.brlValue ?? 0;
  if (typeof operation.spreadPercent === "number" && volume > 0) {
    return volume * operation.spreadPercent;
  }
  return 0;
}

export default function CommercialWallet() {
  const { toast } = useToast();
  const [operations, setOperations] = useState<Operation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [monthFilter, setMonthFilter] = useState(() => {
    const now = new Date();
    return formatDate(now, "yyyy-MM");
  });
  const [clientSalespersons, setClientSalespersons] = useState<Record<string, string>>({});
  const [salespersonCommissions, setSalespersonCommissions] = useState<Record<string, number>>({});
  const [editingCommission, setEditingCommission] = useState<string | null>(null);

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

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const data = await getOperations();
        setOperations(data);
      } catch (error) {
        console.error("Erro ao buscar operações", error);
        toast({
          variant: "destructive",
          title: "Falha ao carregar dados",
          description: "Não foi possível carregar as operações.",
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [toast]);

  // Carregar comerciais por cliente
  useEffect(() => {
    const loadSalespersons = async () => {
      const clients = new Set<string>();
      operations.forEach((op) => {
        const client = op.companyName || op.customer || "Cliente não informado";
        clients.add(client);
      });

      const salespersonsMap: Record<string, string> = {};
      await Promise.all(
        Array.from(clients).map(async (clientName) => {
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

    if (operations.length > 0) {
      loadSalespersons();
    }
  }, [operations]);

  // Carregar comissões
  useEffect(() => {
    const loadCommissions = async () => {
      const salespersons = new Set<string>();
      Object.values(clientSalespersons).forEach((sp) => {
        if (sp) salespersons.add(sp);
      });

      const commissionsMap: Record<string, number> = {};
      await Promise.all(
        Array.from(salespersons).map(async (salesperson) => {
          try {
            const res = await fetch(`/api/salesperson-commission?salesperson=${encodeURIComponent(salesperson)}`);
            const data = await res.json();
            if (data.ok && typeof data.commissionPercent === "number") {
              commissionsMap[salesperson] = data.commissionPercent;
            }
          } catch (error) {
            console.error(`Erro ao carregar comissão para ${salesperson}:`, error);
          }
        })
      );

      setSalespersonCommissions((prev) => ({ ...prev, ...commissionsMap }));
    };

    if (Object.keys(clientSalespersons).length > 0) {
      loadCommissions();
    }
  }, [clientSalespersons]);

  // Agrupar operações por comercial
  const salespersonData = useMemo(() => {
    const revenueMap = new Map<string, number>();
    const clientMap = new Map<string, Set<string>>();

    operations.forEach((op) => {
      if (!op.date) return;
      const opDate = op.date instanceof Date ? op.date : new Date(op.date);
      if (opDate < monthStart || opDate > monthEnd) return;

      const client = op.companyName || op.customer || "Cliente não informado";
      const salesperson = clientSalespersons[client];
      if (!salesperson) return;

      const revenue = computeRevenue(op);
      revenueMap.set(salesperson, (revenueMap.get(salesperson) || 0) + revenue);

      if (!clientMap.has(salesperson)) {
        clientMap.set(salesperson, new Set());
      }
      clientMap.get(salesperson)!.add(client);
    });

    return Array.from(revenueMap.entries())
      .map(([salesperson, revenue]) => ({
        salesperson,
        revenue,
        clientCount: clientMap.get(salesperson)?.size || 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [operations, monthStart, monthEnd, clientSalespersons]);

  const handleCommissionSave = async (salesperson: string, commissionPercent: number) => {
    try {
      await fetch("/api/salesperson-commission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ salesperson, commissionPercent }),
      });
      setSalespersonCommissions((prev) => ({
        ...prev,
        [salesperson]: commissionPercent,
      }));
      setEditingCommission(null);
      toast({
        title: "Comissão salva",
        description: "A porcentagem de comissão foi atualizada.",
      });
    } catch (error) {
      console.error("Erro ao salvar comissão:", error);
      toast({
        variant: "destructive",
        title: "Erro ao salvar comissão",
        description: "Não foi possível salvar a porcentagem de comissão.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/comercial/dashboard">
          <Button variant="outline" size="icon" className="h-9 w-9">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Carteira Comercial</h2>
          <p className="text-sm text-muted-foreground">
            Receita líquida e comissões por comercial responsável.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Mês:</span>
          <Select value={monthFilter} onValueChange={setMonthFilter}>
            <SelectTrigger className="h-9 w-40">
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
      </div>

      {isLoading ? (
        <div className="flex h-48 items-center justify-center text-muted-foreground" >
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Carregando dados...
        </div>
      ) : salespersonData.length === 0 ? (
        <Card>
          <CardContent className="py-8">
            <p className="text-sm text-muted-foreground text-center">
              Nenhum dado encontrado para o período selecionado.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Comercial</TableHead>
                    <TableHead className="text-right">Qtd. Clientes</TableHead>
                    <TableHead className="text-right">Receita Líquida (R$)</TableHead>
                    <TableHead className="text-right">% Comissão</TableHead>
                    <TableHead className="text-right">Comissão (R$)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salespersonData.map((item) => {
                    const commissionPercent = salespersonCommissions[item.salesperson] ?? 0;
                    const commissionValue = (item.revenue * commissionPercent) / 100;

                    return (
                      <TableRow key={item.salesperson}>
                        <TableCell className="font-medium">{item.salesperson}</TableCell>
                        <TableCell className="text-right">{item.clientCount}</TableCell>
                        <TableCell className="text-right">
                          {item.revenue.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          })}
                        </TableCell>
                        <TableCell className="text-right">
                          {editingCommission === item.salesperson ? (
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              max="100"
                              value={commissionPercent || ""}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setSalespersonCommissions((prev) => ({
                                  ...prev,
                                  [item.salesperson]: value,
                                }));
                              }}
                              onBlur={() => handleCommissionSave(item.salesperson, commissionPercent)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleCommissionSave(item.salesperson, commissionPercent);
                                } else if (e.key === "Escape") {
                                  setEditingCommission(null);
                                }
                              }}
                              autoFocus
                              className="h-8 w-24 text-right ml-auto"
                              placeholder="0.00"
                            />
                          ) : (
                            <div
                              onDoubleClick={() => setEditingCommission(item.salesperson)}
                              className="cursor-pointer px-2 py-1 rounded hover:bg-muted min-h-[32px] flex items-center justify-end"
                            >
                              {commissionPercent > 0 ? `${commissionPercent.toFixed(2)}%` : (
                                <span className="text-muted-foreground text-sm">Clique duas vezes para editar</span>
                              )}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {commissionValue.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          })}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )
      }
    </div >
  );
}
