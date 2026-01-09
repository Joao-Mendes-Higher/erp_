"use client";

import { useState, useEffect } from "react";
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

const calculatorSchema = z.object({
  faturamento: z.coerce.number().positive("O faturamento deve ser positivo."),
  receitaBruta: z.coerce.number().positive("A receita bruta deve ser positiva."),
  repasse: z.coerce.number().min(0, "A porcentagem de repasse não pode ser negativa.").max(100, "A porcentagem de repasse não pode ser maior que 100."),
  outputReceipts: z.array(z.object({ url: z.string().optional().default(''), name: z.string().optional().default('') })).optional(),
});

type CalculatorFormData = z.infer<typeof calculatorSchema>;

interface ModalCalculatorProps {
  operation: Operation | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSaveModal: (operationId: string, data: { faturamento: number, receitaBruta: number, repasse: number, receitaLiquida: number, outputReceipts?: { url: string; name: string }[] }) => void;
}

export function ModalCalculator({ operation, isOpen, onOpenChange, onSaveModal }: ModalCalculatorProps) {
  const [receitaLiquida, setReceitaLiquida] = useState<number | null>(null);

  const form = useForm<CalculatorFormData>({
    resolver: zodResolver(calculatorSchema),
    defaultValues: {
      faturamento: 0,
      receitaBruta: 0,
      repasse: 0,
      outputReceipts: [{url: '', name: ''}],
    },
  });

  const watchReceitaBruta = form.watch("receitaBruta");
  const watchRepasse = form.watch("repasse");

  const { toast } = useToast();

  useEffect(() => {
    if (watchReceitaBruta > 0 && watchRepasse >= 0) {
      // Receita Líquida: Repasse Higher - IOF - PIS/COFINS - Report BC
      const repasseValor = watchReceitaBruta * (watchRepasse / 100);
      const iof = repasseValor * 0.0038;
      const pisCofins = repasseValor * 0.0465;
      const reportBc = repasseValor * 0.18;
      const newReceitaLiquida = repasseValor - (iof + pisCofins + reportBc);
      setReceitaLiquida(newReceitaLiquida);
    } else {
      setReceitaLiquida(null);
    }
  }, [watchReceitaBruta, watchRepasse]);
  
  useEffect(() => {
    if (operation) {
        form.reset({
            faturamento: 0,
            receitaBruta: operation.spreadBRL,
            repasse: operation.repasse ?? 0,
            outputReceipts: operation.outputReceipts ?? [{url: '', name: ''}],
        });
    }
  }, [operation, form]);


  const handleSave = (data: CalculatorFormData) => {
    if (operation) {
      onSaveModal(operation.id, {
        ...data,
        receitaLiquida: receitaLiquida ?? 0,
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

                <div className="p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm font-medium">Receita Líquida</p>
                    <p className="text-lg font-bold">
                        {receitaLiquida !== null 
                            ? `R$ ${receitaLiquida.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
                            : '...'}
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
                    <Button type="submit">Gerar Modal da Operação</Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
