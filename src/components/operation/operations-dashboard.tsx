
"use client";

import { useState, useEffect, useMemo } from 'react';
import { PlusCircle, Pencil, Trash2, Search, Loader2, TrendingUp, RefreshCcw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { AddOperationForm } from './add-operation-form';
import MetricCard from '@/components/metric-card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Line, LineChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { subDays, format as formatDate, startOfDay, addDays, isAfter, isBefore, startOfMonth, endOfMonth } from 'date-fns';
import type { Operation } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getOperations, addOperation, updateOperation, deleteOperation, refreshOperationTxId } from '@/services/operationService';

const statusVariantMap: { [key: string]: "default" | "secondary" | "outline" | "destructive" } = {
  'Concluída': 'default',
  'Processando': 'secondary',
  'Pendente': 'destructive',
  'Stand by': 'secondary',
};

export default function OperationsDashboard() {
  const [operations, setOperations] = useState<Operation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [operationToEdit, setOperationToEdit] = useState<Operation | null>(null);
  const [operationToDelete, setOperationToDelete] = useState<Operation | null>(null);
  const [operationToConfirm, setOperationToConfirm] = useState<Operation | null>(null);
  const [isConfirmCloseOpen, setIsConfirmCloseOpen] = useState(false);
  const [filterCompany, setFilterCompany] = useState('');
  const [filterCurrencyValue, setFilterCurrencyValue] = useState('');
  const [filterModality, setFilterModality] = useState<'Todas' | 'Câmbio' | 'OTC'>('Todas');
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>(() => {
    const to = startOfDay(new Date());
    const from = startOfDay(subDays(to, 6));
    return { from, to };
  });
  const { toast } = useToast();
  const [isViewer, setIsViewer] = useState(false);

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

  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await fetch('/api/auth', { cache: 'no-store' });
        const data = await res.json();
        const roles: string[] = data?.roles || [];
        setIsViewer(roles.includes('viewer'));
      } catch {}
    };
    loadUser();
  }, []);

  // Total exibido no card: filtrado por data e modalidade
  const totalCount = useMemo(() => {
    const { from, to } = dateRange;
    let filtered = operations.filter(op => {
      if (!op.date) return false;
      const opDate = startOfDay(op.date instanceof Date ? op.date : new Date(op.date));
      return !isBefore(opDate, from) && !isAfter(opDate, to);
    });
    
    if (filterModality !== 'Todas') {
      filtered = filtered.filter(op => op.modality === filterModality);
    }
    
    return filtered.length;
  }, [operations, filterModality, dateRange]);

  // Dados do gráfico: agrega por dia dentro do range selecionado e respeita filtro de modalidade
  const chartData = useMemo(() => {
    const { from, to } = dateRange;
    const byDay = new Map<string, number>();
    const opsForChart = filterModality === 'Todas' ? operations : operations.filter(op => op.modality === filterModality);
    opsForChart.forEach(op => {
      if (!op.date) return;
      try {
        const d = startOfDay(new Date(op.date));
        if (isNaN(d.getTime())) return;
        if (isBefore(d, from) || isAfter(d, to)) return;
        const key = d.toISOString().slice(0, 10);
        byDay.set(key, (byDay.get(key) || 0) + 1);
      } catch {
        return;
      }
    });
    const out: { date: string; count: number }[] = [];
    for (let d = from; !isAfter(d, to); d = addDays(d, 1)) {
      const key = d.toISOString().slice(0, 10);
      out.push({ date: formatDate(d, 'dd/MM'), count: byDay.get(key) || 0 });
    }
    return out;
  }, [operations, dateRange, filterModality]);

  const handleSaveOperation = async (operationData: Omit<Operation, 'id'>, id?: string) => {
    try {
      if (id) {
        await updateOperation(id, operationData);
        toast({ title: "Operação Atualizada!", description: "A operação foi atualizada com sucesso." });
      } else {
        await addOperation(operationData);
        toast({ title: "Operação Adicionada!", description: "A nova operação foi registrada com sucesso." });
      }
      fetchOperations(); // Refresh data
    } catch(error) {
        console.error("Error saving operation: ", error);
        toast({ variant: 'destructive', title: 'Erro ao salvar operação', description: 'Não foi possível registrar a operação.' });
    } finally {
        setIsFormOpen(false);
        setOperationToEdit(null);
    }
  };

  const handleEdit = (operation: Operation) => {
    setOperationToEdit(operation);
    setIsFormOpen(true);
  };

  const handleDelete = (operation: Operation) => {
    setOperationToDelete(operation);
  };

  const handleConfirmStatus = (operation: Operation) => {
    setOperationToConfirm(operation);
  };

  const confirmStatusChange = async () => {
    if (!operationToConfirm) return;
    try {
      await updateOperation(operationToConfirm.id, { status: 'Concluída' });
      toast({ title: 'Operação confirmada!', description: 'Status alterado para Concluída.' });
      fetchOperations();
    } catch (error) {
      console.error('Error confirming operation: ', error);
      toast({ variant: 'destructive', title: 'Erro ao confirmar operação' });
    } finally {
      setOperationToConfirm(null);
    }
  };

  const handleRefreshTxId = async (op: Operation) => {
    try {
      const txId = await refreshOperationTxId(op.id);
      if (txId) {
        toast({ title: 'txId atualizado', description: txId });
        fetchOperations();
      } else {
        toast({ title: 'txId ainda não disponível', description: 'Tente novamente em alguns minutos.' });
      }
    } catch (e) {
      toast({ variant: 'destructive', title: 'Erro ao atualizar txId' });
    }
  };

  const confirmDelete = async () => {
    if (!operationToDelete) return;
    try {
        await deleteOperation(operationToDelete.id);
        toast({
            variant: "destructive",
            title: "Operação Apagada!",
            description: `A operação ${operationToDelete.id} foi removida.`,
        });
        fetchOperations(); // Refresh data
    } catch (error) {
        console.error("Error deleting operation: ", error);
        toast({ variant: 'destructive', title: 'Erro ao apagar operação' });
    } finally {
        setOperationToDelete(null);
    }
  };

  const onDialogChange = (isOpen: boolean) => {
    setIsFormOpen(isOpen);
    if (!isOpen) {
      setOperationToEdit(null);
    }
  };

  const filteredOperations = useMemo(() => {
    const { from, to } = dateRange;
    return operations.filter(op => {
      // Filtro de data
      if (!op.date) return false;
      const opDate = startOfDay(op.date instanceof Date ? op.date : new Date(op.date));
      if (isBefore(opDate, from) || isAfter(opDate, to)) return false;
      
      // Basear lista no valor pela taxa do cliente
      const hasName = Boolean(op.companyName || op.customer);
      const hasBasics = Boolean(op.date && hasName && op.operationType && op.modality);
      if (!hasBasics) return false;
      const byClientRate = op.operationValue ?? (op.clientRate ? Math.round((op.currencyValue * op.clientRate) * 100) / 100 : NaN);
      const brl = Number(byClientRate);
      if (!isFinite(brl)) return false;
      const name = (op.companyName || op.customer || '').toLowerCase();
      const companyMatch = name.includes(filterCompany.toLowerCase());
      const brlString = brl.toLocaleString('pt-BR');
      const valueMatch = filterCurrencyValue === '' || brlString.includes(filterCurrencyValue);
      const modalityMatch = filterModality === 'Todas' || op.modality === filterModality;
      return companyMatch && valueMatch && modalityMatch;
    });
  }, [operations, dateRange, filterCompany, filterCurrencyValue, filterModality]);

  const rangeLabel = useMemo(() => {
    const { from, to } = dateRange;
    const fromStr = formatDate(from, 'dd/MM/yyyy');
    const toStr = formatDate(to, 'dd/MM/yyyy');
    return `${fromStr} — ${toStr}`;
  }, [dateRange]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total de Operações"
          value={isLoading ? "---" : totalCount.toString()}
          icon={TrendingUp}
        />
        <div className="col-span-1 md:col-span-1 lg:col-span-3 p-4 border rounded-md bg-card">
          <div className="flex items-center justify-between mb-2">
            <div className="font-semibold">Operações por dia</div>
              <div className="flex items-center gap-2 text-sm">
                <span>Período:</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm" className="font-normal">
                      {rangeLabel}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-4" align="end">
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const today = startOfDay(new Date());
                            setDateRange({ from: today, to: today });
                          }}
                          className="h-8 text-xs"
                        >
                          Hoje
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const today = startOfDay(new Date());
                            setDateRange({ from: startOfDay(subDays(today, 6)), to: today });
                          }}
                          className="h-8 text-xs"
                        >
                          Última semana
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const today = startOfDay(new Date());
                            setDateRange({ from: startOfDay(subDays(today, 29)), to: today });
                          }}
                          className="h-8 text-xs"
                        >
                          30 dias
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const today = startOfDay(new Date());
                            setDateRange({ from: startOfDay(subDays(today, 59)), to: today });
                          }}
                          className="h-8 text-xs"
                        >
                          60 dias
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const now = new Date();
                            setDateRange({ from: startOfMonth(now), to: endOfMonth(now) });
                          }}
                          className="h-8 text-xs"
                        >
                          Mês atual
                        </Button>
                      </div>
                      <div className="border-t pt-3">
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
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
          </div>
          <ChartContainer config={{ ops: { label: 'Operações', color: 'hsl(var(--primary))' } }} className="h-48 w-full">
            <LineChart data={chartData} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="date" tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={24} />
              <Line type="monotone" dataKey="count" stroke="var(--color-ops)" strokeWidth={2} dot={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
            </LineChart>
          </ChartContainer>
        </div>
      </div>
      
      <Card>
          <CardHeader>
              <div className="flex flex-row items-center justify-between">
                  <div>
                      <CardTitle>Histórico de Operações</CardTitle>
                      <CardDescription>Acompanhe as operações mais recentes.</CardDescription>
                  </div>
                  <Dialog open={isFormOpen} onOpenChange={(open) => {
                      if (open === false) {
                          // Ao tentar fechar, mostrar confirmação
                          setIsConfirmCloseOpen(true);
                      } else {
                          onDialogChange(open);
                      }
                  }}>
                      <DialogTrigger asChild>
                          <Button onClick={() => setOperationToEdit(null)} disabled={isViewer}>
                              <PlusCircle className="mr-2 h-4 w-4" />
                              Adicionar Operação
                          </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                              <DialogTitle>{operationToEdit ? 'Editar Operação' : 'Adicionar Nova Operação'}</DialogTitle>
                              <DialogDescription>
                                  {operationToEdit ? 'Modifique os detalhes da operação.' : 'Preencha os detalhes abaixo para registrar uma nova operação.'}
                              </DialogDescription>
                          </DialogHeader>
                          <AddOperationForm onSaveOperation={handleSaveOperation} operationToEdit={operationToEdit} />
                      </DialogContent>
                  </Dialog>
                  
                  <AlertDialog open={isConfirmCloseOpen} onOpenChange={setIsConfirmCloseOpen}>
                      <AlertDialogContent>
                          <AlertDialogHeader>
                              <AlertDialogTitle>Tem certeza que deseja sair?</AlertDialogTitle>
                              <AlertDialogDescription>
                                  Você está no meio do processo de geração de PIX. Se sair agora, todos os dados inseridos serão perdidos.
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                              <AlertDialogCancel onClick={() => setIsConfirmCloseOpen(false)}>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => {
                                  setIsConfirmCloseOpen(false);
                                  onDialogChange(false);
                              }}>Sim, quero sair</AlertDialogAction>
                          </AlertDialogFooter>
                      </AlertDialogContent>
                  </AlertDialog>
              </div>
               <div className="flex items-center gap-4 pt-4 mt-4 border-t">
                   <div className="relative">
                       <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                   <Input
                       placeholder="Filtrar por Empresa..."
                       value={filterCompany}
                       onChange={(e) => setFilterCompany(e.target.value)}
                       className="pl-8 max-w-sm"
                   />
                   </div>
                   <div className="relative">
                       <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                       <Input
                           type="text"
                           placeholder="Filtrar por Valor (BRL)..."
                           value={filterCurrencyValue}
                           onChange={(e) => setFilterCurrencyValue(e.target.value)}
                           className="pl-8 max-w-sm"
                       />
                   </div>
                   <div className="flex items-center gap-2">
                       <span className="text-sm text-muted-foreground">Modalidade:</span>
                       <Select value={filterModality} onValueChange={(v: any) => setFilterModality(v)}>
                         <SelectTrigger className="h-8 w-[120px]">
                           <SelectValue placeholder="Todas" />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="Todas">Todas</SelectItem>
                           <SelectItem value="Câmbio">Câmbio</SelectItem>
                           <SelectItem value="OTC">OTC</SelectItem>
                         </SelectContent>
                       </Select>
                   </div>
               </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <div className="flex justify-center items-center h-48">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : (
              <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead>Hash/txId</TableHead>
                          <TableHead>Data</TableHead>
                          <TableHead>CNPJ</TableHead>
                          <TableHead>Cliente</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Modalidade</TableHead>
                          <TableHead>Valor (BRL)</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {filteredOperations.length > 0 ? filteredOperations.map(op => (
                          <TableRow key={op.id} className={op.status === 'Stand by' ? 'bg-yellow-50/40' : ''}>
                              <TableCell className="font-mono text-xs text-muted-foreground">{op.id}</TableCell>
                              <TableCell>
                                {(() => {
                                  const txId = op.binanceTxId;
                                  if (!txId) return '-';
                                  const network = (op.customerWalletNetwork || '').toUpperCase();
                                  const url = (() => {
                                    if (network === 'TRX') return `https://tronscan.org/#/transaction/${txId}`;
                                    if (network === 'BTC') return `https://mempool.space/tx/${txId}`;
                                    if (network === 'ETH') return `https://etherscan.io/tx/${txId}`;
                                    if (network === 'BSC') return `https://bscscan.com/tx/${txId}`;
                                    return '';
                                  })();
                                  return url ? (<a className="text-primary underline" href={url} target="_blank" rel="noreferrer">{txId.slice(0, 10)}...</a>) : txId;
                                })()}
                              </TableCell>
                              <TableCell>{op.date ? new Date(op.date).toLocaleDateString('pt-BR') : ''}</TableCell>
                              <TableCell className="font-medium">{op.cnpj}</TableCell>
                              <TableCell>{op.customer}</TableCell>
                              <TableCell className='capitalize'>{op.operationType}</TableCell>
                              <TableCell>{op.modality}</TableCell>
                              <TableCell>
                                {(() => {
                                  const byClientRate = op.operationValue ?? (op.clientRate ? Math.round((op.currencyValue * op.clientRate) * 100) / 100 : undefined);
                                  return byClientRate != null ? byClientRate.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '-';
                                })()}
                              </TableCell>
                              <TableCell>
                                  <div className="flex items-center gap-2">
                                    {op.status === 'Stand by' && !isViewer ? (
                                      <Badge
                                        variant={statusVariantMap[op.status] || 'default'}
                                        className="capitalize cursor-pointer"
                                        onClick={() => handleConfirmStatus(op)}
                                        title="Alterar para Concluída"
                                      >
                                        {op.status}
                                      </Badge>
                                    ) : (
                                      <Badge variant={statusVariantMap[op.status] || 'default'} className="capitalize">{op.status}</Badge>
                                    )}
                                  </div>
                              </TableCell>
                              <TableCell className="text-right">
                                  <div className="flex items-center justify-end gap-2">
                                      {(op.binanceWithdrawalId && !op.binanceTxId) && (
                                        <Button variant="ghost" size="icon" title="Atualizar txId" onClick={() => handleRefreshTxId(op)} disabled={isViewer}>
                                          <RefreshCcw className="h-4 w-4" />
                                          <span className="sr-only">Atualizar txId</span>
                                        </Button>
                                      )}
                                      <Button variant="ghost" size="icon" onClick={() => handleEdit(op)} disabled={isViewer}>
                                          <Pencil className="h-4 w-4" />
                                          <span className="sr-only">Editar</span>
                                      </Button>
                                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/90" onClick={() => handleDelete(op)} disabled={isViewer}>
                                          <Trash2 className="h-4 w-4" />
                                          <span className="sr-only">Apagar</span>
                                      </Button>
                                  </div>
                              </TableCell>
                          </TableRow>
                      )) : (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center h-24">Nenhuma operação encontrada.</TableCell>
                        </TableRow>
                      )}
                  </TableBody>
              </Table>
            )}
          </CardContent>
      </Card>
      <AlertDialog open={!!operationToConfirm} onOpenChange={(isOpen) => !isOpen && setOperationToConfirm(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Confirmar operação?</AlertDialogTitle>
                <AlertDialogDescription>
                    Deseja alterar o status desta operação para <span className="font-semibold">Concluída</span>?
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={confirmStatusChange}>Confirmar</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={!!operationToDelete} onOpenChange={(isOpen) => !isOpen && setOperationToDelete(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                <AlertDialogDescription>
                    Esta ação não pode ser desfeita. Isto irá apagar permanentemente a operação
                    <span className="font-semibold"> {operationToDelete?.id}</span>.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={confirmDelete}>Apagar</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
