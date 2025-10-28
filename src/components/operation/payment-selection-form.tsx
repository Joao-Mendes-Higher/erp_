"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { QrCode, Copy, Check, ArrowLeft, Loader2 } from "lucide-react";
// Dynamic import for QRCode to avoid build issues

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import type { ExchangeRate } from '@/types/common.types';
import { exchangeRateService } from '@/services/exchangeRateService';
import { paymentService } from '@/services/paymentService';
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

const paymentSchema = z.object({
  totalBrlValue: z.coerce.number().min(0.01, "O valor total deve ser positivo."),
  pixAmount: z.coerce.number().min(0.01, "O valor do PIX deve ser positivo.").optional(),
  clientEmail: z.string().email("E-mail inválido").min(1, "E-mail é obrigatório"),
}).refine((data) => {
  if (data.pixAmount && data.totalBrlValue && data.pixAmount > data.totalBrlValue) {
    return false;
  }
  return true;
}, {
  message: "O valor do PIX não pode ser maior que o valor total da operação.",
  path: ["pixAmount"]
});

type PaymentFormData = z.infer<typeof paymentSchema>;

interface PixPayment {
  id: string;
  amount: number;
  address: string;
  status: 'pending' | 'confirmed' | 'failed';
  createdAt: Date;
}

interface PaymentSelectionFormProps {
  onPaymentConfirmed: (data: PaymentFormData) => void;
  onBack: () => void;
}

