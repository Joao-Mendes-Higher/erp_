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
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { Operation } from "@/lib/types";

const calculatorSchema = z.object({
  faturamento: z.coerce.number().positive("O faturamento deve ser positivo."),
  receitaBruta: z.coerce.number().positive("A receita bruta deve ser positiva."),
  repasse: z.coerce.number().min(0, "A porcentagem de repasse não pode ser negativa.").max(100, "A porcentagem de repasse não pode ser maior que 100."),
});

type CalculatorFormData = z.infer<typeof calculatorSchema>;

interface ModalCalculatorProps {
  operation: Operation | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function ModalCalculator({ operation, isOpen, onOpenChange }: ModalCalculatorProps) {
  const [receitaLiquida, setReceitaLiquida] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  const form = useForm<CalculatorFormData>({
    resolver: zodResolver(calculatorSchema),
    defaultValues: {
      faturamento: 0,
      receitaBruta: 0,
      repasse: 0,
    },
  });

  const watchReceitaBruta = form.watch("receitaBruta");
  const watchRepasse = form.watch("repasse");

  useEffect(() => {
    if (watchReceitaBruta > 0 && watchRepasse >= 0) {
      const newReceitaLiquida = watchReceitaBruta - (watchReceitaBruta * (watchRepasse / 100));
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
            repasse: 0,
        });
        setShowResult(false);
    }
  }, [operation, form]);


  const handleCalculate = (data: CalculatorFormData) => {
    setShowResult(true);
  };
  
  if (!operation) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Calculadora de Modal - {operation.companyName}</DialogTitle>
          <DialogDescription>
            Preencha os dados para calcular o modal da operação {operation.id}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleCalculate)} className="space-y-4">
                <FormField control={form.control} name="faturamento" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Faturamento</FormLabel>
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
                        <FormControl><Input type="number" placeholder="Ex: 10" {...field} /></FormControl>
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

                <DialogFooter>
                    <Button type="submit">Gerar Modal da Operação</Button>
                </DialogFooter>
            </form>
        </Form>
        {showResult && receitaLiquida !== null && (
            <div className="mt-6 p-4 border-t">
                <h3 className="text-lg font-semibold mb-2">Resultado do Modal</h3>
                <div className="space-y-2 text-sm">
                    <p><strong>Faturamento:</strong> R$ {form.getValues('faturamento').toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    <p><strong>Receita Bruta:</strong> R$ {form.getValues('receitaBruta').toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    <p><strong>% Repasse:</strong> {form.getValues('repasse')}%</p>
                    <p className="font-bold"><strong>Receita Líquida:</strong> R$ {receitaLiquida.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
            </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
