"use client";

import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Operation } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

type PixProviderFeeType = "fixed" | "percent";

const calculatorSchema = z.object({
  faturamento: z.coerce.number().min(0, "O faturamento não pode ser negativo."),
  receitaBruta: z.coerce.number().min(0, "A receita bruta não pode ser negativa."),
  repasse: z
    .coerce
    .number()
    .min(0, "A porcentagem de repasse não pode ser negativa.")
    .max(100, "A porcentagem de repasse não pode ser maior que 100."),

  outputReceipts: z.array(
    z.object({
      url: z.string().optional().default(""),
      name: z.string().optional().default(""),
    })
  ),

  pixProviderFeeType: z.enum(["fixed", "percent"]).default("fixed"),
  pixProviderFeeValue: z.coerce.number().min(0, "A taxa PIX não pode ser negativa.").default(0),
});

type CalculatorFormData = z.infer<typeof calculatorSchema>;

interface ModalCalculatorProps {
  operation: Operation | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;

  onSaveModal: (
    operationId: string,
    data: {
      faturamento: number;
      receitaBruta: number;
      repasse: number;
      receitaLiquida: number;
      pixProviderFeeType: PixProviderFeeType;
      pixProviderFeeValue: number;
      pixProviderFeeBRL: number;
    }
  ) => void;
}

