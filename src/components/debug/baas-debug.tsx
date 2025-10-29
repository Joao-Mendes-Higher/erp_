"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronRight, Search, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Transaction {
  id: string;
  reference: string;
  transaction_id: string;
  description: string;
  amount: string | number;
  entry_date: string;
  reference_type: string;
  status: string;
  pix_code?: string;
  qr_code?: string;
  all_fields: string[];
}

interface DebugData {
  request_info: {
    client_email: string;
    days_searched: number;
    date_range: {
      start: string;
      end: string;
    };
  };
  analysis: {
    total_transactions: number;
    sample_transaction: any;
    all_field_names: string[];
    pix_transactions: any[];
    recent_deposits: any[];
    field_analysis: Record<string, {
      present_in_transactions: number;
      sample_values: any[];
    }>;
  };
  pix_transactions_detailed: Transaction[];
  raw_api_response: any;
}

export function BaasDebug() {
  const [clientEmail, setClientEmail] = useState("");
  const [days, setDays] = useState(7);
  const [debugData, setDebugData] = useState<DebugData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  const fetchDebugData = async () => {
    if (!clientEmail || !clientEmail.includes('@')) {
      toast({
        variant: "destructive",
        title: "E-mail inválido",
        description: "Por favor, insira um e-mail válido."
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/debug/baas-transactions?clientEmail=${encodeURIComponent(clientEmail)}&days=${days}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Erro HTTP ${response.status}`);
      }
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Falha na requisição');
      }
      
      setDebugData(data.data);
      toast({
        title: "Dados carregados!",
        description: `Encontradas ${data.data.analysis.total_transactions} transações.`
      });
      
    } catch (error) {
      console.error('Erro ao buscar dados de debug:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar dados",
        description: error instanceof Error ? error.message : "Erro desconhecido"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const formatAmount = (amount: string | number) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount.replace(/[R$\s,]/g, '').replace(',', '.')) : amount;
    return `R$ ${numAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Debug BaaS API</CardTitle>
          <CardDescription>
            Ferramenta para analisar dados brutos da API do BaaS e identificar problemas na identificação de pagamentos PIX.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="text-sm font-medium">E-mail do Cliente</label>
              <Input
                type="email"
                placeholder="cliente@exemplo.com"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
              />
            </div>
            <div className="w-32">
              <label className="text-sm font-medium">Dias</label>
              <Input
                type="number"
                min="1"
                max="30"
                value={days}
                onChange={(e) => setDays(parseInt(e.target.value) || 7)}
              />
            </div>
            <Button onClick={fetchDebugData} disabled={isLoading}>
              {isLoading ? (
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              Analisar
            </Button>
          </div>
        </CardContent>
      </Card>

      {debugData && (
        <div className="space-y-4">
          {/* Resumo Geral */}
          <Card>
            <CardHeader>
              <CardTitle>Resumo da Análise</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{debugData.analysis.total_transactions}</div>
                  <div className="text-sm text-muted-foreground">Total de Transações</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{debugData.analysis.pix_transactions.length}</div>
                  <div className="text-sm text-muted-foreground">Transações PIX</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">{debugData.analysis.recent_deposits.length}</div>
                  <div className="text-sm text-muted-foreground">Depósitos Recentes</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{debugData.analysis.all_field_names.length}</div>
                  <div className="text-sm text-muted-foreground">Campos Disponíveis</div>
                </div>
              </div>
              <div className="mt-4 text-sm text-muted-foreground">
                Período: {debugData.request_info.date_range.start} a {debugData.request_info.date_range.end}
              </div>
            </CardContent>
          </Card>

          {/* Transações PIX Detalhadas */}
          <Card>
            <Collapsible open={expandedSections.pixTransactions} onOpenChange={() => toggleSection('pixTransactions')}>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-muted/50">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      {expandedSections.pixTransactions ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      Transações PIX ({debugData.pix_transactions_detailed.length})
                    </CardTitle>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent>
                  <div className="space-y-3">
                    {debugData.pix_transactions_detailed.map((tx, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="font-medium">{tx.id || tx.reference}</div>
                            <div className="text-sm text-muted-foreground">{tx.description}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-green-600">{formatAmount(tx.amount)}</div>
                            <div className="text-sm text-muted-foreground">{tx.entry_date}</div>
                          </div>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <Badge variant="outline">{tx.reference_type}</Badge>
                          <Badge variant="outline">{tx.status}</Badge>
                          {tx.pix_code && <Badge variant="secondary">PIX Code</Badge>}
                          {tx.qr_code && <Badge variant="secondary">QR Code</Badge>}
                        </div>
                        <div className="mt-2 text-xs text-muted-foreground">
                          Campos: {tx.all_fields.join(', ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>

          {/* Análise de Campos */}
          <Card>
            <Collapsible open={expandedSections.fieldAnalysis} onOpenChange={() => toggleSection('fieldAnalysis')}>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-muted/50">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      {expandedSections.fieldAnalysis ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      Análise de Campos
                    </CardTitle>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent>
                  <div className="grid gap-4">
                    {Object.entries(debugData.analysis.field_analysis).map(([field, analysis]) => (
                      <div key={field} className="border rounded-lg p-3">
                        <div className="flex justify-between items-center mb-2">
                          <div className="font-medium">{field}</div>
                          <Badge variant="outline">
                            {analysis.present_in_transactions}/{debugData.analysis.total_transactions}
                          </Badge>
                        </div>
                        {analysis.sample_values.length > 0 && (
                          <div className="text-sm text-muted-foreground">
                            <div className="font-medium mb-1">Exemplos:</div>
                            <div className="space-y-1">
                              {analysis.sample_values.slice(0, 3).map((value, index) => (
                                <div key={index} className="font-mono text-xs bg-muted p-1 rounded">
                                  {typeof value === 'string' && value.length > 100 
                                    ? `${value.substring(0, 100)}...` 
                                    : String(value)
                                  }
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>

          {/* Todos os Campos Disponíveis */}
          <Card>
            <Collapsible open={expandedSections.allFields} onOpenChange={() => toggleSection('allFields')}>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-muted/50">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      {expandedSections.allFields ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      Todos os Campos ({debugData.analysis.all_field_names.length})
                    </CardTitle>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {debugData.analysis.all_field_names.map((field) => (
                      <Badge key={field} variant="outline">{field}</Badge>
                    ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        </div>
      )}
    </div>
  );
}