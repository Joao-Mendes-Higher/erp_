import { ExchangeRate, LogLevel, ServiceResponse } from '../types/common.types';
import { binanceRateService } from './binanceService';
import { bacenRateService } from './bacenService';
import { exchangeRateComService } from './exchangeRateComService';

// Estratégias de busca
type FetchStrategy = 'binance_first' | 'bacen_first' | 'parallel' | 'fallback_only';

// Configuração do serviço unificado
interface UnifiedServiceConfig {
  defaultStrategy: FetchStrategy;
  enableFallback: boolean;
  fallbackTimeout: number;
}

class UnifiedExchangeService {
  private config: UnifiedServiceConfig = {
    defaultStrategy: 'binance_first',
    enableFallback: true,
    fallbackTimeout: 30000 // 30 segundos
  };

  // Chave ExchangeRate API (considere mover para variável de ambiente segura em produção)
  private exchangeRateApiKey: string = process.env.NEXT_PUBLIC_EXCHANGERATE_API_KEY || '448b8cafc29e9b31071334a4';

  // Cache simples em memória por estratégia para reduzir chamadas repetidas
  // TTL curto para Binance e combinado
  private allRatesCache: Map<string, { data: Map<string, ExchangeRate>; expiry: number }> = new Map();

  // Log centralizado
  private log(level: LogLevel, message: string, data?: any) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [UnifiedExchangeService] [${level.toUpperCase()}] ${message}`, 
                data ? JSON.stringify(data, null, 2) : '');
  }

  // Normaliza cotações fiduciárias do Bacen para base USD
  // Define USD.rateToUSD = 1 e, para outras moedas fiduciárias do Bacen,
  // calcula rateToUSD = rateToBRL / USD.rateToBRL
  private normalizeFiatRatesWithUsdBase(allRates: Map<string, ExchangeRate>): void {
    const usdRate = allRates.get('USD');
    if (!usdRate || usdRate.rateToBRL <= 0) {
      return;
    }

    // Garante que USD tenha base correta
    usdRate.rateToUSD = 1;
    allRates.set('USD', usdRate);

    // Ajusta demais moedas fiduciárias vindas do Bacen
    allRates.forEach((rate, currency) => {
      const isFiatFromBacen = rate.source === 'bacen' && currency !== 'USD';
      if (isFiatFromBacen) {
        rate.rateToUSD = rate.rateToBRL / usdRate.rateToBRL;
        allRates.set(currency, rate);
      }
    });
  }

  // Fallback rates - valores de emergência
  private getFallbackRates(): Map<string, ExchangeRate> {
    this.log('warn', 'Usando cotações de fallback');
    
    const fallbackRates = new Map<string, ExchangeRate>();
    const usdToBrlRate = 5.5;
    const now = new Date();
    
    const rates = [
      { currency: 'USDT', rateToUSD: 1, rateToBRL: usdToBrlRate },
      { currency: 'BTC', rateToUSD: 100000, rateToBRL: 100000 * usdToBrlRate },
      { currency: 'TRX', rateToUSD: 0.25, rateToBRL: 0.25 * usdToBrlRate },
      { currency: 'USD', rateToUSD: 1, rateToBRL: usdToBrlRate },
        { currency: 'EUR', rateToUSD: 1.05, rateToBRL: 1.05 * usdToBrlRate },
        { currency: 'AED', rateToUSD: 0.272, rateToBRL: 0.272 * usdToBrlRate },
        { currency: 'GBP', rateToUSD: 0.75, rateToBRL: 0.75 * usdToBrlRate },
        { currency: 'CHF', rateToUSD: 0.90, rateToBRL: 0.90 * usdToBrlRate },
        { currency: 'CAD', rateToUSD: 0.77, rateToBRL: 0.77 * usdToBrlRate },
        { currency: 'CNY', rateToUSD: 0.14, rateToBRL: 0.14 * usdToBrlRate },
        { currency: 'MXN', rateToUSD: 0.059, rateToBRL: 0.059 * usdToBrlRate },
        { currency: 'CLP', rateToUSD: 0.0011, rateToBRL: 0.0011 * usdToBrlRate }
    ];

    rates.forEach(rate => {
      fallbackRates.set(rate.currency, {
        ...rate,
        lastUpdated: now,
        source: 'fallback'
      });
    });

    return fallbackRates;
  }

  // Buscar cotações usando estratégia paralela
  private async fetchParallel(): Promise<Map<string, ExchangeRate>> {
    this.log('info', 'Executando busca paralela: Binance + Bacen');
    
    const allRates = new Map<string, ExchangeRate>();
    
    try {
      // Executar ambas as buscas em paralelo
      const [binanceRates, bacenRates, exchangeRatesFiats] = await Promise.allSettled([
        binanceRateService.getAllRates(),
        bacenRateService.getAllRates(),
        exchangeRateComService.getPrioritizedFiatRates(this.exchangeRateApiKey)
      ]);
      
      // Processar resultados da Binance
      if (binanceRates.status === 'fulfilled') {
        binanceRates.value.forEach((rate, currency) => {
          allRates.set(currency, rate);
        });
        this.log('info', `Binance: ${binanceRates.value.size} cotações carregadas`);
      } else {
        this.log('error', 'Falha na Binance:', binanceRates.reason);
      }
      
      // Processar resultados do Bacen (priorizar para moedas fiduciárias)
      if (bacenRates.status === 'fulfilled') {
        bacenRates.value.forEach((rate, currency) => {
          // Bacen tem prioridade para moedas oficiais
          if (['USD', 'EUR', 'AED', 'GBP', 'CHF', 'CAD'].includes(currency)) {
            allRates.set(currency, rate);
          }
        });
        this.log('info', `Bacen: ${bacenRates.value.size} cotações carregadas`);
      } else {
        this.log('error', 'Falha no Bacen:', bacenRates.reason);
      }

      // Processar resultados da ExchangeRate para EUR, AED, CNY, MXN, CLP
      if (exchangeRatesFiats.status === 'fulfilled') {
        exchangeRatesFiats.value.forEach((rate, currency) => {
          if (['EUR', 'AED', 'CNY', 'MXN', 'CLP'].includes(currency)) {
            const existing = allRates.get(currency);
            const isBacenPriority = existing && existing.source === 'bacen' && ['USD', 'EUR', 'AED'].includes(currency);
            if (!isBacenPriority) {
              allRates.set(currency, rate);
            }
          }
        });
        this.log('info', 'ExchangeRate: fiats priorizadas mescladas');
      } else {
        this.log('warn', 'ExchangeRate indisponível');
      }
      
      // Se todas falharam, usar fallback
      if (binanceRates.status === 'rejected' && bacenRates.status === 'rejected' && exchangeRatesFiats.status === 'rejected') {
        this.log('warn', 'Ambas as APIs falharam, usando fallback');
        const fallbackRates = this.getFallbackRates();
        fallbackRates.forEach((rate, currency) => {
          allRates.set(currency, rate);
        });
      }

      // Normaliza base USD e calcula EUR->BRL corretamente (Bacen já fornece rateToBRL)
      this.normalizeFiatRatesWithUsdBase(allRates);
      
    } catch (error) {
      this.log('error', 'Erro na busca paralela:', error);
      // Em caso de erro geral, usar fallback
      const fallbackRates = this.getFallbackRates();
      fallbackRates.forEach((rate, currency) => {
        allRates.set(currency, rate);
      });
    }
    
    this.log('info', `Total final: ${allRates.size} cotações disponíveis`);
    return allRates;
  }

  // Buscar cotações com prioridade Binance
  private async fetchBinanceFirst(): Promise<Map<string, ExchangeRate>> {
    this.log('info', 'Executando busca: Binance primeiro, Bacen como backup');
    
    try {
      const binanceRates = await binanceRateService.getAllRates();
      // NÃO complementar com Bacen nesta estratégia para reduzir carga
      // USD/EUR virão da aproximação via Binance (USDT/BRL)
      this.normalizeFiatRatesWithUsdBase(binanceRates);
      
      return binanceRates;
      
    } catch (binanceError) {
      this.log('warn', 'Binance falhou, tentando só Bacen:', binanceError);
      
      try {
        return await bacenRateService.getAllRates();
      } catch (bacenError) {
        this.log('error', 'Ambas as APIs falharam:', { binanceError, bacenError });
        return this.getFallbackRates();
      }
    }
  }

  // Buscar cotações com prioridade Bacen
  private async fetchBacenFirst(): Promise<Map<string, ExchangeRate>> {
    this.log('info', 'Executando busca: Bacen primeiro, Binance como backup');
    
    try {
      const bacenRates = await bacenRateService.getAllRates();
      
      // Se Bacen funcionou, complementar com Binance para criptos
      try {
        const binanceRates = await binanceRateService.getAllRates();
        binanceRates.forEach((rate, currency) => {
          if (['BTC', 'TRX', 'USDT', 'ETH', 'USDC'].includes(currency)) {
            bacenRates.set(currency, rate);
          }
        });
        // Normaliza base USD após mesclar
        this.normalizeFiatRatesWithUsdBase(bacenRates);
      } catch (binanceError) {
        this.log('warn', 'Binance falhou, continuando só com Bacen:', binanceError);
      }
      
      return bacenRates;
      
    } catch (bacenError) {
      this.log('warn', 'Bacen falhou, tentando só Binance:', bacenError);
      
      try {
        return await binanceRateService.getAllRates();
      } catch (binanceError) {
        this.log('error', 'Ambas as APIs falharam:', { bacenError, binanceError });
        return this.getFallbackRates();
      }
    }
  }

  // Método principal: buscar todas as cotações
  async getAllRates(strategy?: FetchStrategy): Promise<Map<string, ExchangeRate>> {
    const selectedStrategy = strategy || this.config.defaultStrategy;
    
    this.log('info', `Iniciando busca com estratégia: ${selectedStrategy}`);
    // Verifica cache por estratégia
    const cacheKey = `all_${selectedStrategy}`;
    const cached = this.allRatesCache.get(cacheKey);
    if (cached && cached.expiry > Date.now()) {
      this.log('info', `Retornando cotações do cache para estratégia ${selectedStrategy}`);
      return new Map(cached.data);
    }
    
    switch (selectedStrategy) {
      case 'binance_first':
        {
          const data = await this.fetchBinanceFirst();
          // TTL curto (10s) para estratégia focada em Binance
          this.allRatesCache.set(cacheKey, { data, expiry: Date.now() + 10_000 });
          return data;
        }
      
      case 'bacen_first':
        {
          const data = await this.fetchBacenFirst();
          // TTL mais longo (5 min) para Bacen
          this.allRatesCache.set(cacheKey, { data, expiry: Date.now() + 5 * 60_000 });
          return data;
        }
      
      case 'parallel':
        {
          const data = await this.fetchParallel();
          // TTL intermediário (30s) para paralelo
          this.allRatesCache.set(cacheKey, { data, expiry: Date.now() + 30_000 });
          return data;
        }
      
      case 'fallback_only':
        return this.getFallbackRates();
      
      default:
        this.log('warn', `Estratégia desconhecida: ${selectedStrategy}, usando paralelo`);
        {
          const data = await this.fetchParallel();
          this.allRatesCache.set(cacheKey, { data, expiry: Date.now() + 30_000 });
          return data;
        }
    }
  }

  // Buscar cotação específica
  async getRate(currency: string, strategy?: FetchStrategy): Promise<ExchangeRate | null> {
    try {
      const upper = currency.toUpperCase();
      // Busca direta e leve no Bacen quando for fiduciária principal
      if (['USD', 'EUR', 'AED'].includes(upper)) {
        const bacenData = await bacenRateService.getBacenRate(upper as 'USD' | 'EUR' | 'AED');
        if (bacenData) {
          return bacenRateService.convertToStandardFormat(upper, bacenData);
        }
        // Fallback: tentar ExchangeRate API para EUR/AED quando Bacen falhar
        if (['EUR', 'AED', 'USD'].includes(upper)) {
          try {
            const map = await exchangeRateComService.getPrioritizedFiatRates(this.exchangeRateApiKey);
            const exch = map.get(upper);
            if (exch) {
              this.log('info', `Cotação ${upper} obtida via ExchangeRate (fallback)`);
              return exch;
            }
          } catch (e) {
            this.log('warn', `Fallback ExchangeRate falhou para ${upper}`, e);
          }
        }
      }

      const allRates = await this.getAllRates(strategy ?? 'parallel');
      const rate = allRates.get(upper);
      
      if (rate) {
        this.log('info', `Cotação ${upper} encontrada: R$${rate.rateToBRL} (fonte: ${rate.source})`);
      } else {
        this.log('warn', `Cotação ${upper} não encontrada`);
      }
      
      return rate || null;
    } catch (error) {
      this.log('error', `Erro ao buscar cotação ${currency}:`, error);
      return null;
    }
  }

  // Verificar status de todas as APIs
  async getServiceStatus(): Promise<{
    binance: { available: boolean; latency?: number };
    bacen: { available: boolean };
    overall: 'healthy' | 'degraded' | 'down';
  }> {
    try {
      const binanceStatus = await binanceRateService.getConnectionStatus();
      
      // Bacen não tem endpoint de ping, então tentamos uma requisição simples
      let bacenAvailable = false;
      try {
        await bacenRateService.getBacenRate('USD');
        bacenAvailable = true;
      } catch {
        bacenAvailable = false;
      }
      
      let overall: 'healthy' | 'degraded' | 'down' = 'down';
      if (binanceStatus.connected && bacenAvailable) {
        overall = 'healthy';
      } else if (binanceStatus.connected || bacenAvailable) {
        overall = 'degraded';
      }
      
      return {
        binance: { available: !!binanceStatus.connected, latency: binanceStatus.latency },
        bacen: { available: bacenAvailable },
        overall
      };
    } catch (error) {
      this.log('error', 'Erro ao verificar status dos serviços:', error);
      return {
        binance: { available: false },
        bacen: { available: false },
        overall: 'down'
      };
    }
  }

  // Limpar todos os caches
  clearAllCaches(): void {
    binanceRateService.clearCache();
    bacenRateService.clearCache();
    this.allRatesCache.clear();
    this.log('info', 'Todos os caches foram limpos');
  }

  // Configurar estratégia padrão
  setDefaultStrategy(strategy: FetchStrategy): void {
    this.config.defaultStrategy = strategy;
    this.log('info', `Estratégia padrão alterada para: ${strategy}`);
  }
}

export const unifiedExchangeService = new UnifiedExchangeService();
