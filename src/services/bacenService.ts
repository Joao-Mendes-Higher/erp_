import { 
  BacenApiResponse, 
  BacenRateData, 
  BACEN_CONFIG, 
  BACEN_CURRENCIES 
} from '../types/bacen.types';
import { ExchangeRate, CacheEntry, LogLevel } from '../types/common.types';

class BacenRateService {
  private cache = new Map<string, CacheEntry<BacenRateData>>();
  
  // Log com níveis
  private log(level: LogLevel, message: string, data?: any) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [BacenRateService] [${level.toUpperCase()}] ${message}`, 
                data ? JSON.stringify(data, null, 2) : '');
  }

  // Fetch com timeout personalizado
  private async fetchWithTimeout(url: string): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), BACEN_CONFIG.timeout);
    
    try {
      const response = await fetch(url, { 
        signal: controller.signal,
        headers: {
          'Accept': 'application/json'
        }
      });
      
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  // Formatar data para API do Bacen (MM-dd-yyyy)
  private formatDateForBacen(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}-${day}-${year}`;
  }

  // Buscar cotação do Bacen
  async getBacenRate(currency: 'USD' | 'EUR' | 'AED' | 'GBP' | 'CHF' | 'CAD'): Promise<BacenRateData | null> {
    const cacheKey = `bacen_${currency}`;
    
    // Verificar cache
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiry > Date.now()) {
      this.log('info', `Cache hit para ${currency} do Bacen`);
      return cached.data;
    }

    try {
      this.log('info', `Buscando cotação ${currency} no Bacen...`);
      
      const today = new Date();
      const formattedDate = this.formatDateForBacen(today);
      const currencyCode = BACEN_CURRENCIES[currency];
      
      // URL da API do Bacen
      const url = `${BACEN_CONFIG.baseUrl}/CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)?@moeda='${currencyCode}'&@dataCotacao='${formattedDate}'&$top=1&$orderby=dataHoraCotacao%20desc&$format=json`;
      
      this.log('debug', `URL da requisição: ${url}`);
      
      const response = await this.fetchWithTimeout(url);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const apiData: BacenApiResponse = await response.json();
      
      if (!apiData.value || apiData.value.length === 0) {
        this.log('warn', `Nenhuma cotação encontrada para ${currency} em ${formattedDate}. Tentando período recente...`);
        // Fallback: buscar a última cotação disponível dos últimos 7 dias
        const endDate = today;
        const startDate = new Date(today);
        startDate.setDate(today.getDate() - 7);
        const formattedStart = this.formatDateForBacen(startDate);
        const formattedEnd = this.formatDateForBacen(endDate);
        const periodUrl = `${BACEN_CONFIG.baseUrl}/CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@dataInicial,dataFinalCotacao=@dataFinal)?@moeda='${currencyCode}'&@dataInicial='${formattedStart}'&@dataFinalCotacao='${formattedEnd}'&$top=1&$orderby=dataHoraCotacao%20desc&$format=json`;
        this.log('debug', `URL período: ${periodUrl}`);
        const periodResp = await this.fetchWithTimeout(periodUrl);
        if (!periodResp.ok) {
          throw new Error(`HTTP ${periodResp.status}: ${periodResp.statusText}`);
        }
        const periodData: BacenApiResponse = await periodResp.json();
        if (!periodData.value || periodData.value.length === 0) {
          this.log('warn', `Sem cotações no período para ${currency}`);
          return null;
        }
        const latestQuote = periodData.value[0];
        const bacenData: BacenRateData = {
          purchaseQuote: latestQuote.cotacaoCompra,
          salesQuote: latestQuote.cotacaoVenda,
          date: latestQuote.dataHoraCotacao
        };
        // Cachear resultado
        this.cache.set(cacheKey, {
          data: bacenData,
          expiry: Date.now() + BACEN_CONFIG.cacheDuration
        });
        this.log('info', `Cotação (período) ${currency} obtida: Compra R$${bacenData.purchaseQuote} | Venda R$${bacenData.salesQuote}`);
        return bacenData;
      }
      
      const latestQuote = apiData.value[0]; // Pega a cotação mais recente
      
      const bacenData: BacenRateData = {
        purchaseQuote: latestQuote.cotacaoCompra,
        salesQuote: latestQuote.cotacaoVenda,
        date: latestQuote.dataHoraCotacao
      };
      
      // Cachear resultado
      this.cache.set(cacheKey, {
        data: bacenData,
        expiry: Date.now() + BACEN_CONFIG.cacheDuration
      });
      
      this.log('info', `Cotação ${currency} obtida: Compra R$${bacenData.purchaseQuote} | Venda R$${bacenData.salesQuote}`);
      
      return bacenData;
      
    } catch (error) {
      this.log('error', `Erro ao buscar cotação ${currency} no Bacen:`, error instanceof Error ? error.message : String(error));
      // Tentativa extra: em caso de erro (ex.: HTTP 500), buscar última cotação disponível dos últimos 7 dias
      try {
        const today = new Date();
        const endDate = today;
        const startDate = new Date(today);
        startDate.setDate(today.getDate() - 7);
        const formattedStart = this.formatDateForBacen(startDate);
        const formattedEnd = this.formatDateForBacen(endDate);
        const currencyCode = BACEN_CURRENCIES[currency];
        const periodUrl = `${BACEN_CONFIG.baseUrl}/CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@dataInicial,dataFinalCotacao=@dataFinal)?@moeda='${currencyCode}'&@dataInicial='${formattedStart}'&@dataFinalCotacao='${formattedEnd}'&$top=1&$orderby=dataHoraCotacao%20desc&$format=json`;
        this.log('debug', `Tentando fallback (período) após erro: ${periodUrl}`);
        const periodResp = await this.fetchWithTimeout(periodUrl);
        if (!periodResp.ok) {
          throw new Error(`HTTP ${periodResp.status}: ${periodResp.statusText}`);
        }
        const periodData: BacenApiResponse = await periodResp.json();
        if (!periodData.value || periodData.value.length === 0) {
          this.log('warn', `Sem cotações no período para ${currency} (fallback após erro)`);
          return null;
        }
        const latestQuote = periodData.value[0];
        const bacenData: BacenRateData = {
          purchaseQuote: latestQuote.cotacaoCompra,
          salesQuote: latestQuote.cotacaoVenda,
          date: latestQuote.dataHoraCotacao
        };
        // Cachear resultado
        this.cache.set(cacheKey, {
          data: bacenData,
          expiry: Date.now() + BACEN_CONFIG.cacheDuration
        });
        this.log('info', `Cotação (fallback período) ${currency} obtida: Compra R$${bacenData.purchaseQuote} | Venda R$${bacenData.salesQuote}`);
        return bacenData;
      } catch (periodError) {
        this.log('error', `Falha também no fallback por período para ${currency}:`, periodError instanceof Error ? periodError.message : String(periodError));
        return null;
      }
    }
  }

  // Converter dados do Bacen para formato padrão
  convertToStandardFormat(currency: string, bacenData: BacenRateData): ExchangeRate {
    return {
      currency: currency,
      rateToUSD: 1, // Será calculado depois se necessário
      rateToBRL: bacenData.salesQuote, // Usa cotação de venda como padrão
      lastUpdated: new Date(bacenData.date),
      source: 'bacen',
      purchaseRate: bacenData.purchaseQuote,
      salesRate: bacenData.salesQuote
    };
  }

  // Buscar todas as moedas suportadas
  async getAllRates(): Promise<Map<string, ExchangeRate>> {
    const ratesMap = new Map<string, ExchangeRate>();
    
    const currencies = Object.keys(BACEN_CURRENCIES) as Array<keyof typeof BACEN_CURRENCIES>;
    
    // Buscar todas as cotações em paralelo
    const promises = currencies.map(async (currency) => {
      const bacenData = await this.getBacenRate(currency);
      if (bacenData) {
        const standardRate = this.convertToStandardFormat(currency, bacenData);
        ratesMap.set(currency, standardRate);
      }
    });
    
    await Promise.all(promises);
    
    this.log('info', `Total de ${ratesMap.size} cotações do Bacen carregadas`);
    
    return ratesMap;
  }

  // Limpar cache
  clearCache(): void {
    this.cache.clear();
    this.log('info', 'Cache do Bacen limpo');
  }
}

export const bacenRateService = new BacenRateService();