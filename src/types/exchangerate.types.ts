// Tipos e configuração para ExchangeRate API (exchangerate-api.com)

export interface ExchangeRateApiResponse {
  result: string; // 'success' | 'error'
  documentation?: string;
  terms_of_use?: string;
  time_last_update_unix?: number;
  time_last_update_utc?: string;
  time_next_update_unix?: number;
  time_next_update_utc?: string;
  base_code: string; // esperado 'USD'
  conversion_rates: Record<string, number>; // 1 USD = X <currency>
  error_type?: string;
}

export interface ExchangeRateComConfig {
  baseUrl: string;
  timeout: number;
  cacheDuration: number;
  // Moedas fiduciárias que vamos priorizar desta API
  prioritizedFiats: string[];
}

export const EXCHANGERATE_COM_CONFIG: ExchangeRateComConfig = {
  baseUrl: 'https://v6.exchangerate-api.com/v6',
  timeout: 15000,
  cacheDuration: 60 * 1000, // 1 minuto: API é rápida e estável
  prioritizedFiats: ['EUR', 'AED', 'CNY', 'MXN', 'CLP'],
};


