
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { Operation } from '@/lib/types';
import { getOperations, updateOperation } from '@/services/operationService';
import type { ExchangeRate } from '@/types/common.types';
import { exchangeRateService } from '@/services/exchangeRateService';
import { PaymentSelectionForm } from './payment-selection-form';
import { TwoFactorAuthForm } from '@/components/two-factor-auth-form';
import { requires2FA } from '@/lib/twoFactorAuth';

function formatCPF(rawValue: string): string {
  const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 11);
  const len = digitsOnly.length;
  if (len === 0) return '';
  if (len <= 3) return digitsOnly;
  if (len <= 6) return `${digitsOnly.slice(0, 3)}.${digitsOnly.slice(3)}`;
  if (len <= 9) return `${digitsOnly.slice(0, 3)}.${digitsOnly.slice(3, 6)}.${digitsOnly.slice(6)}`;
  return `${digitsOnly.slice(0, 3)}.${digitsOnly.slice(3, 6)}.${digitsOnly.slice(6, 9)}-${digitsOnly.slice(9)}`;
}

function formatCNPJ(rawValue: string): string {
  const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 14);
  const len = digitsOnly.length;
  if (len === 0) return '';
  if (len <= 2) return digitsOnly;
  if (len <= 5) return `${digitsOnly.slice(0, 2)}.${digitsOnly.slice(2)}`;
  if (len <= 8) return `${digitsOnly.slice(0, 2)}.${digitsOnly.slice(2, 5)}.${digitsOnly.slice(5)}`;
  if (len <= 12) return `${digitsOnly.slice(0, 2)}.${digitsOnly.slice(2, 5)}.${digitsOnly.slice(5, 8)}/${digitsOnly.slice(8)}`;
  return `${digitsOnly.slice(0, 2)}.${digitsOnly.slice(2, 5)}.${digitsOnly.slice(5, 8)}/${digitsOnly.slice(8, 12)}-${digitsOnly.slice(12)}`;
}

function formatDocument(rawValue: string): string {
  const digitsOnly = rawValue.replace(/\D/g, '');
  if (digitsOnly.length <= 11) {
    return formatCPF(rawValue);
  }
  return formatCNPJ(rawValue);
}

const detailsSchema = z.object({
  date: z.date({ required_error: "A data é obrigatória." }),
  flow: z.enum(["D0", "D1", "D2"], { required_error: "O fluxo é obrigatório." }),
  time: z.string().min(1, "O horário é obrigatório."),
  companyName: z.string().min(1, "O nome da empresa é obrigatório."),
  cnpj: z.string().min(1, "O CNPJ é obrigatório."),
  compliceConfirmed: z.boolean().optional(),
  operationType: z.enum(["entrada", "saida"], { required_error: "O tipo de operação é obrigatório." }),
  currency: z.string().min(1, "A moeda é obrigatória."),
  currencyValue: z.coerce.number().min(0, "O valor deve ser positivo."),
  brlValue: z.coerce.number().min(0, "O valor deve ser positivo."),
  levelingRate: z.coerce.number().positive("A taxa deve ser positiva."),
  clientRate: z.coerce.number().positive("A taxa deve ser positiva."),
  fee: z.coerce.number().min(0, "A tarifa não pode ser negativa.").default(0),
  bank: z.string().min(1, "O banco/corretora é obrigatório."),
  salesperson: z.string().min(1, "O nome do comercial é obrigatório."),
  customerWalletAddress: z.string().optional(),
  customerWalletNetwork: z.string().optional(),
  withdrawalFee: z.coerce.number().min(0, "A taxa de saque não pode ser negativa.").optional().default(0),
  paymentReceipts: z
    .any()
    .transform(val =>
      Array.isArray(val)
        ? val.filter(v => typeof v === 'object')
        : []
    )
});

type DetailsFormData = z.infer<typeof detailsSchema>;

interface AddOperationFormProps {
  onSaveOperation: (operation: Omit<Operation, 'id'>, id?: string) => void;
  operationToEdit?: Operation | null;
}

const otcIndicators = ["IZI PAY", "PERSONAL", "NTX"];
const NETWORKS = ["TRX", "BSC", "ETH", "BTC", "MATIC", "SOL"];

// Valor mínimo base em USD
const USD_MINIMUM = 1;

const defaultFormValues = {
  date: new Date(),
  flow: undefined as 'D0' | 'D1' | 'D2' | undefined,
  time: format(new Date(), 'HH:mm'),
  companyName: '',
  cnpj: '',
  compliceConfirmed: true,
  salesperson: '',
  operationType: undefined as 'entrada' | 'saida' | undefined,
  currency: '',
  currencyValue: 0,
  brlValue: 0,
  bank: '',
  levelingRate: 0,
  clientRate: 0,
  fee: 0,
  customerWalletAddress: '',
  customerWalletNetwork: '',
  withdrawalFee: 0,
  paymentReceipts: [],
};


