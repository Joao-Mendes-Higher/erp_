import { EXCHANGERATE_COM_CONFIG, ExchangeRateApiResponse } from '@/types/exchangerate.types';
import { CacheEntry, ExchangeRate, LogLevel } from '@/types/common.types';

class ExchangeRateComService {
  private cache = new Map<string, CacheEntry<Map<string, ExchangeRate>>>();

  private log(level: LogLevel, message: string, data?: any) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [ExchangeRateComService] [${level.toUpperCase()}] ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }

  private async fetchWithTimeout(url: string): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), EXCHANGERATE_COM_CONFIG.timeout);
    try {
      const response = await fetch(url, { signal: controller.signal, headers: { 'Accept': 'application/json' } });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  private convertToStandard(mapUsdToCurrency: Record<string, number>): Map<string, ExchangeRate> {
    const now = new Date();
    const result = new Map<string, ExchangeRate>();

    // Precisamos de USD->BRL para compor rateToBRL das outras
    const usdToBrl = mapUsdToCurrency['BRL'];
    if (!usdToBrl || usdToBrl <= 0) {
      this.log('warn', 'USD->BRL ausente na resposta da ExchangeRate API');
    }

    // Para cada moeda retornada, montamos rateToUSD e rateToBRL
    Object.entries(mapUsdToCurrency).forEach(([currency, usdToCurrency]) => {
      if (!usdToCurrency || usdToCurrency <= 0) return;
      const rateToUSD = 1 / usdToCurrency; // 1 CURRENCY = X USD
      const rateToBRL = usdToBrl ? usdToCurrency * usdToBrl : 0; // 1 CURRENCY = (USD/CURRENCY * USD/BRL) invert? cuidado
      // Correção: api retorna 1 USD = N CURRENCY. Logo 1 CURRENCY = 1/usdToCurrency USD. Para BRL: 1 CURRENCY = (1/usdToCurrency)*USD/BRL
      const correctedRateToBRL = usdToBrl ? (1 / usdToCurrency) * usdToBrl : 0;
      result.set(currency, {
        currency,
        rateToUSD,
        rateToBRL: correctedRateToBRL,
        lastUpdated: now,
        source: 'exchangerate',
      });
    });

    // Garante USD
    if (usdToBrl && usdToBrl > 0) {
      result.set('USD', {
        currency: 'USD',
        rateToUSD: 1,
        rateToBRL: usdToBrl,
        lastUpdated: now,
        source: 'exchangerate',
      });
    }

    return result;
  }

  async getPrioritizedFiatRates(apiKey: string): Promise<Map<string, ExchangeRate>> {
    const cacheKey = 'prioritized_fiats';
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiry > Date.now()) return new Map(cached.data);

    try {
      const url = `${EXCHANGERATE_COM_CONFIG.baseUrl}/${apiKey}/latest/USD`;
      this.log('info', 'Buscando taxas na ExchangeRate API...', { url });
      const resp = await this.fetchWithTimeout(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${resp.statusText}`);
      const data: ExchangeRateApiResponse = await resp.json();
      if (data.result !== 'success' || !data.conversion_rates) throw new Error(`Resposta inválida da ExchangeRate API: ${data.error_type || 'unknown'}`);

      // Filtra apenas moedas priorizadas + BRL (necessária para compor)
      const desired = new Set([...EXCHANGERATE_COM_CONFIG.prioritizedFiats, 'BRL', 'USD']);
      const filtered: Record<string, number> = {};
      Object.entries(data.conversion_rates).forEach(([ccy, rate]) => {
        if (desired.has(ccy)) filtered[ccy] = rate;
      });

      const map = this.convertToStandard(filtered);
      this.cache.set(cacheKey, { data: map, expiry: Date.now() + EXCHANGERATE_COM_CONFIG.cacheDuration });
      this.log('info', `ExchangeRate: ${map.size} cotações convertidas`);
      return map;
    } catch (error) {
      this.log('error', 'Erro na ExchangeRate API', error);
      return new Map();
    }
  }

  clearCache(): void {
    this.cache.clear();
  }
}

export const exchangeRateComService = new ExchangeRateComService();


