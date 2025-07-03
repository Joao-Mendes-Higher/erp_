"use client";

import { useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, CreditCard, Calculator } from 'lucide-react';
import MetricCard from './metric-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Operation } from '@/lib/types';
import { ModalCalculator } from './modal-calculator';
import { cn } from '@/lib/utils';


const chartData = [
  { month: "Jan", revenue: 1860, expenses: 800 },
  { month: "Fev", revenue: 3050, expenses: 1200 },
  { month: "Mar", revenue: 2370, expenses: 950 },
  { month: "Abr", revenue: 1730, expenses: 1500 },
  { month: "Mai", revenue: 2090, expenses: 1100 },
  { month: "Jun", revenue: 2140, expenses: 1300 },
];

const chartConfig = {
  revenue: {
    label: "Receita",
    color: "hsl(var(--primary))",
  },
  expenses: {
    label: "Despesas",
    color: "hsl(var(--destructive))",
  },
};

const financialOperations: Operation[] = [
    {
        id: 'ORD001',
        date: new Date('2024-07-29T10:00:00Z'),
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
        status: 'Enviada',
        customer: 'Tech Corp',
        amount: 'R$ 2.500,00'
    },
    {
        id: 'ORD002',
        date: new Date('2024-07-28T15:30:00Z'),
        companyName: 'Inova Soluções',
        operationType: 'entrada',
        currency: 'EUR',
        currencyValue: 1000,
        brlValue: 5500,
        levelingRate: 5.5,
        clientRate: 5.58,
        spreadPercent: 1.45,
        spreadBRL: 80,
        fee: 10,
        flow: 'D0',
        bank: 'Corretora Nova',
        salesperson: 'Maria',
        modality: 'OTC',
        otcType: 'Nativa Higher',
        status: 'Enviada',
        customer: 'Inova Soluções',
        amount: 'R$ 5.500,00'
    },
];

export default function FinanceDashboard() {
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [selectedOperation, setSelectedOperation] = useState<Operation | null>(null);

  const handleOpenCalculator = (operation: Operation) => {
    setSelectedOperation(operation);
    setIsCalculatorOpen(true);
  };
  
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard 
          title="Receita Total" 
          value="R$ 45.231,89" 
          change="+20.1%" 
          changeType="positive" 
          icon={DollarSign} 
        />
        <MetricCard 
          title="Lucro Líquido" 
          value="R$ 12.876,12" 
          change="+15.3%" 
          changeType="positive" 
          icon={TrendingUp} 
        />
        <MetricCard 
          title="Despesas" 
          value="R$ 32.355,77" 
          change="+5.2%" 
          changeType="negative" 
          icon={TrendingDown} 
        />
        <MetricCard 
          title="Contas a Pagar" 
          value="R$ 8.950,00" 
          icon={CreditCard} 
        />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Visão Geral Financeira</CardTitle>
          <CardDescription>Receitas e Despesas dos últimos 6 meses.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
              <RechartsBarChart data={chartData} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                />
                <YAxis
                  tickFormatter={(value) => `R$${Number(value) / 1000}k`}
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
                <Bar dataKey="expenses" fill="var(--color-expenses)" radius={4} />
              </RechartsBarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Operações Pendentes</CardTitle>
          <CardDescription>Operações recebidas do setor Operacional aguardando processamento.</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {financialOperations.map((op) => (
              <AccordionItem value={op.id} key={op.id}>
                <AccordionTrigger>
                  <div className="flex items-center justify-between w-full pr-4">
                    <div className="flex items-center gap-4 text-left">
                        <span className="font-semibold">{op.companyName}</span>
                        <Badge variant="outline">{op.modality}</Badge>
                    </div>
                    <div
                        role="button"
                        tabIndex={0}
                        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleOpenCalculator(op);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                handleOpenCalculator(op);
                            }
                        }}
                    >
                        <Calculator className="mr-2 h-4 w-4" />
                        Calcular Modal
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-md">
                        <div><p className="text-sm text-muted-foreground">Data</p><p>{op.date.toLocaleDateString('pt-BR')}</p></div>
                        <div><p className="text-sm text-muted-foreground">Tipo</p><p className="capitalize">{op.operationType}</p></div>
                        <div><p className="text-sm text-muted-foreground">Valor ({op.currency})</p><p>{op.currencyValue.toLocaleString('pt-BR')}</p></div>
                        <div><p className="text-sm text-muted-foreground">Valor (BRL)</p><p>{op.brlValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p></div>
                        <div><p className="text-sm text-muted-foreground">Taxa Cliente</p><p>{op.clientRate}</p></div>
                        <div><p className="text-sm text-muted-foreground">Spread %</p><p>{op.spreadPercent.toFixed(4)}%</p></div>
                        <div><p className="text-sm text-muted-foreground">Spread BRL</p><p>{op.spreadBRL.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p></div>
                        {op.modality === 'Câmbio' && <div><p className="text-sm text-muted-foreground">Provedor Câmbio</p><p>{op.cambioProvider}</p></div>}
                         {op.modality === 'OTC' && <div><p className="text-sm text-muted-foreground">Tipo OTC</p><p>{op.otcType}</p></div>}
                    </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
      
      <ModalCalculator
        isOpen={isCalculatorOpen}
        onOpenChange={setIsCalculatorOpen}
        operation={selectedOperation}
      />
    </div>
  );
}
