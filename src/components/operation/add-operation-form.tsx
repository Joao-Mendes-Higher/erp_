
"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar as CalendarIcon, Loader2, ArrowLeft, Info, RefreshCw } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { Operation } from '@/lib/types';
import { exchangeRateService, type ExchangeRate } from '@/services/exchangeRateService';

// Função para criar schema dinâmico com validação de valor mínimo
const createDetailsSchema = (getMinValue: (currency: string) => number) => z.object({
  date: z.date({ required_error: "A data é obrigatória." }),
  flow: z.enum(["D0", "D1", "D2"], { required_error: "O fluxo é obrigatório." }),
  time: z.string().min(1, "O horário é obrigatório."),
  companyName: z.string().min(1, "O nome da empresa é obrigatório."),
  cnpj: z.string().min(1, "O CNPJ é obrigatório."),
  compliceConfirmed: z.boolean(),
  operationType: z.enum(["entrada", "saida"], { required_error: "O tipo de operação é obrigatório." }),
  currency: z.string().min(1, "A moeda é obrigatória."),
  currencyValue: z.coerce.number().positive("O valor deve ser positivo."),
  brlValue: z.coerce.number().positive("O valor deve ser positivo."),
  levelingRate: z.coerce.number().positive("A taxa deve ser positiva."),
  clientRate: z.coerce.number().positive("A taxa deve ser positiva."),
  fee: z.coerce.number().min(0, "A tarifa não pode ser negativa.").default(0),
  bank: z.string().min(1, "O banco/corretora é obrigatório."),
  salesperson: z.string().min(1, "O nome do comercial é obrigatório."),
}).refine((data) => {
  const minValue = getMinValue(data.currency);
  return data.currencyValue >= minValue;
}, (data) => ({
  message: `O valor mínimo para ${data.currency} é ${getMinValue(data.currency).toLocaleString('pt-BR')} (equivalente a USD 5.000)`,
  path: ["currencyValue"]
}));

type DetailsFormData = z.infer<ReturnType<typeof createDetailsSchema>>;

interface AddOperationFormProps {
  onSaveOperation: (operation: Omit<Operation, 'id'>, id?: string) => void;
  operationToEdit?: Operation | null;
}

const cambioProviders = ["BS2 70%", "MONEYCORP 70%", "TOPAZIO 70%", "OUROMINAS 70%", "AÇORIANA 70%", "TERRA INVESTIMENTOS 75%", "EFEX 100%", "BRAZA BANK 65%"];
const otcIndicators = ["IZI PAY", "PERSONAL", "NTX"];

// Valor mínimo base em USD
const USD_MINIMUM = 5000;

const defaultFormValues = {
    date: new Date(),
    flow: 'D0' as 'D0' | 'D1' | 'D2',
    time: '',
    companyName: '',
    cnpj: '',
    compliceConfirmed: false,
    salesperson: '',
    operationType: 'entrada' as 'entrada' | 'saida',
    currency: 'USD',
    currencyValue: USD_MINIMUM, // Será ajustado dinamicamente para cada moeda
    brlValue: 0,
    bank: '',
    levelingRate: 0,
    clientRate: 0,
    fee: 0,
};


