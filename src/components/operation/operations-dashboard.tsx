
"use client";

import { useState, useEffect } from 'react';
import { PlusCircle, Pencil, Trash2, Search, Loader2, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AddOperationForm } from './add-operation-form';
import MetricCard from '@/components/metric-card';
import type { Operation } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { getOperations, addOperation, updateOperation, deleteOperation } from '@/services/operationService';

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
  const [filterCnpj, setFilterCnpj] = useState('');
  const [filterCurrencyValue, setFilterCurrencyValue] = useState('');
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
      await updateOperation(operationToConfirm.id, { status: 'Concluída', compliceConfirmed: true });
      toast({ title: 'Operação confirmada!', description: 'Status alterado para Concluída.' });
      fetchOperations();
    } catch (error) {
      console.error('Error confirming operation: ', error);
      toast({ variant: 'destructive', title: 'Erro ao confirmar operação' });
    } finally {
      setOperationToConfirm(null);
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

  const filteredOperations = operations.filter(op => {
      const cnpjMatch = op.cnpj.includes(filterCnpj);
      const valueMatch = filterCurrencyValue === '' || op.currencyValue.toString().includes(filterCurrencyValue);
      return cnpjMatch && valueMatch;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total de Operações"
          value={isLoading ? "---" : operations.length.toString()}
          icon={TrendingUp}
        />
      </div>
      
      <Card>
          <CardHeader>
              <div className="flex flex-row items-center justify-between">
                  <div>
                      <CardTitle>Histórico de Operações</CardTitle>
                      <CardDescription>Acompanhe as operações mais recentes.</CardDescription>
                  </div>
                  <Dialog open={isFormOpen} onOpenChange={onDialogChange}>
                      <DialogTrigger asChild>
                          <Button onClick={() => setOperationToEdit(null)}>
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
              </div>
              <div className="flex items-center gap-4 pt-4 mt-4 border-t">
                  <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                          placeholder="Filtrar por CNPJ..."
                          value={filterCnpj}
                          onChange={(e) => setFilterCnpj(e.target.value)}
                          className="pl-8 max-w-sm"
                      />
                  </div>
                  <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                          type="number"
                          placeholder="Filtrar por Valor da Moeda..."
                          value={filterCurrencyValue}
                          onChange={(e) => setFilterCurrencyValue(e.target.value)}
                          className="pl-8 max-w-sm"
                      />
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
                              <TableCell className="font-medium">{op.id.substring(0, 6)}...</TableCell>
                              <TableCell>{op.customer}</TableCell>
                              <TableCell className='capitalize'>{op.operationType}</TableCell>
                              <TableCell>{op.modality}</TableCell>
                              <TableCell>{op.brlValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                              <TableCell>
                                  <div className="flex items-center gap-2">
                                    {op.status === 'Stand by' ? (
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
                                      <Button variant="ghost" size="icon" onClick={() => handleEdit(op)}>
                                          <Pencil className="h-4 w-4" />
                                          <span className="sr-only">Editar</span>
                                      </Button>
                                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/90" onClick={() => handleDelete(op)}>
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
