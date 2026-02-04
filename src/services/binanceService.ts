import { 
  BinanceTickerResponse, 
  BINANCE_CONFIG, 
  BINANCE_SYMBOLS 
} from '../types/binance.types';
import { ExchangeRate, CacheEntry, LogLevel } from '../types/common.types';

class BinanceRateService {
  private cache = new Map<string, CacheEntry<ExchangeRate[]>>();
  
  // Log com níveis
  private log(level: LogLevel, message: string, data?: any) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [BinanceRateService] [${level.toUpperCase()}] ${message}`, 
                data ? JSON.stringify(data, null, 2) : '');
  }

  // Fetch com timeout personalizado
  private async fetchWithTimeout(url: string): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), BINANCE_CONFIG.timeout);
    
    try {
      const response = await fetch(url, { 
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'ERP-Desktop/1.0'
        }
      });
      
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  // Buscar todas as cotações da Binance
  async getBinanceRates(): Promise<ExchangeRate[]> {
    // Verificar cache primeiro
    const cached = this.cache.get('all_rates');
    if (cached && cached.expiry > Date.now()) {
      return cached.data;
    }

    try {
      this.log('info', 'Buscando cotações da Binance...');
      
      const url = `${BINANCE_CONFIG.baseUrl}/ticker/price`;
      const response = await this.fetchWithTimeout(url);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const apiData: BinanceTickerResponse[] = await response.json();
      
      // Encontrar os símbolos que precisamos
      const btcUsdt = apiData.find(item => item.symbol === BINANCE_SYMBOLS.BTC_USDT);
      const trxUsdt = apiData.find(item => item.symbol === BINANCE_SYMBOLS.TRX_USDT);
      const ethUsdt = apiData.find(item => item.symbol === BINANCE_SYMBOLS.ETH_USDT);
      const usdcUsdt = apiData.find(item => item.symbol === BINANCE_SYMBOLS.USDC_USDT);
      const usdtBrl = apiData.find(item => item.symbol === BINANCE_SYMBOLS.USDT_BRL);
      const maticUsdt = apiData.find(item => item.symbol === BINANCE_SYMBOLS.MATIC_USDT);
      const solUsdc = apiData.find(item => item.symbol === BINANCE_SYMBOLS.SOL_USDC);
      const solUsdt = apiData.find(item => item.symbol === BINANCE_SYMBOLS.SOL_USDT);
      
      const rates = this.convertToStandardFormat(btcUsdt, trxUsdt, ethUsdt, usdcUsdt, usdtBrl, maticUsdt, solUsdc, solUsdt);
      
      // Cachear resultado
      this.cache.set('all_rates', {
        data: rates,
        expiry: Date.now() + BINANCE_CONFIG.cacheDuration
      });
      
      this.log('info', `Binance: ${rates.length} cotações obtidas com sucesso`);
      return rates;
      
    } catch (error) {
      this.log('error', 'Erro na API da Binance:', error instanceof Error ? error.message : String(error));
      throw error;
    }
  }

  // Converter dados da Binance para formato padrão
  private convertToStandardFormat(
    btcUsdt?: BinanceTickerResponse,
    trxUsdt?: BinanceTickerResponse,
    ethUsdt?: BinanceTickerResponse,
    usdcUsdt?: BinanceTickerResponse,
    usdtBrl?: BinanceTickerResponse,
    maticUsdt?: BinanceTickerResponse,
    solUsdc?: BinanceTickerResponse,
    solUsdt?: BinanceTickerResponse
  ): ExchangeRate[] {
    const rates: ExchangeRate[] = [];
    const now = new Date();
    
    // Calcular USD/BRL usando USDT/BRL como aproximação
    let usdToBrlRate = 5.50; // Fallback
    if (usdtBrl) {
      usdToBrlRate = parseFloat(usdtBrl.price);
      this.log('info', `USD/BRL rate from USDT/BRL: ${usdToBrlRate}`);
    }
    
    // USDT (sempre 1 USD) e USD (derivado de USDT)
    const baseRate = {
      rateToUSD: 1,
      rateToBRL: usdToBrlRate,
      lastUpdated: now,
      source: 'binance' as const,
    };
    rates.push({ currency: 'USDT', ...baseRate });
    rates.push({ currency: 'USD', ...baseRate });
    
    // BTC
    if (btcUsdt) {
      const btcPrice = parseFloat(btcUsdt.price);
      rates.push({
        currency: 'BTC',
        rateToUSD: btcPrice,
        rateToBRL: btcPrice * usdToBrlRate,
        lastUpdated: now,
        source: 'binance'
      });
      this.log('info', `BTC: $${btcPrice}`);
    }
    
    // TRX
    if (trxUsdt) {
      const trxPrice = parseFloat(trxUsdt.price);
      rates.push({
        currency: 'TRX',
        rateToUSD: trxPrice,
        rateToBRL: trxPrice * usdToBrlRate,
        lastUpdated: now,
        source: 'binance'
      });
      this.log('info', `TRX: $${trxPrice}`);
    }
    
    // ETH
    if (ethUsdt) {
      const ethPrice = parseFloat(ethUsdt.price);
      rates.push({
        currency: 'ETH',
        rateToUSD: ethPrice,
        rateToBRL: ethPrice * usdToBrlRate,
        lastUpdated: now,
        source: 'binance'
      });
      this.log('info', `ETH: $${ethPrice}`);
    }
    
    // USDC (estável ~1 USD)
    if (usdcUsdt) {
      const usdcPrice = parseFloat(usdcUsdt.price); // geralmente ~1
      rates.push({
        currency: 'USDC',
        rateToUSD: usdcPrice,
        rateToBRL: usdcPrice * usdToBrlRate,
        lastUpdated: now,
        source: 'binance'
      });
      this.log('info', `USDC: $${usdcPrice}`);
    }
    
    // MATIC
    if (maticUsdt) {
      const maticPrice = parseFloat(maticUsdt.price);
      rates.push({
        currency: 'MATIC',
        rateToUSD: maticPrice,
        rateToBRL: maticPrice * usdToBrlRate,
        lastUpdated: now,
        source: 'binance'
      });
      this.log('info', `MATIC: $${maticPrice}`);
    }
    
    // SOL
    if (solUsdc) {
      const solPrice = parseFloat(solUsdc.price);
      rates.push({
        currency: 'SOL',
        rateToUSD: solPrice,
        rateToBRL: solPrice * usdToBrlRate,
        lastUpdated: now,
        source: 'binance'
      });
      this.log('info', `SOL: $${solPrice}`);
    }
    
    // SOL-USDT
    if (solUsdt) {
      const solPrice = parseFloat(solUsdt.price);
      rates.push({
        currency: 'SOL-USDT',
        rateToUSD: solPrice,
        rateToBRL: solPrice * usdToBrlRate,
        lastUpdated: now,
        source: 'binance'
      });
      this.log('info', `SOL-USDT: $${solPrice}`);
    }
    
    return rates;
  }

  // Buscar cotação específica
  async getRate(currency: string): Promise<ExchangeRate | null> {
    try {
      const allRates = await this.getBinanceRates();
      return allRates.find(rate => rate.currency === currency) || null;
    } catch (error) {
      this.log('error', `Erro ao buscar cotação ${currency} na Binance:`, error);
      return null;
    }
  }

  // Buscar todas as cotações como Map
  async getAllRates(): Promise<Map<string, ExchangeRate>> {
    const ratesMap = new Map<string, ExchangeRate>();
    
    try {
      const rates = await this.getBinanceRates();
      
      rates.forEach(rate => {
        ratesMap.set(rate.currency, rate);
      });
      
      this.log('info', `Total de ${ratesMap.size} cotações da Binance carregadas`);
      
    } catch (error) {
      this.log('error', 'Erro ao carregar cotações da Binance:', error);
    }
    
    return ratesMap;
  }

  // Verificar se uma moeda é suportada
  isCurrencySupported(currency: string): boolean {
    const supportedCurrencies = ['BTC', 'TRX', 'USDT', 'USDC'];
    return supportedCurrencies.includes(currency.toUpperCase());
  }

  // Limpar cache
  clearCache(): void {
    this.cache.clear();
    this.log('info', 'Cache da Binance limpo');
  }

  // Obter status da conexão
  async getConnectionStatus(): Promise<{ connected: boolean; latency?: number }> {
    const startTime = Date.now();
    
    try {
      const response = await this.fetchWithTimeout(`${BINANCE_CONFIG.baseUrl}/ping`);
      const latency = Date.now() - startTime;
      
      return {
        connected: response.ok,
        latency: response.ok ? latency : undefined
      };
    } catch (error) {
      return { connected: false };
    }
  }
}

export const binanceRateService = new BinanceRateService();