export function ModalCalculator({ operation, isOpen, onOpenChange, onSaveModal }: ModalCalculatorProps) {
  const [receitaLiquida, setReceitaLiquida] = useState<number | null>(null);

  const [pixFeeBRL, setPixFeeBRL] = useState<number>(0);

  const form = useForm<CalculatorFormData>({
    resolver: zodResolver(calculatorSchema),
    defaultValues: {
      faturamento: 0,
      receitaBruta: 0,
      repasse: 0,
      outputReceipts: [{url: '', name: ''}],
      pixProviderFeeType: "fixed",
      pixProviderFeeValue: 0,
    },
  });

  const watchFaturamento = form.watch("faturamento");
  const watchReceitaBruta = form.watch("receitaBruta");
  const watchRepasse = form.watch("repasse");
  const watchPixType = form.watch("pixProviderFeeType");
  const watchPixValue = form.watch("pixProviderFeeValue");

  // calcula a taxa PIX em BRL conforme tipo (fixa R$ ou percentual %)
  const computedPixFeeBRL = useMemo(() => {
    const v = Number(watchPixValue) || 0;
    if (v <= 0) return 0;

    if (watchPixType === "fixed") return v;

    const base = Number(watchFaturamento) || 0;
    return base * (v / 100);
  }, [watchPixType, watchPixValue, watchFaturamento]);

  const { toast } = useToast();

  useEffect(() => {
    setPixFeeBRL(computedPixFeeBRL);
  }, [computedPixFeeBRL]);

  useEffect(() => {
    if (watchReceitaBruta >= 0 && watchRepasse >= 0) {
      // Para OTC Indicador: o repasse é a % do Indicador sobre Receita Líquida Total
      // Para outros casos: o repasse é a % da Higher sobre Receita Bruta
      const isOtcIndicador = operation?.modality === 'OTC' && operation?.otcType === 'Indicador';
      
      if (isOtcIndicador) {
        // Repasse Higher % = 100% - % Indicador
        const repasseHigherPercent = Math.max(0, 100 - watchRepasse);
        const repasseValor = watchReceitaBruta * (repasseHigherPercent / 100);
        const iof = repasseValor * 0.0038;
        const pisCofins = repasseValor * 0.0465;
        const reportBc = repasseValor * 0.18;

        // Receita Líquida Total (antes da divisão Indicador/Higher)
        const receitaLiquidaTotal = repasseValor - (iof + pisCofins + reportBc + computedPixFeeBRL);
        
        // Repasse Indicador sobre Receita Líquida Total
        const repasseIndicadorValor = receitaLiquidaTotal * (watchRepasse / 100);
        
        // Receita Líquida Final (Higher) = Receita Líquida Total - Repasse Indicador
        const newReceitaLiquida = receitaLiquidaTotal - repasseIndicadorValor;
        setReceitaLiquida(newReceitaLiquida);
      } else {
        // Para Câmbio e OTC Nativa: cálculo normal
        const repasseValor = watchReceitaBruta * (watchRepasse / 100);
        const iof = repasseValor * 0.0038;
        const pisCofins = repasseValor * 0.0465;
        const reportBc = repasseValor * 0.18;

        const newReceitaLiquida = repasseValor - (iof + pisCofins + reportBc + computedPixFeeBRL);
        setReceitaLiquida(newReceitaLiquida);
      }
    } else {
      setReceitaLiquida(null);
    }
  }, [watchReceitaBruta, watchRepasse, computedPixFeeBRL, operation]);

  useEffect(() => {
  if (operation) {
    const operationValue =
      (operation.operationValue ?? operation.brlValue ?? 0) as number;

    form.reset({
      faturamento: operationValue,
      receitaBruta:
        (operation.receitaBruta ?? operation.spreadBRL ?? 0) as number,
      repasse: (operation.repasse ?? 0) as number,

      outputReceipts:
        operation.outputReceipts ?? [{ url: "", name: "" }],

      pixProviderFeeType:
        ((operation as any).pixProviderFeeType ?? "fixed") as PixProviderFeeType,
      pixProviderFeeValue: Number(
        (operation as any).pixProviderFeeValue ?? 0
      ),
    });
  }
}, [operation, form]);

  const handleSave = (data: CalculatorFormData) => {
    if (operation) {
      onSaveModal(operation.id, {
        faturamento: data.faturamento,
        receitaBruta: data.receitaBruta,
        repasse: data.repasse,
        receitaLiquida: receitaLiquida ?? 0,
        pixProviderFeeType: data.pixProviderFeeType,
        pixProviderFeeValue: data.pixProviderFeeValue,
        pixProviderFeeBRL: computedPixFeeBRL,
      });
    }
  };

  if (!operation) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Calculadora de Modal - {operation.companyName}</DialogTitle>
          <DialogDescription>
            Preencha os dados para calcular e registrar o modal da operação {operation.id}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
                <FormField control={form.control} name="faturamento" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Valor da Operação(BRL)</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField control={form.control} name="receitaBruta" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Receita Bruta (Spread BRL)</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField control={form.control} name="repasse" render={({ field }) => (
                    <FormItem>
                        <FormLabel>% Repasse</FormLabel>
                        <FormControl><Input type="number" placeholder="Ex: 10" {...field} readOnly /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>

                <div className="p-4 bg-muted/50 rounded-lg space-y-3">
              <p className="text-sm font-medium">Taxa PIX da Provedora (por operação)</p>

              <FormField
                control={form.control}
                name="pixProviderFeeType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo</FormLabel>
                    <FormControl>
                      <select
                        className="w-full h-10 rounded-md border bg-background px-3 text-sm"
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        <option value="fixed">Fixa (R$)</option>
                        <option value="percent">Percentual (%)</option>
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pixProviderFeeValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor {watchPixType === "percent" ? "(%)" : "(R$)"}</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="text-sm text-muted-foreground">
                Taxa PIX calculada:{" "}
                <span className="font-semibold">
                  {pixFeeBRL.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </span>
              </div>
            </div>

            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm font-medium">Receita Líquida</p>
              <p className="text-lg font-bold">
                {receitaLiquida !== null
                  ? `R$ ${receitaLiquida.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`
                  : "..."}
              </p>
            </div>

                {operation?.paymentReceipts && operation.paymentReceipts.length > 0 && (
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm font-medium mb-2">Comprovantes de Entrada (Operacional)</p>
                    <div className="space-y-1">
                      {operation.paymentReceipts.map((file, index) => (
                        <a
                          key={index}
                          href={file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={file.name}
                          className="text-sm text-blue-600 hover:underline block"
                        >
                          {file.name}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <FormField control={form.control} name="outputReceipts" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Adicionar Comprovantes de Saída</FormLabel>
                    <FormControl>
                      <Input
                        type="file"
                        multiple
                        accept="image/*,.pdf"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files || []);
                          if (files.length > 0) {
                            try {
                              const formData = new FormData();
                              files.forEach(file => formData.append('files', file));

                              const response = await fetch('/api/upload', {
                                method: 'POST',
                                body: formData,
                              });

                              if (response.ok) {
                                const data = await response.json();
                                const currentFiles = field.value || [];
                                field.onChange([...currentFiles, ...data.files]);
                              } else {
                                toast({
                                  variant: 'destructive',
                                  title: 'Erro no upload',
                                  description: 'Não foi possível fazer upload dos arquivos.',
                                });
                              }
                            } catch (error) {
                              console.error('Erro no upload:', error);
                              toast({
                                variant: 'destructive',
                                title: 'Erro no upload',
                                description: 'Erro ao enviar arquivos.',
                              });
                            }
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                    <p className="text-sm text-muted-foreground">
                      Selecione comprovantes de saída (imagens ou PDF) para adicionar.
                    </p>
                    {field.value && field.value.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <p className="text-sm font-medium">Comprovantes adicionados:</p>
                        {field.value.map((file, index) => (
                          <a
                            key={index}
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            download={file.name}
                            className="text-sm text-green-600 hover:underline block"
                          >
                            {file.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </FormItem>
                )} />

                <DialogFooter>
                    <Button type="submit">Salvar Modal da Operação</Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}