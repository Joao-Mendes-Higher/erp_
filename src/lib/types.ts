export type Operation = {
  id: string;
  // IDs para tracking
  clientId?: string; // ID único do cliente (baseado em CNPJ/CPF)
  transactionId?: string; // ID único da transação
  date: Date;
  flow: "D0" | "D1" | "D2";
  time: string;
  companyName: string;
  cnpj: string;
  compliceConfirmed: boolean;
  operationType: "entrada" | "saida";
  currency: string;
  currencyValue: number;
  brlValue: number;
  levelingRate: number;
  clientRate: number;
  spreadPercent: number;
  spreadBRL: number;
  fee: number;
  bank: string;
  salesperson: string;
  modality: "OTC" | "Câmbio";
  otcType?: "Nativa Higher" | "Indicador" | null;
  otcRate?: number;
  otcIndicator?: string;
  cambioProvider?: string;
  status: string;
  customer: string;
  amount: string;
  operationValue?: number;
  receitaBruta?: number;
  repasse?: number;
  receitaLiquida?: number;
  faturamento?: number;
  pixProviderFeeType?: "fixed" | "percent";
  pixProviderFeeValue?: number;
  // Endereço de carteira do cliente para saques em cripto
  customerWalletAddress?: string;
  // Rede da carteira do cliente (TRX, BSC, ETH, BTC)
  customerWalletNetwork?: string;
  // Taxa de saque em USD
  withdrawalFee?: number;
  // Identificador de saque retornado pela Binance, se houver
  binanceWithdrawalId?: string;
  // Hash/txId on-chain do saque da Binance, se houver
  binanceTxId?: string;
  // Comprovantes de entrada (pagamento do cliente)
  paymentReceipts?: { url: string; name: string }[];
  // Comprovantes de saída (pagamento pelo financeiro)
  outputReceipts?: { url: string; name: string }[];
};
