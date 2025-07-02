"use client";

import { DollarSign, TrendingUp, TrendingDown, CreditCard } from 'lucide-react';
import MetricCard from './metric-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"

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

export default function FinanceDashboard() {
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
    </div>
  );
}
