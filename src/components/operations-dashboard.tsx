
"use client";

import { useState } from 'react';
import { Package, Factory, Warehouse, ShieldCheck, PlusCircle } from 'lucide-react';
import MetricCard from './metric-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AddOperationForm } from './add-operation-form';

export type Operation = {
  id: string;
  date: Date;
  companyName: string;
  operationType: 'entrada' | 'saida';
  currency: string;
  currencyValue: number;
  brlValue: number;
  levelingRate: number;
  clientRate: number;
  spreadPercent: number;
  spreadBRL: number;
  fee: number;
  flow: 'D0' | 'D1' | 'D2';
  bank: string;
  salesperson: string;
  modality: 'OTC' | 'Câmbio';
  otcType?: 'Nativa Higher' | 'Indicador' | null;
  otcRate?: number;
  cambioProvider?: string;
  status: string;
  customer: string;
  amount: string;
};

const initialOperations: Operation[] = [
    {
        id: 'ORD001',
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

  const handleAddOperation = (newOperationData: Omit<Operation, 'id'>) => {
    const newOperation: Operation = {
      ...newOperationData,
      id: `ORD${(operations.length + 1).toString().padStart(3, '0')}`,
    };
    setOperations(prev => [newOperation, ...prev]);
    setIsFormOpen(false);
  };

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
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Histórico de Operações</CardTitle>
                    <CardDescription>Acompanhe as operações mais recentes.</CardDescription>
                </div>
                 <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Adicionar Operação
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Adicionar Nova Operação</DialogTitle>
                            <DialogDescription>
                                Preencha os detalhes abaixo para registrar uma nova operação.
                            </DialogDescription>
                        </DialogHeader>
                        <AddOperationForm onAddOperation={handleAddOperation} />
                    </DialogContent>
                </Dialog>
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
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {operations.map(op => (
                            <TableRow key={op.id}>
                                <TableCell className="font-medium">{op.id}</TableCell>
                                <TableCell>{op.customer}</TableCell>
                                <TableCell className='capitalize'>{op.operationType}</TableCell>
                                <TableCell>{op.modality}</TableCell>
                                <TableCell>{op.amount}</TableCell>
                                <TableCell>
                                    <Badge variant={statusVariantMap[op.status] || 'default'} className="capitalize">{op.status}</Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