export function PaymentSelectionForm({ onPaymentConfirmed, onBack }: PaymentSelectionFormProps) {
  const [totalBrlValue, setTotalBrlValue] = useState<number>(0);
  const [pixPayments, setPixPayments] = useState<PixPayment[]>([]);
  const [isGeneratingPix, setIsGeneratingPix] = useState(false);
  const [isCheckingPayments, setIsCheckingPayments] = useState(false);
  const [copiedPixId, setCopiedPixId] = useState<string>("");
  const [isTotalValueLocked, setIsTotalValueLocked] = useState(false);
  const [isCloseDialogOpen, setIsCloseDialogOpen] = useState(false);

  const { toast } = useToast();

  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      totalBrlValue: 0,
      pixAmount: 100,
      clientEmail: "",
    },
  });

  const watchTotalBrlValue = form.watch("totalBrlValue");
  const watchPixAmount = form.watch("pixAmount");

  const totalPaid = pixPayments
    .filter(pix => pix.status === 'confirmed')
    .reduce((sum, pix) => sum + pix.amount, 0);
  
  const totalPending = pixPayments
    .filter(pix => pix.status === 'pending')
    .reduce((sum, pix) => sum + pix.amount, 0);
  
  const remainingAmount = watchTotalBrlValue - totalPaid;
  const isFullyPaid = totalPaid >= watchTotalBrlValue && watchTotalBrlValue > 0;

  const generateNewPix = async () => {
    if (remainingAmount <= 0) {
      toast({
        variant: "destructive",
        title: "Valor já pago",
        description: "O valor total já foi totalmente pago."
      });
      return;
    }

    if (!watchPixAmount || watchPixAmount <= 0) {
      toast({
        variant: "destructive",
        title: "Valor do PIX inválido",
        description: "Defina um valor válido para o PIX."
      });
      return;
    }

    if (watchPixAmount > watchTotalBrlValue) {
      toast({
        variant: "destructive",
        title: "Valor do PIX muito alto",
        description: `O valor do PIX (R$ ${watchPixAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}) não pode ser maior que o valor total da operação (R$ ${watchTotalBrlValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}).`
      });
      return;
    }

    const clientEmail = form.getValues("clientEmail");
    if (!clientEmail) {
      toast({
        variant: "destructive",
        title: "E-mail do cliente obrigatório",
        description: "Informe o e-mail do cliente para gerar o PIX."
      });
      return;
    }

    setIsGeneratingPix(true);
    
    try {
      const pixAmount = Math.min(remainingAmount, watchPixAmount);
      
      console.log(`[PIX] Gerando novo PIX - Valor: ${pixAmount}, Cliente: ${clientEmail}`);
      
      // Chamar endpoint real para gerar PIX
      const response = await fetch('/api/pix/cashin/static/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: pixAmount,
          clientEmail: clientEmail
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error(`[PIX] Erro na resposta HTTP (${response.status}):`, errorData);
        throw new Error(errorData.error || `Falha ao gerar QRCode PIX (${response.status})`);
      }
      
      const data = await response.json();
      
      if (!data.success) {
        console.error(`[PIX] Resposta com erro:`, data);
        throw new Error(data.error || 'Falha ao gerar PIX');
      }
      
      console.log(`[PIX] PIX gerado com sucesso:`, data);
      
      const { transaction_id, qrcode } = data.data;
      
      const newPix: PixPayment = {
        id: transaction_id,
        amount: pixAmount,
        address: qrcode,
        status: 'pending',
        createdAt: new Date()
      };

      setPixPayments(prev => [...prev, newPix]);
      
      if (pixPayments.length === 0) {
        setIsTotalValueLocked(true);
      }
      
      // Iniciar verificação de status do pagamento usando o valor esperado
      checkPaymentStatus(transaction_id, clientEmail, pixAmount);
      
      toast({
        title: "PIX Gerado!",
        description: `Novo PIX de R$ ${pixAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} foi gerado. Aguardando pagamento...`
      });
      
    } catch (error) {
      console.error('[PIX] Erro ao gerar PIX:', error);
      toast({
        variant: "destructive",
        title: "Erro ao gerar PIX",
        description: error instanceof Error ? error.message : "Não foi possível gerar o PIX."
      });
    } finally {
      setIsGeneratingPix(false);
    }
  };
  
  const checkPaymentStatus = async (transactionId: string, clientEmail: string, expectedAmount: number) => {
    try {
      setIsCheckingPayments(true);
      let attempts = 0;
      const maxAttempts = 360; // 30 minutos de verificação (360 * 5 segundos)
      
      const checkInterval = setInterval(async () => {
        attempts++;
        
        if (attempts > maxAttempts) {
          clearInterval(checkInterval);
          setIsCheckingPayments(false);
          
          // Notificar o usuário que o tempo de verificação expirou
          toast({
            variant: "destructive",
            title: "Verificação expirada",
            description: "O tempo de verificação do pagamento expirou. Se você já realizou o pagamento, aguarde alguns instantes e verifique novamente."
          });
          return;
        }
        
        try {
          // Não depender do estado dentro do polling: usar o valor esperado
          const pixAmount = expectedAmount;
          console.log(`[PIX] Verificando pagamento ID=${transactionId} com valor R$ ${pixAmount}`);
          
          // Chamar endpoint real para verificar status do pagamento
          const statusResponse = await fetch(`/api/accountmanager/showstatements?clientEmail=${encodeURIComponent(clientEmail)}&transactionId=${transactionId}&pixAmount=${pixAmount}`);
          
          if (!statusResponse.ok) {
            const errorData = await statusResponse.json();
            console.error(`[PIX] Erro ao verificar status (HTTP ${statusResponse.status}):`, errorData);
            
            // Se houver muitos erros consecutivos, podemos considerar pausar as verificações
            if (attempts % 5 === 0) { // A cada 5 tentativas com erro
              toast({
                variant: "destructive",
                title: "Problemas na verificação",
                description: "Estamos enfrentando dificuldades para verificar o status do pagamento. Continuaremos tentando."
              });
            }
            return;
          }
          
          const statusData = await statusResponse.json();
          
          if (!statusData.success) {
            console.error(`[PIX] Resposta de erro do servidor:`, statusData);
            return;
          }
          
          console.log(`[PIX] Status atual do pagamento:`, statusData.data);
          
          // Verificar se o pagamento foi confirmado
          if (statusData.data.status === 'paid') {
            // Usar o valor esperado ou o retornado pela API
            const amount = expectedAmount || statusData.data.amount || 0;
            
            setPixPayments(prev => 
              prev.map(pix => 
                pix.id === transactionId 
                  ? { ...pix, status: 'confirmed' as const }
                  : pix
              )
            );
            
            toast({
              title: "PIX Confirmado!",
              description: `PIX de R$ ${amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} foi confirmado.`
            });
            
            clearInterval(checkInterval);
            setIsCheckingPayments(false);
          }
        } catch (error) {
          console.error('Erro ao verificar status do pagamento:', error);
        }
      }, 5000); // Verificação a cada 5 segundos
      
    } catch (error) {
      console.error('Erro ao iniciar verificação de pagamento:', error);
      setIsCheckingPayments(false);
      
      toast({
        variant: "destructive",
        title: "Erro na verificação",
        description: "Não foi possível iniciar a verificação do pagamento. Tente novamente mais tarde."
      });
    }
  };

  const copyPixAddress = async (pixId: string, address: string) => {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedPixId(pixId);
      toast({
        title: "Copiado!",
        description: "Endereço PIX copiado para a área de transferência."
      });
      setTimeout(() => setCopiedPixId(""), 2000);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao copiar",
        description: "Não foi possível copiar o endereço PIX."
      });
    }
  };

  const handleSubmit = async (data: PaymentFormData) => {
    setTotalBrlValue(data.totalBrlValue);
  };

  const handlePaymentConfirmed = () => {
    if (!isFullyPaid) {
      toast({
        variant: "destructive",
        title: "Pagamento incompleto",
        description: `Ainda faltam R$ ${remainingAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} para completar o pagamento.`
      });
      return;
    }
    
    const formData = form.getValues();
    
    if (!formData.clientEmail) {
      toast({
        variant: "destructive",
        title: "E-mail não informado",
        description: "Por favor, informe o e-mail do cliente para continuar."
      });
      return;
    }
    
    onPaymentConfirmed(formData);
  };

  const handleBackButton = () => {
    if (pixPayments.length > 0 || watchTotalBrlValue > 0) {
      setIsCloseDialogOpen(true);
    } else {
      onBack();
    }
  };


  const confirmClose = () => {
    setIsCloseDialogOpen(false);
    onBack();
  };

  return (
    <div className="p-1">
      <Button variant="ghost" onClick={handleBackButton} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
      </Button>

      <AlertDialog 
        open={isCloseDialogOpen} 
        onOpenChange={(open) => {

          if (!open) setIsCloseDialogOpen(false);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tem certeza que deseja sair?</AlertDialogTitle>
            <AlertDialogDescription>
              Você está no meio do processo de geração de PIX. Se sair agora, todos os dados inseridos serão perdidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmClose}>Sim, quero sair</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card>
        <CardHeader>
          <CardTitle>Pagamento PIX</CardTitle>
          <CardDescription>
            Informe o valor total da operação em BRL e gere PIX para pagamento.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 gap-4">
                <FormField
                  control={form.control}
                  name="clientEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>E-mail Cliente</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="cliente@exemplo.com"
                          className="text-md"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <FormField
                  control={form.control}
                  name="totalBrlValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valor Total da Operação (BRL)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0.01"
                          placeholder="0.00"
                          className="text-2xl font-bold text-center text-green-600 h-16"
                          disabled={isTotalValueLocked}
                          value={field.value}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value);
                            if (value < 0) {
                              field.onChange(0);
                            } else {
                              field.onChange(value);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                      {isTotalValueLocked && (
                        <p className="text-sm text-muted-foreground">
                          Valor total bloqueado após gerar o primeiro PIX
                        </p>
                      )}
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="pixAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valor de Cada PIX (BRL)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0.01"
                          max={watchTotalBrlValue || undefined}
                          placeholder="100.00"
                          className="text-xl font-bold text-center text-blue-600 h-16"
                          value={field.value}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value);
                            if (value < 0) {
                              field.onChange(0);
                            } else if (watchTotalBrlValue && value > watchTotalBrlValue) {
                              field.onChange(watchTotalBrlValue);
                            } else {
                              field.onChange(value);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                      {watchTotalBrlValue && watchPixAmount && watchPixAmount > watchTotalBrlValue && (
                        <p className="text-sm text-yellow-600">
                          ⚠️ Valor do PIX será limitado ao valor total da operação
                        </p>
                      )}
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={watchTotalBrlValue <= 0}>
                  Definir Valor Total
                </Button>
              </div>
            </form>
          </Form>

          {watchTotalBrlValue > 0 && (
            <div className="mt-8 space-y-6">
              {/* Resumo do Pagamento */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    R$ {totalPaid.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-sm text-muted-foreground">Pago</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    R$ {totalPending.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-sm text-muted-foreground">Pendente</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    R$ {remainingAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-sm text-muted-foreground">Restante</div>
                </div>
              </div>

              <div className="flex justify-center">
                <Button 
                  onClick={generateNewPix}
                  disabled={
                    isGeneratingPix || 
                    remainingAmount <= 0 || 
                    !watchPixAmount || 
                    watchPixAmount <= 0 ||
                    watchPixAmount > watchTotalBrlValue
                  }
                  size="lg"
                >
                  {isGeneratingPix ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Gerando PIX...
                    </>
                  ) : (
                    <>
                      <QrCode className="mr-2 h-4 w-4" />
                      Gerar Novo PIX (R$ {watchPixAmount?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'})
                    </>
                  )}
                </Button>
              </div>

              {watchPixAmount && watchPixAmount > watchTotalBrlValue && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertDescription className="text-red-800">
                    <div className="font-semibold">❌ Valor do PIX inválido</div>
                    <div>
                      O valor do PIX (R$ {watchPixAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}) não pode ser maior que o valor total da operação (R$ {watchTotalBrlValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}).
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {watchPixAmount && watchPixAmount > remainingAmount && remainingAmount > 0 && watchPixAmount <= watchTotalBrlValue && (
                <Alert className="border-yellow-200 bg-yellow-50">
                  <AlertDescription className="text-yellow-800">
                    <div className="font-semibold">⚠️ Valor do PIX maior que o restante</div>
                    <div>
                      O valor do PIX (R$ {watchPixAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}) é maior que o valor restante (R$ {remainingAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}). 
                      O PIX será gerado com o valor restante.
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {pixPayments.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">PIX Gerados</h3>
                  <div className="space-y-3">
                    {pixPayments.map((pix) => (
                      <div key={pix.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="font-medium">
                              R$ {pix.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </div>
                            <div className="text-sm text-muted-foreground font-mono">
                              {pix.address}
                            </div>
                            <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              pix.status === 'confirmed' 
                                ? 'bg-green-100 text-green-800' 
                                : pix.status === 'failed'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {pix.status === 'confirmed' && '✅ Confirmado'}
                              {pix.status === 'failed' && '❌ Falhou'}
                              {pix.status === 'pending' && '⏳ Pendente'}
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyPixAddress(pix.id, pix.address)}
                            disabled={copiedPixId === pix.id}
                          >
                            {copiedPixId === pix.id ? (
                              <Check className="h-4 w-4 text-green-600" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-center">
                <Button 
                  onClick={handlePaymentConfirmed} 
                  size="lg"
                  disabled={!isFullyPaid}
                  className={isFullyPaid ? 'bg-green-600 hover:bg-green-700' : ''}
                >
                  {isFullyPaid 
                    ? 'Pagamento Completo - Continuar' 
                    : `Faltam R$ ${remainingAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                  }
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
