
"use client";

import { useState } from 'react';
import { Package, Factory, Warehouse, ShieldCheck, PlusCircle, Pencil, Trash2, Search } from 'lucide-react';
import MetricCard from './metric-card';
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
import type { Operation } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";

const initialOperations: Operation[] = [
    {
        id: 'ORD001',
        cnpj: '12345678000195',
        date: new Date(),
        companyName: 'Tech Corp',
        operationType: 'entrada',
        currency: 'USD',
        currencyValue: 500,
        brlValue: 2500,
        levelingRate: 5.0,
        clientRate: 5.05,
        spreadPercent: 1,
        spreadBRL: 25,
        fee: 0,
        flow: 'D1',
        bank: 'Banco Exemplo',
        salesperson: 'João',
        modality: 'Câmbio',
        cambioProvider: 'BS2 70%',
        status: 'Concluída',
        customer: 'Tech Corp',
        amount: 'R$ 2.500,00'
    },
];


const statusVariantMap: { [key: string]: "default" | "secondary" | "outline" | "destructive" } = {
  'Concluída': 'default',
  'Processando': 'secondary',
  'Pendente': 'destructive'
};

export default function OperationsDashboard() {
  const [operations, setOperations] = useState<Operation[]>(initialOperations);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [operationToEdit, setOperationToEdit] = useState<Operation | null>(null);
  const [operationToDelete, setOperationToDelete] = useState<Operation | null>(null);
  const [filterCnpj, setFilterCnpj] = useState('');
  const [filterCurrencyValue, setFilterCurrencyValue] = useState('');
  const { toast } = useToast();

  const handleSaveOperation = (operationData: Omit<Operation, 'id'>, id?: string) => {
    if (id) {
      setOperations(prev => prev.map(op => 
        op.id === id 
        ? { ...op, ...operationData, id } 
        : op
      ));
      toast({ title: "Operação Atualizada!", description: "A operação foi atualizada com sucesso." });
    } else {
      const newOperation: Operation = {
        ...operationData,
        id: `ORD${(operations.length + 1).toString().padStart(3, '0')}`,
      };
      setOperations(prev => [newOperation, ...prev]);
      toast({ title: "Operação Adicionada!", description: "A nova operação foi registrada com sucesso." });
    }

    setIsFormOpen(false);
    setOperationToEdit(null);
  };

  const handleEdit = (operation: Operation) => {
    setOperationToEdit(operation);
    setIsFormOpen(true);
  };

  const handleDelete = (operation: Operation) => {
    setOperationToDelete(operation);
  };

  const confirmDelete = () => {
    if (!operationToDelete) return;
    setOperations(prev => prev.filter(op => op.id !== operationToDelete.id));
    toast({
        variant: "destructive",
        title: "Operação Apagada!",
        description: `A operação ${operationToDelete.id} foi removida.`,
    });
    setOperationToDelete(null);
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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard 
          title="Pedidos Processados" 
          value="1,254" 
          change="+120 hoje" 
          changeType="positive" 
          icon={Package} 
        />
        <MetricCard 
          title="Eficiência da Produção" 
          value="92.5%" 
          change="-1.2%" 
          changeType="negative" 
          icon={Factory} 
        />
        <MetricCard 
          title="Nível de Estoque" 
          value="78%" 
          icon={Warehouse} 
        />
        <MetricCard 
          title="Qualidade do Produto" 
          value="99.8%" 
          change="+0.1%" 
          changeType="positive" 
          icon={ShieldCheck} 
        />
      </div>
      <div className="grid gap-6 md:grid-cols-1">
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
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Cliente</TableHead>
                            <TableHead>Tipo</TableHead>
                            <TableHead>Modalidade</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredOperations.map(op => (
                            <TableRow key={op.id}>
                                <TableCell className="font-medium">{op.id}</TableCell>
                                <TableCell>{op.customer}</TableCell>
                                <TableCell className='capitalize'>{op.operationType}</TableCell>
                                <TableCell>{op.modality}</TableCell>
                                <TableCell>{op.amount}</TableCell>
                                <TableCell>
                                    <Badge variant={statusVariantMap[op.status] || 'default'} className="capitalize">{op.status}</Badge>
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
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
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