export function AddOperationForm({ onSaveOperation, operationToEdit }: AddOperationFormProps) {
  const [step, setStep] = useState(0); // Iniciar com step 0 para novas operações
  const [detailsData, setDetailsData] = useState<DetailsFormData | null>(null);
  const [modality, setModality] = useState<'OTC' | 'Câmbio' | null>(null);
  const [otcType, setOtcType] = useState<'Nativa Higher' | 'Indicador' | null>(null);
  const [otcRate, setOtcRate] = useState<string>('');
  const [otcIndicator, setOtcIndicator] = useState<string>('');
  const [otcCustomIndicator, setOtcCustomIndicator] = useState<string>('');
  const [cambioProvider, setCambioProvider] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [knownCompanies, setKnownCompanies] = useState<{ companyName: string; cnpj: string }[]>([]);
  const [paymentData, setPaymentData] = useState<{ brlValue: number } | null>(null);
  const [isPaymentConfirmed, setIsPaymentConfirmed] = useState(false);

  const [twoFactorSessionId, setTwoFactorSessionId] = useState<string | null>(null);
  const [pendingOperation, setPendingOperation] = useState<Omit<Operation, 'id'> | null>(null);

  const [exchangeRates, setExchangeRates] = useState<Map<string, ExchangeRate>>(new Map());
  const [isLoadingRates, setIsLoadingRates] = useState(false);
  const [lastRateUpdate, setLastRateUpdate] = useState<Date | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [allClients, setAllClients] = useState<any[]>([]);
  const [clientWallets, setClientWallets] = useState<{ address: string; network: string }[]>([]);

  const { toast } = useToast();

  const fetchExchangeRates = useCallback(async () => {
    if (isLoadingRates) return;
    if (lastRateUpdate && Date.now() - lastRateUpdate.getTime() < 5000) return;

    setIsLoadingRates(true);
    try {
      const rates = await exchangeRateService.getAllRates();

      if (rates.size === 0) {
        const fallbackRates = await exchangeRateService.getFallbackRates();
        setExchangeRates(fallbackRates);
        toast({
          variant: "destructive",
          title: "Cotações Offline",
          description: "Usando valores aproximados. APIs indisponíveis."
        });
      } else {
        setExchangeRates(rates);
        setLastRateUpdate(new Date());
      }
    } catch (error) {
      console.error('Erro ao buscar cotações:', error);
      const fallbackRates = await exchangeRateService.getFallbackRates();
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

  useEffect(() => {
    const loadKnownCompanies = async () => {
      try {
        const seen = new Set<string>();
        const list: { companyName: string; cnpj: string }[] = [];

        const addEntry = (name: string, doc: string) => {
          const key = `${name.toLowerCase()}|${doc.replace(/\D/g, '')}`;
          if (seen.has(key)) return;
          seen.add(key);
          list.push({ companyName: name, cnpj: doc });
        };

        // 1. Carregar clientes cadastrados (prioridade)
        try {
          const clientsRes = await fetch('/api/operacional/clients');
          if (clientsRes.ok) {
            const clientsData = await clientsRes.json();
            if (Array.isArray(clientsData)) {
              clientsData.forEach((c: any) => {
                const name = (c.name || '').trim();
                const doc = (c.doc || '').trim();
                if (name) addEntry(name, doc);
              });
            }
          }
        } catch {
          // Silently fail – clients collection may not exist yet
        }

        // 2. Completar com dados de operações existentes
        const ops = await getOperations();
        ops.forEach(op => {
          const name = (op.companyName || op.customer || '').trim();
          const cnpjValue = (op.cnpj || '').trim();
          if (!name) return;
          addEntry(name, cnpjValue);
        });

        setKnownCompanies(list);
      } catch (e) {
        console.warn('Falha ao carregar empresas conhecidas');
      }
    };
    loadKnownCompanies();
  }, []);

  const getMinimumValue = useCallback((currency: string): number => {
    const rate = exchangeRates.get(currency);
    if (!rate) return USD_MINIMUM;

    if (currency === 'USD' || currency === 'USDT') {
      return USD_MINIMUM;
    }

    if (rate.rateToUSD > 0) {
      const minValue = USD_MINIMUM / rate.rateToUSD;

      if (currency === 'BTC') {
        return Math.round(minValue * 100000000) / 100000000; // 
      } else if (currency === 'TRX') {
        return Math.round(minValue);
      } else {
        return Math.round(minValue * 100) / 100;
      }
    }

    return USD_MINIMUM;
  }, [exchangeRates]);

  const getUSDValue = useCallback((currency: string, amount: number): number => {
    if (currency === 'USD') return amount;

    const rate = exchangeRates.get(currency);
    if (!rate || amount <= 0) return 0;

    return Math.round((amount * rate.rateToUSD) * 1000000) / 1000000;
  }, [exchangeRates]);

  const getBRLValue = useCallback((currency: string, amount: number): number => {
    const rate = exchangeRates.get(currency);
    if (!rate || amount <= 0) return 0;

    return Math.round((amount * rate.rateToBRL) * 100) / 100;
  }, [exchangeRates]);

  // Converte valor de USD para a moeda da operação
  const getCurrencyValueFromUSD = useCallback((currency: string, usdAmount: number): number => {
    if (currency === 'USD' || currency === 'USDT') return usdAmount;

    const rate = exchangeRates.get(currency);
    if (!rate || usdAmount <= 0 || rate.rateToUSD <= 0) return 0;

    const converted = usdAmount / rate.rateToUSD;

    // Arredonda conforme a moeda
    if (currency === 'BTC') {
      return Math.round(converted * 100000000) / 100000000;
    } else if (currency === 'TRX') {
      return Math.round(converted);
    } else {
      return Math.round(converted * 100) / 100;
    }
  }, [exchangeRates]);

  const form = useForm<DetailsFormData>({
    resolver: zodResolver(detailsSchema),
    defaultValues: defaultFormValues,
  });

  const watchClientRate = form.watch("clientRate");
  const watchLevelingRate = form.watch("levelingRate");
  const watchCurrencyValue = form.watch("currencyValue");
  const watchCurrency = form.watch("currency");
  const watchCustomerWalletAddress = form.watch("customerWalletAddress");
  const watchCustomerWalletNetwork = form.watch("customerWalletNetwork");
  const watchCompliceConfirmed = form.watch("compliceConfirmed");
  const watchOperationType = form.watch("operationType");

  const watchCompanyName = form.watch("companyName");
  const watchCnpj = form.watch("cnpj");

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const ops = await getOperations();
        const clientMap = new Map<string, any>();
        
        // 1. Adicionar clientes das operações existentes
        ops.forEach(op => {
          const name = (op.companyName || op.customer || '').trim();
          const doc = (op.cnpj || '').trim();
          const clientId = op.clientId || (doc ? `CLI-${doc.replace(/\D/g, '')}` : '');

          if (!name) return;

          const key = clientId || name;

          if (!clientMap.has(key)) {
            clientMap.set(key, {
              userId: key,
              name: name,
              doc: doc,
              tradingName: name,
              businessName: name
            });
          }
        });

        // 2. Adicionar clientes cadastrados na base (prioridade)
        try {
          const res = await fetch('/api/operacional/clients');
          if (res.ok) {
            const registeredClients = await res.json();
            if (Array.isArray(registeredClients)) {
              registeredClients.forEach((c: any) => {
                 const name = (c.name || '').trim();
                 const doc = (c.doc || '').trim();
                 const clientId = c.clientId || (doc ? `CLI-${doc.replace(/\D/g, '')}` : '');
                 
                 if (!name) return;

                 const key = clientId || name;
                 
                 // Sobrescreve ou adiciona, garantindo que use o clientId correto
                 clientMap.set(key, {
                    userId: clientId || key,
                    name: name,
                    doc: doc,
                    tradingName: name,
                    businessName: name
                 });
              });
            }
          }
        } catch (e) {
          console.warn('Failed to fetch registered clients', e);
        }

        setAllClients(Array.from(clientMap.values()));
      } catch (e) {
        console.error("Error loading clients", e);
      }
    };
    fetchClients();
  }, []);

  useEffect(() => {
    const match = allClients.find(c => {
      const nameMatch = c.name?.toLowerCase() === (watchCompanyName || '').toLowerCase() ||
        c.businessName?.toLowerCase() === (watchCompanyName || '').toLowerCase() ||
        c.tradingName?.toLowerCase() === (watchCompanyName || '').toLowerCase();
      const docMatch = watchCnpj && c.doc ? c.doc.replace(/\D/g, '') === watchCnpj.replace(/\D/g, '') : false;
      return nameMatch || docMatch;
    });

    if (match && match.userId) {
      fetch(`/api/operacional/wallets?clientId=${match.userId}`)
        .then(res => res.json())
        .then(data => {
          setClientWallets(data.wallets || []);
        })
        .catch(() => setClientWallets([]));
    } else {
      setClientWallets([]);
    }
  }, [watchCompanyName, watchCnpj, allClients]);

  useEffect(() => {
    if (clientWallets.length === 1) {
      const w = clientWallets[0];
      form.setValue("customerWalletAddress", w.address);
      form.setValue("customerWalletNetwork", w.network);
    }
  }, [clientWallets, form]);

  useEffect(() => {
    if (!isInitialized) {
      const initializeRates = async () => {
        try {
          const fallbackRates = await exchangeRateService.getFallbackRates();
          setExchangeRates(fallbackRates);
          setIsInitialized(true);

          const timer = setTimeout(() => {
            fetchExchangeRates();
          }, 500);

          return () => clearTimeout(timer);
        } catch (error) {
          console.error('Erro ao inicializar cotações:', error);
          setIsInitialized(true);
        }
      };

      initializeRates();
    }
  }, [isInitialized, fetchExchangeRates]);

  useEffect(() => {
    if (!isInitialized) return;

    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchExchangeRates();
    }, 15000);

    return () => clearInterval(interval);
  }, [isInitialized, fetchExchangeRates]);

  useEffect(() => {
    if (operationToEdit) {
      const normalizedFlow = ((operationToEdit.flow || 'D0').toString().toUpperCase()) as 'D0' | 'D1' | 'D2';
      const normalizedCurrency = (operationToEdit.currency || '').toString().toUpperCase();
      const normalizedOperationType = (operationToEdit.operationType || '').toString() as 'entrada' | 'saida' | '';
      form.reset({
        ...operationToEdit,
        date: new Date(operationToEdit.date),
        time: operationToEdit.time || '',
        flow: normalizedFlow,
        currency: normalizedCurrency,
        operationType: (normalizedOperationType === 'entrada' || normalizedOperationType === 'saida') ? (normalizedOperationType as 'entrada' | 'saida') : 'entrada',
        compliceConfirmed: operationToEdit.compliceConfirmed ?? true,
        brlValue: operationToEdit.brlValue,
        withdrawalFee: operationToEdit.withdrawalFee ?? 0,
      });
      setModality(operationToEdit.modality);
      setOtcType(operationToEdit.otcType || null);
      setOtcRate(operationToEdit.otcRate?.toString() || '');
      setOtcIndicator(operationToEdit.otcIndicator || '');
      setCambioProvider(operationToEdit.cambioProvider || '');
      setDetailsData({
        ...operationToEdit,
        date: new Date(operationToEdit.date),
        time: operationToEdit.time || '',
        flow: normalizedFlow,
        currency: normalizedCurrency,
        operationType: (normalizedOperationType === 'entrada' || normalizedOperationType === 'saida') ? (normalizedOperationType as 'entrada' | 'saida') : 'entrada',
        compliceConfirmed: operationToEdit.compliceConfirmed ?? true,
        brlValue: operationToEdit.brlValue,
        withdrawalFee: operationToEdit.withdrawalFee ?? 0,
        paymentReceipts: operationToEdit.paymentReceipts || [],
      });
      setStep(1);
    } else {
      form.reset(defaultFormValues);
      setDetailsData(null);
      setModality(null);
      setOtcType(null);
      setOtcRate('');
      setOtcIndicator('');
      setOtcCustomIndicator('');
      setCambioProvider('');
      setPaymentData(null);
      setIsPaymentConfirmed(false);
    }
  }, [operationToEdit, form]);

  useEffect(() => {
    if (isPaymentConfirmed && paymentData) {
      form.setValue('brlValue', paymentData.brlValue);
    }
  }, [isPaymentConfirmed, paymentData, form]);

  const [spreadAbsolute, setSpreadAbsolute] = useState(0);
  const [spreadBRL, setSpreadBRL] = useState(0);
  const [feesList, setFeesList] = useState<Array<{ name: string; feePercent: number }>>([]);
  const [useCustomBank, setUseCustomBank] = useState(false);

  useEffect(() => {
    if (!isInitialized || !watchCurrency) return;
    const fiat = ['USD', 'EUR', 'AED', 'GBP', 'CHF', 'CAD', 'CNY', 'MXN', 'CLP'];
    if (!fiat.includes(watchCurrency)) return;
    const t = setTimeout(() => fetchExchangeRates(), 600);
    return () => clearTimeout(t);
  }, [watchCurrency, isInitialized, fetchExchangeRates]);

  const [spreadPercentage, setSpreadPercentage] = useState(0);
  const [currencyValueDisplay, setCurrencyValueDisplay] = useState<string>("");
  const [isCurrencyValueFocused, setIsCurrencyValueFocused] = useState<boolean>(false);
  const [lastOperationTime, setLastOperationTime] = useState<number | null>(null);

  useEffect(() => {
    const loadFees = async () => {
      try {
        const res = await fetch('/api/admin/spreads', { cache: 'no-store' });
        const data = await res.json();
        const list = (data.fees || []) as Array<{ name: string; feePercent: number }>;
        setFeesList(list);
      } catch (e) {
        console.error('Erro ao carregar taxas de bancos/corretoras', e);
      }
    };
    loadFees();
  }, []);

  useEffect(() => {
    if (watchClientRate > 0 && watchLevelingRate > 0 && watchCurrencyValue > 0) {
      const isEntrada = watchOperationType === 'entrada';

      const diferencaTaxas = isEntrada
        ? (watchLevelingRate - watchClientRate)
        : (watchClientRate - watchLevelingRate);

      const newSpreadAbsolute = diferencaTaxas;
      setSpreadAbsolute(newSpreadAbsolute);

      const newSpreadBRL = watchCurrencyValue * newSpreadAbsolute;
      setSpreadBRL(newSpreadBRL);

      const spreadPct = watchLevelingRate > 0 ? (newSpreadAbsolute / watchLevelingRate) * 100 : 0;
      setSpreadPercentage(spreadPct);
    } else {
      setSpreadAbsolute(0);
      setSpreadBRL(0);
      setSpreadPercentage(0);
    }
  }, [watchClientRate, watchLevelingRate, watchCurrencyValue, watchOperationType]);

  useEffect(() => {
    if (isCurrencyValueFocused) return;
    const decimals = (() => {
      if (watchCurrency === 'TRX') return 0;
      return 8;
    })();
    if (typeof watchCurrencyValue === 'number' && isFinite(watchCurrencyValue)) {
      setCurrencyValueDisplay(
        watchCurrencyValue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: decimals })
      );
    } else {
      setCurrencyValueDisplay("");
    }
  }, [watchCurrencyValue, watchCurrency, isCurrencyValueFocused]);

  const parsePtBrNumber = (value: string): number => {
    if (!value) return 0;
    // Permite que o usuário digite com ponto/virgula
    const normalized = value
      .replace(/\s/g, '')
      .replace(/\./g, '')
      .replace(/,/g, '.');
    const n = Number(normalized);
    return isFinite(n) ? n : 0;
  };


  const handlePaymentConfirmed = (data: { totalBrlValue: number }) => {
    setPaymentData({
      brlValue: data.totalBrlValue
    });
    setIsPaymentConfirmed(true);
    setStep(1); // Volta para o formulário principal com dados pré-preenchidos
  };

  const handleDetailsSubmit = async (data: DetailsFormData) => {
    console.log("ERROS:", form.formState.errors);
    console.log("VALORES:", form.getValues());
    // Se o pagamento foi confirmado, usa apenas o total em BRL como referência
    if (isPaymentConfirmed && paymentData) {
      const finalData = {
        ...data,
        brlValue: paymentData.brlValue
      };
      setDetailsData(finalData);
      setStep(2);
      return;
    }

    // Se não há pagamento confirmado, salva os dados e continua para seleção de modalidade
    // (usuário pulou a geração de PIX)
    setDetailsData(data);
    setStep(2); // Vai para seleção de modalidade
  };

  const proceedWithoutPix = () => {
    setIsPaymentConfirmed(false);
    setPaymentData(null);
    setStep(1);
  };

  const selectModality = (selectedModality: 'OTC' | 'Câmbio') => {
    setModality(selectedModality);
    setOtcType(null);
    setCambioProvider('');

    // Para Câmbio, verificar se já tem banco/corretora selecionado
    if (selectedModality === 'Câmbio') {
      if (!detailsData?.bank || detailsData.bank.trim() === '') {
        toast({
          variant: "destructive",
          title: "Banco/Corretora não selecionado",
          description: "Por favor, selecione um banco/corretora no formulário anterior antes de escolher Câmbio."
        });
        setStep(1); // Volta para o formulário
        return;
      }

      // Buscar a taxa (feePercent) da corretora selecionada
      const selectedFee = feesList.find(f => f.name === detailsData.bank);
      if (selectedFee && selectedFee.feePercent > 0) {
        // Usa o feePercent como repasse e finaliza diretamente
        handleSubmitOperation();
      } else {
        toast({
          variant: "destructive",
          title: "Taxa não encontrada",
          description: `Não foi possível encontrar a taxa para ${detailsData.bank}. Verifique se a corretora está cadastrada na aba de Taxas por Banco/Corretora.`
        });
        setStep(1); // Volta para o formulário
        return;
      }
    } else {
      // Para OTC, mantém o comportamento original
      setStep(3);
    }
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

  const handleSubmitOperation = async (provider?: string) => {
    if (!detailsData || !modality) return;

    // Proteção contra duplicação: verificar se passou 1 minuto desde a última operação
    const now = Date.now();
    if (lastOperationTime && (now - lastOperationTime) < 60000) {
      const remainingSeconds = Math.ceil((60000 - (now - lastOperationTime)) / 1000);
      toast({
        variant: 'destructive',
        title: 'Aguarde antes de criar nova operação',
        description: `Por segurança, aguarde ${remainingSeconds} segundo(s) antes de criar uma nova operação.`
      });
      return;
    }

    setIsLoading(true);

    const finalProvider = provider || cambioProvider;
    let operationRepasse: number | undefined = 0;
    let finalOtcIndicator = '';
    let feePercentForCambio: number | undefined = undefined; // Para salvar o feePercent original

    if (modality === 'Câmbio') {
      // Para Câmbio, usa a taxa (feePercent) da corretora selecionada no step 1
      if (detailsData.bank) {
        const selectedFee = feesList.find(f => f.name === detailsData.bank);
        if (selectedFee && selectedFee.feePercent > 0) {
          // feePercent é a taxa da corretora. Para calcular o repasse Higher:
          // Se <= 40%, então repasse Higher = 100 - feePercent (porque o valor salvo é taxa da corretora)
          // Se > 40%, então repasse Higher = feePercent (porque o valor salvo já é o repasse Higher)
          feePercentForCambio = selectedFee.feePercent;
          operationRepasse = feePercentForCambio <= 40 ? (100 - feePercentForCambio) : feePercentForCambio;
        } else {
          // Se não encontrar a taxa, mostra erro e não salva
          setIsLoading(false);
          toast({
            variant: "destructive",
            title: "Taxa não encontrada",
            description: `Não foi possível encontrar a taxa para ${detailsData.bank}. Verifique se a corretora está cadastrada na aba de Taxas por Banco/Corretora.`
          });
          return;
        }
      } else {
        // Se não tiver banco selecionado, mostra erro e não salva
        setIsLoading(false);
        toast({
          variant: "destructive",
          title: "Banco/Corretora não selecionado",
          description: "Por favor, selecione um banco/corretora no formulário antes de finalizar a operação."
        });
        return;
      }
    } else if (modality === 'OTC' && otcType === 'Indicador') {
      operationRepasse = otcRate ? parseFloat(otcRate) : 0;
      finalOtcIndicator = otcIndicator === 'custom' ? otcCustomIndicator : otcIndicator;
    } else if (modality === 'OTC') {
      // OTC Nativa Higher: repasse é 100% para a Higher
      operationRepasse = 100;
    }

    // Calcular valores para a operação
    const usdValue = getUSDValue(detailsData.currency, detailsData.currencyValue);
    const brlValue = getBRLValue(detailsData.currency, detailsData.currencyValue);

    const operationStatus = 'Concluída';

    // Cálculo do modal apenas para operações concluídas
    // Para Câmbio, usa o repasse calculado (Higher) para os cálculos
    const repassePercent = operationRepasse || 0; // porcentagem
    // Receita Bruta = Spread BRL (já calculado corretamente)
    const lucroBruto = operationStatus === 'Concluída' ? spreadBRL : undefined;
    // Repasse Higher = Receita Bruta * percentual de repasse
    const repasseValor = lucroBruto !== undefined ? (lucroBruto * (repassePercent / 100)) : undefined;
    const impostosIOF = repasseValor !== undefined ? (repasseValor * 0.0038) : undefined; // 0,38% do Repasse
    const pisCofins = repasseValor !== undefined ? (repasseValor * 0.0465) : undefined; // 4,65% do Repasse
    const reportBc = repasseValor !== undefined ? (repasseValor * 0.18) : undefined; // 18% do Repasse
    // Receita Líquida: Repasse Higher - IOF - PIS/COFINS - Report BC
    const receitaLiquida = repasseValor !== undefined && impostosIOF !== undefined && pisCofins !== undefined && reportBc !== undefined
      ? (repasseValor - (impostosIOF + pisCofins + reportBc))
      : undefined;

    // Gerar IDs para tracking
    // clientId: baseado no CNPJ/CPF normalizado (remove caracteres especiais)
    const normalizedCnpj = detailsData.cnpj.replace(/\D/g, '');
    const clientId = `CLI-${normalizedCnpj}`;

    // transactionId: ID único da transação (timestamp + random)
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const finalOperation: Omit<Operation, 'id'> = {
      ...detailsData,
      clientId,
      transactionId,
      brlValue, // Valor em BRL para referência
      spreadPercent: spreadAbsolute, // Agora é spread absoluto
      spreadBRL, // Spread em BRL
      compliceConfirmed: detailsData.compliceConfirmed ?? true,
      modality,
      otcType,
      otcRate: otcRate ? parseFloat(otcRate) : undefined,
      otcIndicator: finalOtcIndicator,
      cambioProvider: modality === 'Câmbio' ? detailsData.bank : finalProvider,
      status: operationStatus,
      customer: detailsData.companyName,
      amount: `US$ ${usdValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / R$ ${brlValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      // Para Câmbio, salva o feePercent original (taxa da corretora) para manter consistência com a lógica de exibição
      // A lógica de exibição espera feePercent <= 40 para calcular repasse Higher = 100 - feePercent
      repasse: modality === 'Câmbio' && feePercentForCambio !== undefined ? feePercentForCambio : operationRepasse,
      operationValue: operationStatus === 'Concluída' ? Math.round((detailsData.currencyValue * detailsData.clientRate) * 100) / 100 : undefined,
      receitaBruta: lucroBruto,
      receitaLiquida: receitaLiquida,
      customerWalletAddress: detailsData.customerWalletAddress,
      customerWalletNetwork: detailsData.customerWalletNetwork,
    };

    // Verifica se requer 2FA (operação cripto com endereço de carteira)
    const needs2FA = requires2FA(detailsData.currency) &&
      detailsData.customerWalletAddress &&
      detailsData.customerWalletAddress.trim() !== '';

    if (needs2FA) {
      try {
        // Cria sessão 2FA ANTES de salvar a operação (telefones vêm de env vars)
        // Usa um ID temporário que será atualizado após salvar
        const tempOperationId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        const sessionResponse = await fetch('/api/two-factor/create-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            operationId: tempOperationId,
          }),
        });

        if (!sessionResponse.ok) {
          const error = await sessionResponse.json();
          throw new Error(error.message || 'Erro ao criar sessão 2FA');
        }

        const sessionData = await sessionResponse.json();

        // Armazena dados para 2FA (sem salvar operação ainda)
        // Códigos já foram enviados automaticamente aos dois emails
        setPendingOperation(finalOperation);
        setTwoFactorSessionId(sessionData.sessionId);

        toast({
          title: 'Códigos enviados',
          description: 'Códigos foram enviados por email para os endereços cadastrados.',
        });

        setStep(4); // Vai para step de 2FA
        setIsLoading(false);
      } catch (error) {
        console.error('Erro ao criar sessão 2FA:', error);
        setIsLoading(false);
        toast({
          variant: 'destructive',
          title: 'Erro ao iniciar 2FA',
          description: error instanceof Error ? error.message : 'Não foi possível iniciar a verificação 2FA',
        });
      }
    } else {
      // Não requer 2FA - salva diretamente
      try {
        await onSaveOperation(finalOperation, operationToEdit?.id);
        setLastOperationTime(Date.now()); // Atualiza timestamp da última operação
      } catch (error) {
        console.error('Erro ao salvar operação:', error);
        toast({
          variant: 'destructive',
          title: 'Erro ao salvar operação',
          description: error instanceof Error ? error.message : 'Não foi possível salvar a operação.'
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handle2FAVerified = async () => {
    if (!pendingOperation || !twoFactorSessionId) return;

    setIsLoading(true);
    try {
      // Salva operação APENAS após 2FA confirmado, já como "Concluída"
      // Isso vai disparar o saque automaticamente na API
      await onSaveOperation(pendingOperation, operationToEdit?.id);
      setLastOperationTime(Date.now()); // Atualiza timestamp da última operação

      // Atualiza sessão 2FA com ID real da operação (se necessário para histórico)
      // Por enquanto, a sessão já foi verificada, então não precisa atualizar

      toast({
        title: 'Operação concluída',
        description: '2FA verificado e operação salva com sucesso. Saque será executado automaticamente.',
      });

      // Limpa estados
      setPendingOperation(null);
      setTwoFactorSessionId(null);
      setIsLoading(false);
    } catch (error) {
      console.error('Erro ao salvar operação após 2FA:', error);
      setIsLoading(false);
      toast({
        variant: 'destructive',
        title: 'Erro ao salvar operação',
        description: error instanceof Error ? error.message : 'Não foi possível salvar a operação após verificação 2FA',
      });
    }
  };

  const handle2FACancel = () => {
    setPendingOperation(null);
    setTwoFactorSessionId(null);
    setStep(3); // Volta para step anterior
  };

  const goBack = () => {
    if (step > 1) {
      if (step === 3 && modality === 'OTC' && otcType === 'Indicador') {
        setOtcType(null);
        return;
      }
      setStep(step - 1);
    } else if (step === 1) {
      // Volta para a tela de pagamento
      setStep(0);
    }
  }

  return (
    <div className="p-1">
      {isLoading && <div className="absolute inset-0 bg-white/80 z-50 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>}

      {step > 0 && (
        <Button variant="ghost" onClick={goBack} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
        </Button>
      )}

      {step === 0 && (
        <PaymentSelectionForm
          onPaymentConfirmed={handlePaymentConfirmed}
          onBack={goBack}
          onSkipToForm={proceedWithoutPix}
        />
      )}

      {step === 1 && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(
            handleDetailsSubmit,
            (errors) => {
              console.log("SUBMIT BLOQUEADO POR ERROS:", errors);
            }
          )} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => {
                  // Converter Date para string no formato dd/mm/yyyy para o input
                  const formatDateForInput = (date: Date | undefined): string => {
                    if (!date) return '';
                    const day = String(date.getDate()).padStart(2, '0');
                    const month = String(date.getMonth() + 1).padStart(2, '0');
                    const year = date.getFullYear();
                    return `${day}/${month}/${year}`;
                  };

                  // Converter string dd/mm/yyyy para Date
                  const parseDateFromInput = (value: string): Date | null => {
                    const parts = value.split('/');
                    if (parts.length === 3) {
                      const day = parseInt(parts[0], 10);
                      const month = parseInt(parts[1], 10) - 1;
                      const year = parseInt(parts[2], 10);
                      if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
                        const date = new Date(year, month, day);
                        if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) {
                          return date;
                        }
                      }
                    }
                    return null;
                  };

                  const [inputValue, setInputValue] = useState(formatDateForInput(field.value));
                  const [showNativePicker, setShowNativePicker] = useState(false);

                  // Sincronizar input quando field.value mudar externamente
                  useEffect(() => {
                    setInputValue(formatDateForInput(field.value));
                  }, [field.value]);

                  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                    let value = e.target.value.replace(/\D/g, ''); // Remove tudo que não é dígito

                    // Aplica máscara dd/mm/yyyy
                    if (value.length > 0) {
                      if (value.length <= 2) {
                        value = value;
                      } else if (value.length <= 4) {
                        value = value.slice(0, 2) + '/' + value.slice(2);
                      } else {
                        value = value.slice(0, 2) + '/' + value.slice(2, 4) + '/' + value.slice(4, 8);
                      }
                    }

                    setInputValue(value);

                    // Se a data estiver completa (dd/mm/yyyy), converte e atualiza o campo
                    if (value.length === 10) {
                      const parsedDate = parseDateFromInput(value);
                      if (parsedDate) {
                        field.onChange(parsedDate);
                      }
                    }
                  };

                  const handleNativeDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                    if (e.target.value) {
                      const date = new Date(e.target.value + 'T00:00:00');
                      field.onChange(date);
                      setInputValue(formatDateForInput(date));
                    }
                  };

                  // Converter Date para formato YYYY-MM-DD para input type="date"
                  const getNativeDateValue = (date: Date | undefined): string => {
                    if (!date) return '';
                    const year = date.getFullYear();
                    const month = String(date.getMonth() + 1).padStart(2, '0');
                    const day = String(date.getDate()).padStart(2, '0');
                    return `${year}-${month}-${day}`;
                  };

                  return (
                    <FormItem className="flex flex-col">
                      <FormLabel>Data</FormLabel>
                      <div className="relative">
                        <FormControl>
                          <div className="relative">
                            <Input
                              type="text"
                              placeholder="dd/mm/aaaa"
                              value={inputValue}
                              onChange={handleInputChange}
                              maxLength={10}
                              className="pr-10"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                              onClick={() => {
                                const nativeInput = document.getElementById(`date-native-${field.name}`) as HTMLInputElement;
                                if (nativeInput) {
                                  nativeInput.showPicker?.();
                                } else {
                                  setShowNativePicker(true);
                                }
                              }}
                            >
                              <CalendarIcon className="h-4 w-4 opacity-50" />
                            </Button>
                            {/* Input nativo escondido para usar o seletor de data do navegador */}
                            <input
                              id={`date-native-${field.name}`}
                              type="date"
                              value={getNativeDateValue(field.value)}
                              onChange={handleNativeDateChange}
                              className="absolute opacity-0 pointer-events-none w-0 h-0"
                              style={{ position: 'absolute', left: '-9999px' }}
                            />
                          </div>
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
              <FormField control={form.control} name="flow" render={({ field }) => (
                <FormItem><FormLabel>Fluxo</FormLabel><Select key={String(field.value ?? 'empty')} onValueChange={field.onChange} value={field.value ?? undefined}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Selecione o fluxo" /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="D0">D0</SelectItem><SelectItem value="D1">D1</SelectItem><SelectItem value="D2">D2</SelectItem></SelectContent>
                </Select><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="time" render={({ field }) => (
                <FormItem><FormLabel>Horário</FormLabel><FormControl><Input type="time" placeholder="09:00" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="companyName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome da Empresa</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ex: Acme Inc"
                      list="known-companies"
                      value={field.value || ''}
                      onChange={(e) => {
                        const rawValue = e.target.value;
                        // Verificar se o usuário selecionou uma opção do datalist (formato: "Nome — CNPJ")
                        const separatorIdx = rawValue.indexOf(' — ');
                        if (separatorIdx !== -1) {
                          const selectedName = rawValue.slice(0, separatorIdx);
                          const selectedCnpj = rawValue.slice(separatorIdx + 3);
                          field.onChange(selectedName);
                          form.setValue('cnpj', formatCNPJ(selectedCnpj));
                        } else {
                          field.onChange(rawValue);
                          // Tentar match exato por nome (pega o primeiro encontrado)
                          const match = knownCompanies.find(k => k.companyName.toLowerCase() === rawValue.trim().toLowerCase());
                          if (match) {
                            form.setValue('cnpj', formatCNPJ(match.cnpj));
                          }
                        }
                      }}
                    />
                  </FormControl>
                  <datalist id="known-companies">
                    {knownCompanies.map((c, idx) => (
                      <option key={`${c.companyName}-${c.cnpj}-${idx}`} value={c.cnpj ? `${c.companyName} — ${c.cnpj}` : c.companyName} />
                    ))}
                  </datalist>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="cnpj" render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    CPF/CNPJ
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      inputMode="numeric"
                      placeholder="000.000.000-00 ou 00.000.000/0000-00"
                      maxLength={18} // 14 para CPF formatado, 18 para CNPJ formatado
                      value={field.value || ''}
                      onChange={(e) => field.onChange(formatDocument(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              {/* Campo de confirmação do complice removido */}
              <FormField control={form.control} name="salesperson" render={({ field }) => (
                <FormItem><FormLabel>Operador da Mesa</FormLabel><FormControl><Input placeholder="Ex: João Silva" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="operationType" render={({ field }) => (
                <FormItem className="space-y-3"><FormLabel>Tipo de Operação da Moeda</FormLabel><FormControl>
                  <RadioGroup onValueChange={field.onChange} value={field.value ?? undefined} className="flex items-center space-x-4">
                    <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="entrada" /></FormControl><FormLabel className="font-normal">Entrada da Moeda</FormLabel></FormItem>
                    <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="saida" /></FormControl><FormLabel className="font-normal">Saída da Moeda</FormLabel></FormItem>
                  </RadioGroup>
                </FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="currency" render={({ field }) => (
                <FormItem>
                  <FormLabel>Moeda Negociada</FormLabel>
                  <Select
                    key={String(field.value ?? 'empty')}
                    onValueChange={field.onChange}
                    value={field.value ?? undefined}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a moeda" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-64 overflow-y-auto">
                      <SelectItem value="USDT">USDT - Tether USD</SelectItem>
                      <SelectItem value="USDC">USDC - USD Coin</SelectItem>
                      <SelectItem value="BTC">BTC - Bitcoin</SelectItem>
                      <SelectItem value="ETH">ETH - Ethereum</SelectItem>
                      <SelectItem value="TRX">TRX - Tron</SelectItem>
                      <SelectItem value="USD">USD - Dólar Americano</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                      <SelectItem value="AED">AED - Dirham dos Emirados Árabes Unidos</SelectItem>
                      <SelectItem value="GBP">GBP - Libra Esterlina</SelectItem>
                      <SelectItem value="CHF">CHF - Franco Suíço</SelectItem>
                      <SelectItem value="CAD">CAD - Dólar Canadense</SelectItem>
                      <SelectItem value="CNY">CNY - Yuan Chinês</SelectItem>
                      <SelectItem value="MXN">MXN - Peso Mexicano</SelectItem>
                      <SelectItem value="CLP">CLP - Peso Chileno</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            {/* Campos de carteira para operações cripto */}
            {(watchCurrency && ['USDC', 'USDT', 'TRX', 'BTC', 'ETH'].includes(watchCurrency.toUpperCase())) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 p-4 border rounded-lg bg-muted/30">
                {clientWallets.length > 1 && (
                  <div className="col-span-1 md:col-span-2">
                    <Label>Selecione a Carteira ({clientWallets.length} disponíveis)</Label>
                    <Select onValueChange={(val) => {
                      const w = clientWallets.find(w => w.address === val);
                      if (w) {
                        form.setValue("customerWalletAddress", w.address);
                        form.setValue("customerWalletNetwork", w.network);
                      }
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a carteira para preencher..." />
                      </SelectTrigger>
                      <SelectContent>
                        {clientWallets.map((w, idx) => (
                          <SelectItem key={idx} value={w.address}>
                            {w.network} - {w.address}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {clientWallets.length === 0 && (
                  <div className="col-span-1 md:col-span-2 text-amber-600 text-sm flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    <span>
                      Nenhuma carteira cadastrada para este cliente.
                      Acesse a aba "Cadastro de Clientes" para adicionar.
                    </span>
                  </div>
                )}

                <FormField control={form.control} name="customerWalletAddress" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Endereço da Carteira do Cliente</FormLabel>
                    <FormControl>
                      <Input placeholder="Carteira deve ser selecionada" {...field} readOnly className="bg-muted text-muted-foreground cursor-not-allowed" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="customerWalletNetwork" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rede da Carteira</FormLabel>
                    <FormControl>
                      <Input value={field.value} placeholder="Rede" readOnly className="bg-muted text-muted-foreground cursor-not-allowed" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            )}

            {isPaymentConfirmed && (
              <Alert className="my-4 border-green-200 bg-green-50">
                <Info className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  <div className="space-y-2">
                    <div className="font-semibold">✅ Pagamento PIX Confirmado</div>
                    <div>
                      O pagamento PIX foi confirmado. Você pode ajustar a moeda negociada e o valor da operação conforme necessário.
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            <Alert className="my-4">
              <Info className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <strong>Importante:</strong> <strong>Entrada de moedas estrangeiras</strong> → sua saída é <strong>BRL (Real)</strong>. <strong>Saída de BRL (Real)</strong> → para moeda estrangeira. Spread calculado em <strong>BRL</strong>.
                    </div>
                  </div>
                </div>
              </AlertDescription>
            </Alert>

            {/* Alerta de operação em standby removido */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <FormField control={form.control} name="currencyValue" render={({ field }) => {
                  const currentCurrency = watchCurrency || 'USD';
                  const minValue = getMinimumValue(currentCurrency);
                  const formattedMinValue = minValue.toLocaleString('en-US');

                  return (
                    <FormItem>
                      <FormLabel className="text-base font-medium inline-block w-full">
                        Valor da Operação ({currentCurrency})
                      </FormLabel>
                      <FormControl>
                        <input
                          inputMode={currentCurrency === 'TRX' ? 'numeric' : 'decimal'}
                          placeholder={`Mínimo: ${formattedMinValue} ${currentCurrency}`}
                          className="text-2xl font-bold text-center text-green-600 h-[120px] w-full py-4 px-6 border border-gray-300 rounded"
                          value={currencyValueDisplay}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setCurrencyValueDisplay(raw);
                            const parsed = parsePtBrNumber(raw);
                            // Não arredonda durante digitação para não mover cursor
                            field.onChange(parsed);
                          }}
                          onFocus={() => {
                            setIsCurrencyValueFocused(true);
                          }}
                          onBlur={() => {
                            setIsCurrencyValueFocused(false);
                            // Não arredonda no blur, mantém o valor exato digitado (até 8 casas decimais)
                            // Apenas formata para exibição
                            const decimals = currentCurrency === 'TRX' ? 0 : 8;
                            const value = field.value || 0;
                            setCurrencyValueDisplay(value.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: decimals }));
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  );
                }} />
              </div>

              <div className="space-y-3">
                <label className="text-base font-medium">Valor em BRL</label>

                <div className="p-4 bg-muted/30 rounded-lg border-2 border-dashed border-muted-foreground/20 h-[120px] flex flex-col justify-center">
                  {watchCurrency && watchCurrencyValue > 0 && watchClientRate > 0 && (
                    <div className="text-2xl font-bold text-center text-green-600">
                      <>R$ {(Math.round((watchCurrencyValue * watchClientRate) * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</>
                    </div>
                  )}
                </div>
              </div>

              {/* Campo hidden para brlValue - atualizado no submit */}
              <FormField control={form.control} name="brlValue" render={({ field }) => (
                <input type="hidden" {...field} />
              )} />
            </div>

            {/* Campo de taxa de saque apenas para criptomoedas */}
            {watchCurrency && ['USDT', 'USDC', 'BTC', 'ETH', 'TRX'].includes(watchCurrency.toUpperCase()) && (
              <div>
                <FormField control={form.control} name="withdrawalFee" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Taxa de Saque em USD ({watchCustomerWalletNetwork || 'TRX'})</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.001"
                        placeholder="5.6000"
                        {...field}
                        value={field.value ?? 0}
                      />
                    </FormControl>
                    <FormMessage />
                    {watchCurrency && field.value > 0 && (
                      <p className="text-sm text-muted-foreground">
                        Taxa convertida para {watchCurrency}: {getCurrencyValueFromUSD(watchCurrency, field.value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 8 })}
                      </p>
                    )}
                  </FormItem>
                )} />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
              <FormField control={form.control} name="bank" render={({ field }) => (
                <FormItem>
                  <FormLabel>Banco/Corretora</FormLabel>
                  <FormControl>
                    {useCustomBank ? (
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder="Digite o nome"
                          value={field.value || ''}
                          onChange={(e) => field.onChange(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
                        />
                        <Button variant="outline" type="button" onClick={() => setUseCustomBank(false)}>Lista</Button>
                      </div>
                    ) : (
                      <Select
                        value={field.value || ''}
                        onValueChange={(val) => {
                          if (val === '__custom__') {
                            setUseCustomBank(true);
                            field.onChange('');
                          } else {
                            field.onChange(val);
                          }
                        }}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecione o banco/corretora" />
                        </SelectTrigger>
                        <SelectContent>
                          {feesList.map((f) => (
                            <SelectItem key={f.name} value={f.name}>{f.name}</SelectItem>
                          ))}
                          <SelectItem value="__custom__">Outro (digitar)</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="levelingRate" render={({ field }) => (
                <FormItem><FormLabel>Taxa Nivela (BRL)</FormLabel><FormControl><Input type="number" step="0.0001" placeholder="5.6000" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="clientRate" render={({ field }) => (
                <FormItem><FormLabel>Taxa Cliente (BRL)</FormLabel><FormControl><Input type="number" step="0.0001" placeholder="5.6500" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="fee" render={({ field }) => (
                <FormItem><FormLabel>Tarifa (BRL)</FormLabel><FormControl><Input type="number" placeholder="0" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="col-span-full">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-semibold mb-3">Resumo do Spread (BRL)</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Spread Valor Absoluto:</span>
                      <p className="font-medium text-lg">{spreadAbsolute.toFixed(4)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Spread em BRL:</span>
                      <p className="font-medium text-lg">R$ {spreadBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <FormField control={form.control} name="paymentReceipts" render={({ field }) => (
                <FormItem>
                  <FormLabel>Comprovantes de Pagamento do Cliente</FormLabel>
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
                              const normalizedFiles = data.files.map((file: any) => {
                                if (typeof file === 'string') {
                                  return {
                                    url: file,
                                    name: file.split('/').pop() || 'arquivo',
                                  };
                                }

                                return {
                                  url: file.url,
                                  name: file.name,
                                };
                              });

                              field.onChange([...currentFiles, ...normalizedFiles]);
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
                    Selecione um ou mais comprovantes de pagamento (imagens ou PDF).
                  </p>
                  {field.value && field.value.length > 0 && (
                    <div className="mt-2 space-y-1">
                      <p className="text-sm font-medium">Comprovantes anexados:</p>
                      {field.value.map((file, index) => (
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
                  )}
                </FormItem>
              )} />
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


      {step === 4 && twoFactorSessionId && (
        <TwoFactorAuthForm
          sessionId={twoFactorSessionId}
          walletAddress={pendingOperation?.customerWalletAddress}
          walletNetwork={pendingOperation?.customerWalletNetwork}
          currency={pendingOperation?.currency}
          currencyValue={pendingOperation?.currencyValue}
          brlValue={pendingOperation?.brlValue}
          onVerified={handle2FAVerified}
          onCancel={handle2FACancel}
        />
      )}

    </div>
  );
}
