import { Package, Factory, Warehouse, ShieldCheck } from 'lucide-react';
import MetricCard from './metric-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const recentOrders = [
  { id: 'ORD001', customer: 'Tech Corp', status: 'Processando', amount: 'R$ 2.500,00' },
  { id: 'ORD002', customer: 'Inova Soluções', status: 'Enviado', amount: 'R$ 1.200,00' },
  { id: 'ORD003', customer: 'Global Ind.', status: 'Entregue', amount: 'R$ 7.500,00' },
  { id: 'ORD004', customer: 'Build Fast', status: 'Processando', amount: 'R$ 3.000,00' },
  { id: 'ORD005', customer: 'Mega Comércio', status: 'Pendente', amount: 'R$ 500,00' },
];

const statusVariantMap: { [key: string]: "default" | "secondary" | "outline" | "destructive" } = {
  'Processando': 'default',
  'Enviado': 'secondary',
  'Entregue': 'outline',
  'Pendente': 'destructive'
};

export default function OperationsDashboard() {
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
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Pedidos Recentes</CardTitle>
                <CardDescription>Acompanhe os pedidos mais recentes.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Pedido</TableHead>
                            <TableHead>Cliente</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Valor</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {recentOrders.map(order => (
                            <TableRow key={order.id}>
                                <TableCell className="font-medium">{order.id}</TableCell>
                                <TableCell>{order.customer}</TableCell>
                                <TableCell>
                                    <Badge variant={statusVariantMap[order.status] || 'default'} className="capitalize">{order.status}</Badge>
                                </TableCell>
                                <TableCell className="text-right">{order.amount}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Metas de Produção</CardTitle>
                <CardDescription>Progresso da meta mensal.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
                <div>
                    <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium">Linha de Produção A</span>
                        <span className="text-sm text-muted-foreground">75%</span>
                    </div>
                    <Progress value={75} aria-label="75% de progresso na Linha A" />
                </div>
                <div>
                    <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium">Linha de Produção B</span>
                        <span className="text-sm text-muted-foreground">40%</span>
                    </div>
                    <Progress value={40} aria-label="40% de progresso na Linha B" />
                </div>
                <div>
                    <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium">Linha de Produção C</span>
                        <span className="text-sm text-muted-foreground">90%</span>
                    </div>
                    <Progress value={90} aria-label="90% de progresso na Linha C" />
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