export function AddOperationForm({ onSaveOperation, operationToEdit }: AddOperationFormProps) {
  const [step, setStep] = useState(1);
  const [detailsData, setDetailsData] = useState<DetailsFormData | null>(null);
  const [modality, setModality] = useState<'OTC' | 'Câmbio' | null>(null);
  const [otcType, setOtcType] = useState<'Nativa Higher' | 'Indicador' | null>(null);
  const [otcRate, setOtcRate] = useState<string>('');
  const [otcIndicator, setOtcIndicator] = useState<string>('');
  const [otcCustomIndicator, setOtcCustomIndicator] = useState<string>('');
  const [cambioProvider, setCambioProvider] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Estados para cotações em tempo real
  const [exchangeRates, setExchangeRates] = useState<Map<string, ExchangeRate>>(new Map());
  const [isLoadingRates, setIsLoadingRates] = useState(false);
  const [lastRateUpdate, setLastRateUpdate] = useState<Date | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const { toast } = useToast();

  // Funções para cotações
  const fetchExchangeRates = useCallback(async () => {
    if (isLoadingRates) return; // Evita múltiplas chamadas simultâneas
    
    setIsLoadingRates(true);
    try {
      const rates = await exchangeRateService.getAllRates();
      
      if (rates.size === 0) {
        // Se não conseguir buscar, usa valores fallback
        const fallbackRates = exchangeRateService.getFallbackRates();
        setExchangeRates(fallbackRates);
        toast({
          variant: "destructive",
          title: "Cotações Offline",
          description: "Usando valores aproximados. APIs indisponíveis."
        });
      } else {
        setExchangeRates(rates);
        setLastRateUpdate(new Date());
        toast({
          title: "Cotações Atualizadas",
          description: `${rates.size} moedas atualizadas com sucesso.`
        });
      }
    } catch (error) {
      console.error('Erro ao buscar cotações:', error);
      const fallbackRates = exchangeRateService.getFallbackRates();
      setExchangeRates(fallbackRates);
      toast({
        variant: "destructive",
        title: "Erro nas Cotações",
        description: "Usando valores aproximados. Verifique sua conexão."
      });
    } finally {
      setIsLoadingRates(false);
    }
  }, [isLoadingRates, toast]);

  const getMinimumValue = useCallback((currency: string): number => {
    const rate = exchangeRates.get(currency);
    if (!rate) return USD_MINIMUM;
    
    if (currency === 'USD' || currency === 'USDT') {
      return USD_MINIMUM;
    }
    
    // Converte USD 5000 para a moeda específica
    if (rate.rateToUSD > 0) {
      const minValue = USD_MINIMUM / rate.rateToUSD;
      
      // Formata conforme o tipo de moeda
      if (currency === 'BTC') {
        return Math.round(minValue * 100000000) / 100000000; // 8 decimais para BTC
      } else if (currency === 'TRX') {
        return Math.round(minValue); // Número inteiro para TRX
      } else {
        return Math.round(minValue * 100) / 100; // 2 decimais para outras moedas
      }
    }
    
    return USD_MINIMUM;
  }, [exchangeRates]);

  const getUSDValue = useCallback((currency: string, amount: number): number => {
    if (currency === 'USD') return amount;
    
    const rate = exchangeRates.get(currency);
    if (!rate || amount <= 0) return 0;
    
    // Usa mais precisão para cálculos USD (6 decimais)
    return Math.round((amount * rate.rateToUSD) * 1000000) / 1000000;
  }, [exchangeRates]);

  const getBRLValue = useCallback((currency: string, amount: number): number => {
    const rate = exchangeRates.get(currency);
    if (!rate || amount <= 0) return 0;
    
    return Math.round((amount * rate.rateToBRL) * 100) / 100;
  }, [exchangeRates]);

  const detailsSchema = createDetailsSchema(getMinimumValue);
  
  const form = useForm<DetailsFormData>({
    resolver: zodResolver(detailsSchema),
    defaultValues: defaultFormValues,
  });

  // Inicialização: carrega valores fallback primeiro, depois tenta buscar cotações reais
  useEffect(() => {
    if (!isInitialized) {
      // Carrega valores fallback imediatamente
      const fallbackRates = exchangeRateService.getFallbackRates();
      setExchangeRates(fallbackRates);
      setIsInitialized(true);
      
      // Tenta buscar cotações reais após um pequeno delay
      const timer = setTimeout(() => {
        fetchExchangeRates();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [isInitialized, fetchExchangeRates]);

  useEffect(() => {
    if (operationToEdit) {
      form.reset({
        ...operationToEdit,
        date: new Date(operationToEdit.date),
        time: operationToEdit.time || '',
        compliceConfirmed: operationToEdit.compliceConfirmed || false,
        brlValue: operationToEdit.brlValue, // Mantém valor original ao editar
      });
      setModality(operationToEdit.modality);
      setOtcType(operationToEdit.otcType || null);
      setOtcRate(operationToEdit.otcRate?.toString() || '');
      setOtcIndicator(operationToEdit.otcIndicator || '');
      setCambioProvider(operationToEdit.cambioProvider || '');
      setStep(1); 
    } else {
      form.reset(defaultFormValues);
      setStep(1);
      setDetailsData(null);
      setModality(null);
      setOtcType(null);
      setOtcRate('');
      setOtcIndicator('');
      setOtcCustomIndicator('');
      setCambioProvider('');
    }
  }, [operationToEdit, form]);

  const watchClientRate = form.watch("clientRate");
  const watchLevelingRate = form.watch("levelingRate");
  const watchCurrencyValue = form.watch("currencyValue");
  const watchCurrency = form.watch("currency");

  const [spreadPercent, setSpreadPercent] = useState(0);
  const [spreadBRL, setSpreadBRL] = useState(0);

  useEffect(() => {
    if (watchClientRate > 0 && watchLevelingRate > 0) {
      const newSpreadPercent = ((watchClientRate - watchLevelingRate) / watchLevelingRate) * 100;
      setSpreadPercent(newSpreadPercent);
      if(watchCurrencyValue > 0) {
        const newSpreadBRL = (watchClientRate - watchLevelingRate) * watchCurrencyValue;
        setSpreadBRL(newSpreadBRL);
      }
    } else {
      setSpreadPercent(0);
      setSpreadBRL(0);
    }
  }, [watchClientRate, watchLevelingRate, watchCurrencyValue]);

  // Atualiza valor mínimo quando a moeda muda (apenas para novas operações)
  useEffect(() => {
    if (watchCurrency && !operationToEdit && exchangeRates.size > 0 && isInitialized) {
      const minValue = getMinimumValue(watchCurrency);
      // Sempre define o valor mínimo ao trocar de moeda
      form.setValue("currencyValue", minValue);
    }
  }, [watchCurrency, operationToEdit, exchangeRates.size, isInitialized, getMinimumValue, form]);

  const handleDetailsSubmit = (data: DetailsFormData) => {
    setDetailsData(data);
    setStep(2);
  };

  const selectModality = (selectedModality: 'OTC' | 'Câmbio') => {
    setModality(selectedModality);
    setOtcType(null);
    setCambioProvider('');
    setStep(3);
  }

  const selectOtcType = (type: 'Nativa Higher' | 'Indicador') => {
    setOtcType(type);
    if (type === 'Nativa Higher') {
      handleSubmitOperation();
    }
  }

  const handleOtcIndicadorSubmit = () => {
    const finalIndicator = otcIndicator === 'custom' ? otcCustomIndicator : otcIndicator;
    if (!finalIndicator) {
        toast({ variant: "destructive", title: "Indicador inválido", description: "Por favor, selecione ou insira um indicador." });
        return;
    }
     if (!otcRate || parseFloat(otcRate) <= 0) {
        toast({ variant: "destructive", title: "Taxa inválida", description: "A porcentagem de repasse deve ser um valor positivo." });
        return;
    }
    handleSubmitOperation();
  }

  const handleCambioSubmit = (provider: string) => {
    setCambioProvider(provider);
    handleSubmitOperation(provider);
  }

  const handleSubmitOperation = (provider?: string) => {
    if (!detailsData || !modality) return;
    setIsLoading(true);

    const finalProvider = provider || cambioProvider;
    let operationRepasse: number | undefined = 0;
    let finalOtcIndicator = '';

    if (modality === 'Câmbio' && finalProvider) {
        const match = finalProvider.match(/(\d+)\s*%/);
        if (match) {
            operationRepasse = parseInt(match[1], 10);
        }
    } else if (modality === 'OTC' && otcType === 'Indicador') {
        operationRepasse = otcRate ? parseFloat(otcRate) : 0;
        finalOtcIndicator = otcIndicator === 'custom' ? otcCustomIndicator : otcIndicator;
    }

    const finalOperation: Omit<Operation, 'id'> = {
        ...detailsData,
        spreadPercent,
        spreadBRL,
        modality,
        otcType,
        otcRate: otcRate ? parseFloat(otcRate) : undefined,
        otcIndicator: finalOtcIndicator,
        cambioProvider: finalProvider,
        status: 'Concluída',
        customer: detailsData.companyName,
        amount: `R$ ${detailsData.brlValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        repasse: operationRepasse,
    };

    setTimeout(() => {
        onSaveOperation(finalOperation, operationToEdit?.id);
        setIsLoading(false);
    }, 1000);
  };
  
  const goBack = () => {
    if (step > 1) {
        if(step === 3 && modality === 'OTC' && otcType === 'Indicador') {
          setOtcType(null);
          return;
        }
        setStep(step - 1)
    };
  }

  return (
    <div className="p-1">
      {isLoading && <div className="absolute inset-0 bg-white/80 z-50 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>}
      
      {step > 1 && (
        <Button variant="ghost" onClick={goBack} className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4"/> Voltar
        </Button>
      )}

      {step === 1 && (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleDetailsSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <FormField control={form.control} name="date" render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Data</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild><FormControl>
                                    <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                        {field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                </FormControl></PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={ptBR}/>
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                        </FormItem>
                    )}/>
                    <FormField control={form.control} name="flow" render={({ field }) => (
                         <FormItem><FormLabel>Fluxo</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Selecione o fluxo" /></SelectTrigger></FormControl>
                            <SelectContent><SelectItem value="D0">D0</SelectItem><SelectItem value="D1">D1</SelectItem><SelectItem value="D2">D2</SelectItem></SelectContent>
                        </Select><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="time" render={({ field }) => (
                        <FormItem><FormLabel>Horário</FormLabel><FormControl><Input type="time" placeholder="09:00" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="companyName" render={({ field }) => (
                        <FormItem><FormLabel>Nome da Empresa</FormLabel><FormControl><Input placeholder="Ex: Acme Inc" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="cnpj" render={({ field }) => (
                        <FormItem><FormLabel>CNPJ</FormLabel><FormControl><Input placeholder="00.000.000/0000-00" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="compliceConfirmed" render={({ field }) => (
                        <FormItem className="space-y-3"><FormLabel>Complice Confirmado</FormLabel><FormControl>
                            <RadioGroup onValueChange={(value) => field.onChange(value === 'true')} value={field.value ? 'true' : 'false'} className="flex items-center space-x-4">
                                <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="true" /></FormControl><FormLabel className="font-normal">Sim</FormLabel></FormItem>
                                <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="false" /></FormControl><FormLabel className="font-normal">Não</FormLabel></FormItem>
                            </RadioGroup>
                        </FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="salesperson" render={({ field }) => (
                        <FormItem><FormLabel>Comercial</FormLabel><FormControl><Input placeholder="Ex: João Silva" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="operationType" render={({ field }) => (
                        <FormItem className="space-y-3"><FormLabel>Tipo de Operação da Moeda</FormLabel><FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex items-center space-x-4">
                                <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="entrada" /></FormControl><FormLabel className="font-normal">Entrada da Moeda</FormLabel></FormItem>
                                <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="saida" /></FormControl><FormLabel className="font-normal">Saída da Moeda</FormLabel></FormItem>
                            </RadioGroup>
                        </FormControl><FormMessage /></FormItem>
                    )}/>
                     <FormField control={form.control} name="currency" render={({ field }) => (
                        <FormItem><FormLabel>Moeda Negociada</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Selecione a moeda" /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="USDT">USDT - Tether USD</SelectItem>
                                <SelectItem value="BTC">BTC - Bitcoin</SelectItem>
                                <SelectItem value="TRX">TRX - Tron</SelectItem>
                                <SelectItem value="USD">USD - Dólar Americano</SelectItem>
                                <SelectItem value="EUR">EUR - Euro</SelectItem>
                                <SelectItem value="AED">AED - Dirham dos Emirados Árabes Unidos</SelectItem>
                            </SelectContent>
                        </Select><FormMessage /></FormItem>
                    )}/>
                </div>
                
                <Alert className="my-4">
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                        <div className="space-y-2">
                            <div>
                                <strong>Importante:</strong> Se a operação for de <strong>entrada</strong> da moeda selecionada, automaticamente será uma <strong>saída de BRL</strong>. 
                                Se for <strong>saída</strong> da moeda selecionada, será uma <strong>entrada de BRL</strong>.
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <span className={`inline-block w-2 h-2 rounded-full ${
                                    exchangeRates.size > 0 
                                        ? (Array.from(exchangeRates.values()).some(rate => rate.source === 'binance' || rate.source === 'coingecko') 
                                            ? 'bg-green-500' // Verde se tem dados em tempo real
                                            : 'bg-orange-500') // Laranja se só tem BACEN/fallback
                                        : 'bg-yellow-500' // Amarelo se carregando
                                }`}></span>
                                <span>
                                    {exchangeRates.size > 0 
                                        ? `${Array.from(exchangeRates.values()).some(rate => rate.source === 'binance' || rate.source === 'coingecko') 
                                            ? 'Cotações em tempo real' 
                                            : 'Cotações aproximadas'} (${exchangeRates.size} moedas)`
                                        : 'Carregando cotações...'}
                                </span>
                                {lastRateUpdate && (
                                    <span className="text-muted-foreground">
                                        • Última atualização: {format(lastRateUpdate, 'HH:mm:ss', { locale: ptBR })}
                                    </span>
                                )}
                            </div>
                        </div>
                    </AlertDescription>
                </Alert>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <FormField control={form.control} name="currencyValue" render={({ field }) => {
                        const currentCurrency = watchCurrency || 'USD';
                        const minValue = getMinimumValue(currentCurrency);
                        const formattedMinValue = minValue.toLocaleString('pt-BR');
                        
                        return (
                            <FormItem>
                                <FormLabel>
                                    Valor {currentCurrency} (mín. {formattedMinValue})
                                    {isLoadingRates && <RefreshCw className="inline-block ml-2 h-3 w-3 animate-spin" />}
                                </FormLabel>
                                <FormControl>
                                    <Input 
                                        type="number" 
                                        step={currentCurrency === 'BTC' ? '0.00000001' : currentCurrency === 'TRX' ? '1' : '0.01'}
                                        placeholder={minValue.toString()} 
                                        {...field} 
                                    />
                                </FormControl>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Equivalente ao mínimo de US$ 5.000
                                </p>
                                <FormMessage />
                            </FormItem>
                        );
                    }}/>
                    <div className="space-y-2">
                        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            Conversões Automáticas
                            {isLoadingRates && <RefreshCw className="inline-block ml-2 h-3 w-3 animate-spin" />}
                        </label>
                        
                        {/* Conversão USD */}
                        <div className="space-y-1">
                            <label className="text-xs text-muted-foreground">Valor em USD</label>
                            <Input 
                                type="text" 
                                placeholder="Calculado automaticamente"
                                readOnly
                                disabled
                                className="bg-muted cursor-not-allowed opacity-60 text-sm"
                                value={
                                    watchCurrency && watchCurrencyValue > 0 
                                        ? `US$ ${getUSDValue(watchCurrency, watchCurrencyValue).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                        : ''
                                }
                            />
                        </div>

                        {/* Conversão BRL */}
                        <div className="space-y-1">
                            <label className="text-xs text-muted-foreground">Valor em BRL</label>
                            <Input 
                                type="text" 
                                placeholder="Calculado automaticamente"
                                readOnly
                                disabled
                                className="bg-muted cursor-not-allowed opacity-60 text-sm"
                                value={
                                    watchCurrency && watchCurrencyValue > 0 
                                        ? `R$ ${getBRLValue(watchCurrency, watchCurrencyValue).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                        : ''
                                }
                            />
                        </div>
                        
                        <div className="flex justify-between items-center text-xs">
                            <div className="space-y-1">
                                {watchCurrency !== 'USD' && (
                                    <p className="text-muted-foreground">
                                        1 {watchCurrency} = US$ {(exchangeRates.get(watchCurrency || 'USD')?.rateToUSD || 1).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                                        <span className="ml-2 text-xs opacity-70">
                                            ({exchangeRates.get(watchCurrency || 'USD')?.source === 'binance' 
                                                ? 'Binance' 
                                                : exchangeRates.get(watchCurrency || 'USD')?.source === 'coingecko'
                                                ? 'CoinGecko'
                                                : exchangeRates.get(watchCurrency || 'USD')?.source === 'bacen'
                                                ? 'BACEN'
                                                : 'Fallback'})
                                        </span>
                                    </p>
                                )}
                                <p className="text-muted-foreground">
                                    1 {watchCurrency || 'USD'} = R$ {(exchangeRates.get(watchCurrency || 'USD')?.rateToBRL || 5.20).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    <span className="ml-2 text-xs opacity-70">
                                        ({exchangeRates.get(watchCurrency || 'USD')?.source === 'binance' 
                                            ? 'Binance' 
                                            : exchangeRates.get(watchCurrency || 'USD')?.source === 'coingecko'
                                            ? 'CoinGecko'
                                            : exchangeRates.get(watchCurrency || 'USD')?.source === 'bacen'
                                            ? 'BACEN'
                                            : 'Fallback'})
                                    </span>
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                {lastRateUpdate && (
                                    <p className="text-muted-foreground">
                                        {format(lastRateUpdate, 'HH:mm', { locale: ptBR })}
                                    </p>
                                )}
                                <Button 
                                    type="button" 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={() => {
                                        if (!isLoadingRates) {
                                            fetchExchangeRates();
                                        }
                                    }}
                                    disabled={isLoadingRates}
                                    className="h-6 px-2"
                                    title="Atualizar cotações"
                                >
                                    <RefreshCw className={`h-3 w-3 ${isLoadingRates ? 'animate-spin' : ''}`} />
                                </Button>
                            </div>
                        </div>

                        <FormField control={form.control} name="brlValue" render={({ field }) => {
                            // Atualiza valor hidden do formulário
                            const currentCurrency = watchCurrency || 'USD';
                            const currentValue = watchCurrencyValue || 0;
                            const calculatedBrlValue = getBRLValue(currentCurrency, currentValue);
                            
                            if (calculatedBrlValue !== field.value && calculatedBrlValue >= 0) {
                                field.onChange(calculatedBrlValue);
                            }
                            
                            return <input type="hidden" {...field} />;
                        }}/>
                    </div>
                    <FormField control={form.control} name="bank" render={({ field }) => (
                       <FormItem><FormLabel>Banco/Corretora</FormLabel><FormControl><Input placeholder="Ex: Banco Top" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                     <FormField control={form.control} name="levelingRate" render={({ field }) => (
                        <FormItem><FormLabel>Taxa Nivela</FormLabel><FormControl><Input type="number" step="0.0001" placeholder="5.12" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="clientRate" render={({ field }) => (
                        <FormItem><FormLabel>Taxa Cliente</FormLabel><FormControl><Input type="number" step="0.0001" placeholder="5.15" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="fee" render={({ field }) => (
                        <FormItem><FormLabel>Tarifa</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <div className="p-4 bg-muted/50 rounded-lg"><p className="text-sm font-medium">Spread %</p><p className="text-lg font-bold">{spreadPercent.toFixed(4)}%</p></div>
                    <div className="p-4 bg-muted/50 rounded-lg"><p className="text-sm font-medium">Spread BRL</p><p className="text-lg font-bold">R$ {spreadBRL.toFixed(2)}</p></div>
                </div>
                <div className="flex justify-end pt-4"><Button type="submit">Próximo</Button></div>
            </form>
        </Form>
      )}

      {step === 2 && (
         <Card className="text-center"><CardHeader>
            <CardTitle>Escolha a Modalidade</CardTitle>
            <CardDescription>Selecione o tipo de operação a ser registrada.</CardDescription>
         </CardHeader><CardContent className="flex justify-center gap-4">
            <Button size="lg" onClick={() => selectModality('OTC')}>OTC</Button>
            <Button size="lg" onClick={() => selectModality('Câmbio')}>Câmbio</Button>
         </CardContent></Card>
      )}

      {step === 3 && modality === 'OTC' && !otcType && (
          <Card className="text-center"><CardHeader>
            <CardTitle>Escolha o Tipo de OTC</CardTitle>
          </CardHeader><CardContent className="flex justify-center gap-4">
            <Button size="lg" onClick={() => selectOtcType('Nativa Higher')}>Operação OTC Nativa Higher</Button>
            <Button size="lg" onClick={() => selectOtcType('Indicador')}>Operação OTC Indicador</Button>
          </CardContent></Card>
      )}

      {step === 3 && otcType === 'Indicador' && (
          <Card><CardHeader>
            <CardTitle>Operação OTC Indicador</CardTitle>
            <CardDescription>Escolha um indicador e insira a porcentagem de repasse.</CardDescription>
          </CardHeader><CardContent className="space-y-6">
            <div>
                <Label className="mb-2 block">Indicadores</Label>
                <RadioGroup onValueChange={setOtcIndicator} value={otcIndicator} className="flex flex-col space-y-2">
                    {otcIndicators.map((indicator) => (
                        <div className="flex items-center space-x-2" key={indicator}>
                            <RadioGroupItem value={indicator} id={indicator} />
                            <Label htmlFor={indicator} className="font-normal">{indicator}</Label>
                        </div>
                    ))}
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="custom" id="custom" />
                        <Label htmlFor="custom" className="font-normal">Outro</Label>
                    </div>
                </RadioGroup>
                {otcIndicator === 'custom' && (
                    <Input 
                        className="mt-2"
                        placeholder="Especifique o indicador"
                        value={otcCustomIndicator}
                        onChange={(e) => setOtcCustomIndicator(e.target.value)}
                    />
                )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="otcRate">Porcentagem de Repasse (%)</Label>
              <Input id="otcRate" type="number" step="0.01" placeholder="Ex: 0.5" value={otcRate} onChange={e => setOtcRate(e.target.value)} />
            </div>

            <div className="flex justify-end">
              <Button onClick={handleOtcIndicadorSubmit}>Finalizar Operação</Button>
            </div>
          </CardContent></Card>
      )}

      {step === 3 && modality === 'Câmbio' && (
          <Card><CardHeader>
            <CardTitle>Taxas de Câmbio</CardTitle>
            <CardDescription>Selecione uma das taxas abaixo para finalizar a operação.</CardDescription>
          </CardHeader><CardContent>
            <RadioGroup onValueChange={handleCambioSubmit} className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {cambioProviders.map(provider => (
                <div key={provider}>
                    <RadioGroupItem value={provider} id={provider} className="peer sr-only"/>
                    <Label htmlFor={provider} className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary font-normal cursor-pointer">
                        {provider}
                    </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent></Card>
      )}

    </div>
  );
}
