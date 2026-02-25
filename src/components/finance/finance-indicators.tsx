"use client";

import { useEffect, useMemo, useState } from "react";
import { startOfDay, startOfMonth, endOfMonth, format as formatDate, isBefore, isAfter } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Loader2, ArrowLeft, ChevronDown, ChevronRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getOperations } from "@/services/operationService";
import type { Operation } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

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

type ClientData = {
    client: string;
    volume: number;
    count: number;
};

type IndicatorGroup = {
    indicator: string;
    clients: ClientData[];
    totalVolume: number;
    totalCount: number;
};

export default function FinanceIndicators() {
    const { toast } = useToast();
    const [operations, setOperations] = useState<Operation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [monthFilter, setMonthFilter] = useState(() => formatDate(new Date(), "yyyy-MM"));
    const [expandedIndicators, setExpandedIndicators] = useState<Set<string>>(new Set());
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

    const filteredOperations = useMemo(() => {
        return operations.filter((op) => {
            if (!op.date || op.status !== 'Concluída') return false;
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

    const getIndicator = (op: Operation): string => {
        if (op.modality === 'Câmbio') return 'Higher';
        if (op.modality === 'OTC') {
            if (op.otcType === 'Indicador' && op.otcIndicator) return op.otcIndicator;
            return 'Higher'; // Nativa Higher
        }
        return 'Higher';
    };

    const indicatorGroups = useMemo(() => {
        // Group operations by indicator -> client
        const indicatorMap = new Map<string, Map<string, ClientData>>();

        filteredOperations.forEach((op) => {
            const indicator = getIndicator(op);
            const client = op.companyName || op.customer || "Cliente não informado";
            const volume = computeVolume(op);

            if (!indicatorMap.has(indicator)) {
                indicatorMap.set(indicator, new Map());
            }
            const clientMap = indicatorMap.get(indicator)!;
            const current = clientMap.get(client) ?? { client, volume: 0, count: 0 };
            current.volume += volume;
            current.count += 1;
            clientMap.set(client, current);
        });

        // Convert to array and sort
        const groups: IndicatorGroup[] = [];
        indicatorMap.forEach((clientMap, indicator) => {
            const clients = Array.from(clientMap.values()).sort((a, b) => b.volume - a.volume);
            const totalVolume = clients.reduce((acc, c) => acc + c.volume, 0);
            const totalCount = clients.reduce((acc, c) => acc + c.count, 0);
            groups.push({ indicator, clients, totalVolume, totalCount });
        });

        // Sort: Higher first, then alphabetically
        groups.sort((a, b) => {
            if (a.indicator === 'Higher') return -1;
            if (b.indicator === 'Higher') return 1;
            return a.indicator.localeCompare(b.indicator, "pt-BR");
        });

        return groups;
    }, [filteredOperations]);

    const toggleIndicator = (indicator: string) => {
        setExpandedIndicators(prev => {
            const next = new Set(prev);
            if (next.has(indicator)) {
                next.delete(indicator);
            } else {
                next.add(indicator);
            }
            return next;
        });
    };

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
                        <h2 className="text-2xl font-semibold tracking-tight">Indicadores</h2>
                        <p className="text-sm text-muted-foreground">Empresas agrupadas por indicador no mês selecionado.</p>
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

            {isLoading ? (
                <div className="flex h-48 items-center justify-center text-muted-foreground">
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Carregando indicadores...
                </div>
            ) : indicatorGroups.length === 0 ? (
                <Card>
                    <CardContent className="py-12">
                        <p className="text-sm text-muted-foreground text-center">
                            Nenhuma operação concluída encontrada no mês selecionado.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {indicatorGroups.map((group) => {
                        const isExpanded = expandedIndicators.has(group.indicator);
                        return (
                            <Card key={group.indicator}>
                                <CardHeader
                                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                                    onClick={() => toggleIndicator(group.indicator)}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            {isExpanded ? (
                                                <ChevronDown className="h-5 w-5 text-muted-foreground" />
                                            ) : (
                                                <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                            )}
                                            <div>
                                                <CardTitle className="text-lg flex items-center gap-2">
                                                    {group.indicator}
                                                    <Badge variant="secondary" className="text-xs font-normal">
                                                        {group.clients.length} {group.clients.length === 1 ? 'empresa' : 'empresas'}
                                                    </Badge>
                                                </CardTitle>
                                                <CardDescription className="mt-1">
                                                    Volume: {toBRL(group.totalVolume)} · {group.totalCount} {group.totalCount === 1 ? 'operação' : 'operações'}
                                                </CardDescription>
                                            </div>
                                        </div>
                                    </div>
                                </CardHeader>
                                {isExpanded && (
                                    <CardContent>
                                        <div className="overflow-x-auto">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Empresa</TableHead>
                                                        <TableHead className="text-right">Volumetria (R$)</TableHead>
                                                        <TableHead className="text-right">Qtd. operações</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {group.clients.map((client) => (
                                                        <TableRow key={client.client}>
                                                            <TableCell className="font-medium">{client.client}</TableCell>
                                                            <TableCell className="text-right">{toBRL(client.volume)}</TableCell>
                                                            <TableCell className="text-right">{client.count}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </CardContent>
                                )}
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
