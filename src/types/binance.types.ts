// Tipos específicos da API da Binance
export interface BinanceTickerResponse {
  symbol: string;
  price: string;
}

// Configurações específicas da Binance
export interface BinanceConfig {
  baseUrl: string;
  timeout: number;
  cacheDuration: number;
}

export const BINANCE_CONFIG: BinanceConfig = {
  baseUrl: 'https://api.binance.com/api/v3',
  timeout: 8000,
  cacheDuration: 10 * 1000 // 10 segundos (quase em tempo real para o formulário)
};

// Símbolos suportados pela Binance
export const BINANCE_SYMBOLS = {
  BTC_USDT: 'BTCUSDT',
  TRX_USDT: 'TRXUSDT',
  ETH_USDT: 'ETHUSDT',
  USDC_USDT: 'USDCUSDT',
  USDT_BRL: 'USDTBRL',
  MATIC_USDT: 'MATICUSDT',
  SOL_USDC: 'SOLUSDC',
  SOL_USDT: 'SOLUSDT'
} as const;