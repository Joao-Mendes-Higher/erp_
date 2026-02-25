"use client";

import { useEffect, useMemo, useState } from "react";
import { startOfDay, startOfMonth, endOfMonth, format as formatDate, isBefore, isAfter } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Loader2, ArrowUpDown, ArrowUp, ArrowDown, Search, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getOperations } from "@/services/operationService";
import type { Operation } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

type SortField = "client" | "volume" | "count" | "receitaBruta" | "taxas" | "receita";
type SortDirection = "asc" | "desc" | null;

// Alíquotas individuais de impostos (espelhando do finance-dashboard)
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
    return { total };
}

function getLast12Months(): Array<{ value: string; label: string }> {
    const months: Array<{ value: string; label: string }> = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({
            value: formatDate(d, "yyyy-MM"),
            label: formatDate(d, "MMMM yyyy", { locale: ptBR }),
        });
    }
    return months;
}

export default function FinanceClients() {
    const { toast } = useToast();
    const [operations, setOperations] = useState<Operation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [sortField, setSortField] = useState<SortField | null>(null);
    const [sortDirection, setSortDirection] = useState<SortDirection>(null);
    const [selectedClient, setSelectedClient] = useState<string | null>(null);
    const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
    const [feesMap, setFeesMap] = useState<Map<string, number>>(new Map());

    const [monthFilter, setMonthFilter] = useState(() => formatDate(new Date(), "yyyy-MM"));
    const months = useMemo(() => getLast12Months(), []);

    const monthStart = useMemo(() => {
        const [year, month] = monthFilter.split("-").map(Number);
        return startOfMonth(new Date(year, month - 1, 1));
    }, [monthFilter]);

    const monthEnd = useMemo(() => {
        const [year, month] = monthFilter.split("-").map(Number);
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

    const filteredOperations = useMemo(() => {
        return operations.filter((op) => {
            if (!op.date) return false;
            const opDate = startOfDay(op.date instanceof Date ? op.date : new Date(op.date));
            return !isBefore(opDate, monthStart) && !isAfter(opDate, monthEnd);
        });
    }, [operations, monthStart, monthEnd]);

    const computeVolume = (operation: Operation) => {
        const { operationValue, brlValue, currencyValue, clientRate } = operation;
        const fallback = currencyValue && clientRate ? currencyValue * clientRate : 0;
        const value = operationValue ?? brlValue ?? fallback;
        return Number.isFinite(value) ? value : 0;
    };

    // Inferir repasse Higher (espelhado do finance-dashboard)
    const inferRepasseHigherPercent = (op: Operation): number => {
        if (op.modality === 'Câmbio') {
            const p = op.repasse ?? 0;
            return p <= 40 ? Math.max(0, 100 - p) : p;
        }
        if (op.modality === 'OTC' && op.otcType === 'Indicador') {
            const indicadorPercent = op.repasse ?? 0;
            return Math.max(0, 100 - indicadorPercent);
        }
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

    const computeReceitaBruta = (op: Operation): number => {
        return op.receitaBruta ?? (op.spreadBRL !== undefined
            ? op.spreadBRL
            : (op.operationValue !== undefined && op.spreadPercent !== undefined
                ? op.operationValue * op.spreadPercent
                : 0));
    };

    const computeTaxasTotal = (op: Operation): number => {
        if (op.status !== 'Concluída') return 0;
        const lucroBruto = computeReceitaBruta(op);
        const configuredFeePercent = feesMap.get((op.bank || '').toLowerCase());
        let repasseHigherPercent = configuredFeePercent !== undefined
            ? Math.max(0, 100 - configuredFeePercent)
            : inferRepasseHigherPercent(op);
        const repasseHigherValor = lucroBruto * (repasseHigherPercent / 100);
        const corretoraValor = lucroBruto - repasseHigherValor;
        const pixProviderFeeBRL = calcPixProviderFeeBRL(op);
        const taxes = calcTaxes(repasseHigherValor, op.modality);
        let total = corretoraValor + taxes.total + pixProviderFeeBRL;

        // Incluir repasse para indicador
        if (op.modality === 'OTC' && op.otcType === 'Indicador') {
            const receitaLiquidaTotal = repasseHigherValor - (taxes.total + pixProviderFeeBRL);
            const repasseIndicadorPercent = op.repasse ?? 0;
            total += receitaLiquidaTotal * (repasseIndicadorPercent / 100);
        }

        return total;
    };

    const computeReceitaLiquida = (op: Operation): number => {
        if (op.status !== 'Concluída') return 0;
        const lucroBruto = computeReceitaBruta(op);
        const configuredFeePercent = feesMap.get((op.bank || '').toLowerCase());
        let repasseHigherPercent = configuredFeePercent !== undefined
            ? Math.max(0, 100 - configuredFeePercent)
            : inferRepasseHigherPercent(op);
        const repasseHigherValor = lucroBruto * (repasseHigherPercent / 100);
        const pixProviderFeeBRL = calcPixProviderFeeBRL(op);
        const taxes = calcTaxes(repasseHigherValor, op.modality);
        const receitaLiquidaTotal = repasseHigherValor - (taxes.total + pixProviderFeeBRL);

        if (op.modality === 'OTC' && op.otcType === 'Indicador') {
            const repasseIndicadorPercent = op.repasse ?? 0;
            const repasseIndicadorValor = receitaLiquidaTotal * (repasseIndicadorPercent / 100);
            return receitaLiquidaTotal - repasseIndicadorValor;
        }
        return receitaLiquidaTotal;
    };

    const clientAggregations = useMemo(() => {
        const map = new Map<
            string,
            {
                client: string;
                cnpj: string;
                clientKey: string;
                volume: number;
                count: number;
                receitaBruta: number;
                taxas: number;
                receita: number;
            }
        >();

        filteredOperations.forEach((op) => {
            const client = op.companyName || op.customer || "Cliente não informado";
            const cnpj = (op.cnpj || '').trim();
            const clientKey = `${client}|${cnpj}`;
            const volume = computeVolume(op);
            const receitaBruta = computeReceitaBruta(op);
            const taxas = computeTaxasTotal(op);
            const receita = computeReceitaLiquida(op);
            const current =
                map.get(clientKey) ?? { client, cnpj, clientKey, volume: 0, count: 0, receitaBruta: 0, taxas: 0, receita: 0 };
            current.volume += volume;
            current.count += 1;
            current.receitaBruta += receitaBruta;
            current.taxas += taxas;
            current.receita += receita;
            map.set(clientKey, current);
        });

        return Array.from(map.values());
    }, [filteredOperations, feesMap]);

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

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            result = result.filter((item) => item.client.toLowerCase().includes(query));
        }

        if (sortField && sortDirection) {
            result.sort((a, b) => {
                let comparison = 0;
                if (sortField === "client") {
                    comparison = a.client.localeCompare(b.client, "pt-BR");
                } else {
                    comparison = (a[sortField] as number) - (b[sortField] as number);
                }
                return sortDirection === "asc" ? comparison : -comparison;
            });
        } else {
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

    const openDetail = (clientKey: string) => {
        setSelectedClient(clientKey);
        setIsDetailDialogOpen(true);
    };

    // Operações do cliente selecionado no período
    const clientOperations = useMemo(() => {
        if (!selectedClient) return [];
        const [selName, selCnpj] = selectedClient.split('|');
        return filteredOperations.filter((op) => {
            const clientName = op.companyName || op.customer || "Cliente não informado";
            const cnpj = (op.cnpj || '').trim();
            return clientName === selName && cnpj === (selCnpj || '');
        });
    }, [filteredOperations, selectedClient]);

    const toBRL = (n: number) =>
        n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Link href="/financeiro/dashboard">
                        <Button variant="outline" size="icon" className="h-9 w-9">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight">Volumetria dos Clientes</h2>
                        <p className="text-sm text-muted-foreground">Volumetria e receita por cliente no mês selecionado.</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Mês:</span>
                    <Select value={monthFilter} onValueChange={setMonthFilter}>
                        <SelectTrigger className="h-9 w-[200px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {months.map((m) => (
                                <SelectItem key={m.value} value={m.value} className="capitalize">
                                    {m.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Clientes no período</CardTitle>
                    <CardDescription>Volumetria, receita bruta, taxas/tarifas e receita líquida por cliente.</CardDescription>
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
                            {searchQuery ? "Nenhum cliente encontrado com o termo pesquisado." : "Nenhum cliente com operações no mês selecionado."}
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>
                                            <Button variant="ghost" size="sm" className="h-8 -ml-3 hover:bg-transparent" onClick={() => handleSort("client")}>
                                                Cliente
                                                {getSortIcon("client")}
                                            </Button>
                                        </TableHead>
                                        <TableHead className="text-right">
                                            <Button variant="ghost" size="sm" className="h-8 -mr-3 hover:bg-transparent" onClick={() => handleSort("volume")}>
                                                Volumetria (R$)
                                                {getSortIcon("volume")}
                                            </Button>
                                        </TableHead>
                                        <TableHead className="text-right">
                                            <Button variant="ghost" size="sm" className="h-8 -mr-3 hover:bg-transparent" onClick={() => handleSort("count")}>
                                                Qtd. operações
                                                {getSortIcon("count")}
                                            </Button>
                                        </TableHead>
                                        <TableHead className="text-right">
                                            <Button variant="ghost" size="sm" className="h-8 -mr-3 hover:bg-transparent" onClick={() => handleSort("receitaBruta")}>
                                                Receita Bruta
                                                {getSortIcon("receitaBruta")}
                                            </Button>
                                        </TableHead>
                                        <TableHead className="text-right">
                                            <Button variant="ghost" size="sm" className="h-8 -mr-3 hover:bg-transparent" onClick={() => handleSort("taxas")}>
                                                Taxas/Tarifas
                                                {getSortIcon("taxas")}
                                            </Button>
                                        </TableHead>
                                        <TableHead className="text-right">
                                            <Button variant="ghost" size="sm" className="h-8 -mr-3 hover:bg-transparent" onClick={() => handleSort("receita")}>
                                                Receita Líquida
                                                {getSortIcon("receita")}
                                            </Button>
                                        </TableHead>
                                        <TableHead className="text-right">Detalhado</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {sortedAndFilteredClients.map((client) => {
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
                                                <TableCell className="text-right">{toBRL(client.volume)}</TableCell>
                                                <TableCell className="text-right">{client.count}</TableCell>
                                                <TableCell className="text-right">{toBRL(client.receitaBruta)}</TableCell>
                                                <TableCell className="text-right">
                                                    <span className="text-red-600">{toBRL(client.taxas)}</span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <span className={client.receita >= 0 ? "text-emerald-600 font-semibold" : "text-red-600 font-semibold"}>
                                                        {toBRL(client.receita)}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => openDetail(client.clientKey)}
                                                    >
                                                        Ver operações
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
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
                    <DialogHeader>
                        <DialogTitle>Operações - {selectedClient?.split('|')[0]}</DialogTitle>
                        <DialogDescription>
                            Todas as operações deste cliente no mês selecionado.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedClient && (
                        <div className="mt-4">
                            {clientOperations.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-8">
                                    Nenhuma operação encontrada para este cliente no mês.
                                </p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Data</TableHead>
                                                <TableHead>Tipo</TableHead>
                                                <TableHead>Modalidade</TableHead>
                                                <TableHead>Moeda</TableHead>
                                                <TableHead className="text-right">Valor (BRL)</TableHead>
                                                <TableHead className="text-right">Receita Líquida</TableHead>
                                                <TableHead>Status</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {clientOperations.map((op) => {
                                                const volume = computeVolume(op);
                                                const receita = computeReceitaLiquida(op);
                                                return (
                                                    <TableRow key={op.id}>
                                                        <TableCell>
                                                            {formatDate(
                                                                op.date instanceof Date ? op.date : new Date(op.date),
                                                                "dd/MM/yyyy"
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="capitalize">{op.operationType}</TableCell>
                                                        <TableCell>
                                                            <Badge variant="outline">{op.modality}</Badge>
                                                            {op.modality === 'OTC' && op.otcType && (
                                                                <span className="ml-1 text-xs text-muted-foreground">({op.otcType})</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>{op.currency}</TableCell>
                                                        <TableCell className="text-right">{toBRL(volume)}</TableCell>
                                                        <TableCell className="text-right">
                                                            <span className={receita >= 0 ? "text-emerald-600 font-medium" : "text-red-600 font-medium"}>
                                                                {toBRL(receita)}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge
                                                                variant={
                                                                    op.status === "Concluída"
                                                                        ? "default"
                                                                        : op.status === "Stand by"
                                                                            ? "secondary"
                                                                            : "outline"
                                                                }
                                                                className="capitalize"
                                                            >
                                                                {op.status}
                                                            </Badge>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
