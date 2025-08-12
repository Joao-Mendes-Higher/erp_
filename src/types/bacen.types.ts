// Tipos específicos da API do Bacen
export interface BacenApiResponse {
  '@odata.context': string;
  value: Array<{
    cotacaoCompra: number;
    cotacaoVenda: number;
    dataHoraCotacao: string;
    tipoBoletim: string;
  }>;
}

// Tipo simplificado para uso interno
export interface BacenRateData {
  purchaseQuote: number;  // Cotação de compra
  salesQuote: number;     // Cotação de venda
  date: string;          // Data da cotação
}

// Configurações específicas do Bacen
export interface BacenConfig {
  baseUrl: string;
  timeout: number;
  cacheDuration: number;
}

export const BACEN_CONFIG: BacenConfig = {
  baseUrl: 'https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata',
  timeout: 15000, // 15 segundos (API governo pode ser mais lenta)
  cacheDuration: 30 * 60 * 1000 // 30 minutos (dados oficiais mudam menos)
};

// Códigos de moeda suportados pelo Bacen (a API espera códigos como 'USD'/'EUR')
export const BACEN_CURRENCIES = {
  USD: 'USD',
  EUR: 'EUR',
  AED: 'AED',
  GBP: 'GBP',
  CHF: 'CHF',
  CAD: 'CAD',
} as const;