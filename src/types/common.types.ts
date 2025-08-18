// Tipos compartilhados - Padrão interno da aplicação

export interface ExchangeRate {
  currency: string;
  rateToUSD: number;
  rateToBRL: number;
  lastUpdated: Date;
  source: 'binance' | 'bacen' | 'exchangerate' | 'fallback';
  // Campos adicionais opcionais
  purchaseRate?: number;  // Para moedas com cotação de compra/venda
  salesRate?: number;     // Para moedas com cotação de compra/venda
}

// Configuração base para todos os serviços
export interface ServiceConfig {
  timeout: number;
  cacheDuration: number;
  maxRetries?: number;
}

// Estados possíveis de uma requisição
export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

// Tipo para respostas padronizadas
export interface ServiceResponse<T> {
  data: T | null;
  status: RequestStatus;
  error?: string;
  source?: string;
  timestamp: Date;
}

// Cache genérico
export interface CacheEntry<T> {
  data: T;
  expiry: number;
}

// Tipos para logs
export type LogLevel = 'info' | 'warn' | 'error' | 'debug';

export interface LogEntry {
  level: LogLevel;
  service: string;
  message: string;
  data?: any;
  timestamp: Date;
}