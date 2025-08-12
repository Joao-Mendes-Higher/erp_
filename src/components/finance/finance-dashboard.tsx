
"use client";

import { useState, useEffect } from 'react';
import { Calculator, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { useToast } from "@/hooks/use-toast";
import { getOperations, updateOperation } from '@/services/operationService';


const statusVariantMap: { [key: string]: "default" | "secondary" | "outline" | "destructive" } = {
  'Enviada': 'outline',
  'Modal Calculado': 'secondary',
  'Concluída': 'default',
  'Stand by': 'secondary',
};

export default function FinanceDashboard() {
  const [operations, setOperations] = useState<Operation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [selectedOperation, setSelectedOperation] = useState<Operation | null>(null);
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

  const handleOpenCalculator = (operation: Operation) => {
    setSelectedOperation(operation);
    setIsCalculatorOpen(true);
  };

  const handleSaveModal = async (operationId: string, modalData: { faturamento: number; receitaBruta: number; repasse: number; receitaLiquida: number; }) => {
    try {
        await updateOperation(operationId, { ...modalData, status: 'Modal Calculado' });
        setIsCalculatorOpen(false);
        toast({
            title: "Modal Calculado!",
            description: `O modal para a operação ${operationId} foi registrado com sucesso.`,
        });
        fetchOperations(); // Refresh data
    } catch (error) {
        console.error("Error saving modal: ", error);
        toast({ variant: 'destructive', title: 'Erro ao salvar modal' });
    }
  };
  
  const pendingOperations = operations.filter(op => op.status === 'Concluída' || op.status === 'Modal Calculado');

  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <CardHeader>
          <CardTitle>Operações Pendentes</CardTitle>
          <CardDescription>Operações recebidas do setor Operacional aguardando processamento.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {pendingOperations.length > 0 ? pendingOperations.map((op) => (
                <AccordionItem value={op.id} key={op.id}>
                  <AccordionTrigger>
                    <div className="flex items-center justify-between w-full pr-4">
                      <div className="flex items-center gap-4 text-left">
                          <span className="font-semibold">{op.companyName}</span>
                          <Badge variant="outline">{op.modality}</Badge>
                          <Badge variant={statusVariantMap[op.status] || 'default'} className="capitalize">{op.status}</Badge>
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
                          <div><p className="text-sm text-muted-foreground">Data</p><p>{new Date(op.date).toLocaleDateString('pt-BR')}</p></div>
                          <div><p className="text-sm text-muted-foreground">Tipo</p><p className="capitalize">{op.operationType}</p></div>
                          <div><p className="text-sm text-muted-foreground">Valor ({op.currency})</p><p>{op.currencyValue.toLocaleString('pt-BR')}</p></div>
                          <div><p className="text-sm text-muted-foreground">Valor (BRL)</p><p>{op.brlValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p></div>
                          <div><p className="text-sm text-muted-foreground">Taxa Cliente</p><p>{op.clientRate}</p></div>
                          <div><p className="text-sm text-muted-foreground">Spread Absoluto</p><p>{op.spreadPercent.toFixed(4)}</p></div>
                          <div><p className="text-sm text-muted-foreground">Spread BRL</p><p>{op.spreadBRL.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p></div>
                          {op.modality === 'Câmbio' && <div><p className="text-sm text-muted-foreground">Provedor Câmbio</p><p>{op.cambioProvider}</p></div>}
                          {op.modality === 'OTC' && op.otcType === 'Indicador' && <div><p className="text-sm text-muted-foreground">Indicador OTC</p><p>{op.otcIndicator}</p></div>}
                          {op.modality === 'OTC' && <div><p className="text-sm text-muted-foreground">Tipo OTC</p><p>{op.otcType}</p></div>}
                      </div>
                       {op.status === 'Modal Calculado' && op.faturamento !== undefined && (
                          <div className="mt-4 pt-4 border-t">
                          <h4 className="font-semibold mb-2 px-4">Detalhes do Modal</h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-md">
                              <div><p className="text-sm text-muted-foreground">Faturamento</p><p>{op.faturamento.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p></div>
                              <div><p className="text-sm text-muted-foreground">Receita Bruta</p><p>{op.receitaBruta?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p></div>
                              <div><p className="text-sm text-muted-foreground">% Repasse</p><p>{op.repasse}%</p></div>
                              <div><p className="text-sm text-muted-foreground">Receita Líquida</p><p>{op.receitaLiquida?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p></div>
                          </div>
                          </div>
                      )}
                  </AccordionContent>
                </AccordionItem>
              )) : (
                 <div className="text-center py-12 text-muted-foreground">
                    <p>Nenhuma operação pendente no momento.</p>
                 </div>
              )}
            </Accordion>
          )}
        </CardContent>
      </Card>
      
      <ModalCalculator
        isOpen={isCalculatorOpen}
        onOpenChange={setIsCalculatorOpen}
        operation={selectedOperation}
        onSaveModal={handleSaveModal}
      />
    </div>
  );
}
