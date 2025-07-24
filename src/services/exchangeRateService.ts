export interface ExchangeRate {
  currency: string;
  rateToUSD: number;
  rateToBRL: number;
  lastUpdated: Date;
  source: 'binance' | 'bacen' | 'coingecko' | 'fallback';
}

interface BinanceResponse {
  symbol: string;
  price: string;
}

interface BacenResponse {
  value: Array<{
    cotacaoCompra?: number;
    cotacaoVenda?: number;
    dataHoraCotacao: string;
  }>;
}

class ExchangeRateService {
  private cache = new Map<string, { rate: ExchangeRate; expiry: number }>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutos
  private readonly REQUEST_TIMEOUT = 10000; // 10 segundos
  private lastRequestTime = 0;
  private readonly MIN_REQUEST_INTERVAL = 2000; // 2 segundos entre requisições

  // Função helper para adicionar timeout às requisições
  private async fetchWithTimeout(url: string, timeoutMs: number = this.REQUEST_TIMEOUT): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    
    try {
      const response = await fetch(url, { 
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  // API alternativa para criptomoedas (CoinGecko - sem CORS)
  async getCryptoRates(): Promise<ExchangeRate[]> {
    try {
      // Tentativa 1: Binance (original)
      const binanceRates = await this.tryBinanceAPI();
      if (binanceRates.length > 1) { // Se trouxe mais que só USDT
        console.log('✅ Binance API funcionando');
        return binanceRates;
      }

      // Tentativa 2: CoinGecko API (fallback)
      console.log('⚠️ Binance falhou, tentando CoinGecko...');
      return await this.tryCoinGeckoAPI();
      
    } catch (error) {
      console.error('Erro geral ao buscar cotações crypto:', error);
      return this.getCryptoFallbackRates();
    }
  }

  private async tryBinanceAPI(): Promise<ExchangeRate[]> {
    try {
      const symbols = ['BTCUSDT', 'TRXUSDT'];
      const promises = symbols.map(async symbol => {
        try {
          const response = await this.fetchWithTimeout(`https://api.binance.com/api/v3/ticker/price?symbol=${symbol}`);
          
          if (!response.ok) {
            console.warn(`Binance ${symbol} HTTP ${response.status}`);
            return null;
          }
          
          const text = await response.text();
          if (!text.trim().startsWith('{')) {
            console.warn(`Binance ${symbol} resposta inválida`);
            return null;
          }
          
          const parsed = JSON.parse(text);
          console.log(`Binance ${symbol} sucesso:`, parsed);
          return parsed;
        } catch (error) {
          console.error(`Binance ${symbol} erro:`, error);
          return null;
        }
      });

      const responses = await Promise.all(promises);
      const validResponses = responses.filter(r => r !== null) as BinanceResponse[];
      
      if (validResponses.length === 0) {
        throw new Error('Nenhuma resposta válida da Binance');
      }

      const usdToBrlRate = await this.getUSDToBRLRate();
      const rates: ExchangeRate[] = [];

      // USDT
      rates.push({
        currency: 'USDT',
        rateToUSD: 1,
        rateToBRL: usdToBrlRate,
        lastUpdated: new Date(),
        source: 'binance'
      });

      // BTC
      const btcResponse = validResponses.find(r => r.symbol === 'BTCUSDT');
      if (btcResponse) {
        const btcPriceUSD = parseFloat(btcResponse.price);
        rates.push({
          currency: 'BTC',
          rateToUSD: btcPriceUSD,
          rateToBRL: btcPriceUSD * usdToBrlRate,
          lastUpdated: new Date(),
          source: 'binance'
        });
      }

      // TRX
      const trxResponse = validResponses.find(r => r.symbol === 'TRXUSDT');
      if (trxResponse) {
        const trxPriceUSD = parseFloat(trxResponse.price);
        rates.push({
          currency: 'TRX',
          rateToUSD: trxPriceUSD,
          rateToBRL: trxPriceUSD * usdToBrlRate,
          lastUpdated: new Date(),
          source: 'binance'
        });
      }

      return rates;
    } catch (error) {
      console.warn('Binance API falhou:', error);
      return [];
    }
  }

  private async tryCoinGeckoAPI(): Promise<ExchangeRate[]> {
    try {
      // CoinGecko API pública (sem CORS)
      const response = await this.fetchWithTimeout(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,tron,tether&vs_currencies=usd,brl'
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const text = await response.text();
      if (!text.trim().startsWith('{')) {
        throw new Error('Resposta não é JSON válido');
      }

      const data = JSON.parse(text);
      console.log('✅ CoinGecko resposta:', data);

      const rates: ExchangeRate[] = [];

      // USDT
      if (data.tether) {
        rates.push({
          currency: 'USDT',
          rateToUSD: data.tether.usd || 1,
          rateToBRL: data.tether.brl || (await this.getUSDToBRLRate()),
          lastUpdated: new Date(),
          source: 'coingecko'
        });
      }

      // BTC
      if (data.bitcoin) {
        rates.push({
          currency: 'BTC',
          rateToUSD: data.bitcoin.usd,
          rateToBRL: data.bitcoin.brl,
          lastUpdated: new Date(),
          source: 'coingecko'
        });
      }

      // TRX
      if (data.tron) {
        rates.push({
          currency: 'TRX',
          rateToUSD: data.tron.usd,
          rateToBRL: data.tron.brl,
          lastUpdated: new Date(),
          source: 'coingecko'
        });
      }

      console.log('✅ CoinGecko rates geradas:', rates);
      return rates;

    } catch (error) {
      console.error('CoinGecko API falhou:', error);
      return this.getCryptoFallbackRates();
    }
  }

  private getCryptoFallbackRates(): ExchangeRate[] {
    console.log('⚠️ Usando cotações crypto de fallback');
    const usdToBrlRate = 5.20; // Fallback USD/BRL
    
    return [
      {
        currency: 'USDT',
        rateToUSD: 1,
        rateToBRL: usdToBrlRate,
        lastUpdated: new Date(),
        source: 'fallback'
      },
      {
        currency: 'BTC',
        rateToUSD: 119000, // Aprox. atual (baseado na imagem do usuário)
        rateToBRL: 119000 * usdToBrlRate,
        lastUpdated: new Date(),
        source: 'fallback'
      },
      {
        currency: 'TRX',
        rateToUSD: 0.25, // Aprox. atual
        rateToBRL: 0.25 * usdToBrlRate,
        lastUpdated: new Date(),
        source: 'fallback'
      }
    ];
  }

  // BACEN API para moedas tradicionais
  async getBacenRates(): Promise<ExchangeRate[]> {
    try {
      const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
      
      const currencies = [
        { code: 'USD', bacenCode: '1' },
        { code: 'EUR', bacenCode: '978' },
        { code: 'AED', bacenCode: '784' }
      ];

      const rates: ExchangeRate[] = [];
      const tempRates = new Map<string, number>();

      // Primeiro, busca todas as cotações
      for (const currency of currencies) {
        try {
          const url = `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)?@moeda='${currency.bacenCode}'&@dataCotacao='${today}'&$top=1&$format=json`;
          
          const response = await this.fetchWithTimeout(url);
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          const text = await response.text();
          
          // Verifica se a resposta é JSON válido
          if (!text.trim().startsWith('{')) {
            console.warn(`BACEN retornou conteúdo não-JSON para ${currency.code}:`, text.substring(0, 100));
            continue;
          }
          
          const data: BacenResponse = JSON.parse(text);

          if (data.value && data.value.length > 0) {
            const cotacao = data.value[0];
            const rate = cotacao.cotacaoVenda || cotacao.cotacaoCompra || 0;

            if (rate > 0) {
              tempRates.set(currency.code, rate);
            }
          }
        } catch (error) {
          console.error(`Erro ao buscar cotação ${currency.code}:`, error);
          // Continua com as outras moedas
        }
      }

      // Agora calcula as taxas corretas
      const usdToBrlRate = tempRates.get('USD') || 5.20; // Taxa USD/BRL como referência

      tempRates.forEach((rateToBRL, currency) => {
        let rateToUSD: number;
        
        if (currency === 'USD') {
          rateToUSD = 1; // USD é a base
        } else {
          // Para outras moedas: EUR/USD = (EUR/BRL) / (USD/BRL)
          rateToUSD = rateToBRL / usdToBrlRate;
        }

        rates.push({
          currency,
          rateToUSD,
          rateToBRL,
          lastUpdated: new Date(),
          source: 'bacen'
        });
      });

      return rates;
    } catch (error) {
      console.error('Erro ao buscar cotações do BACEN:', error);
      return []; // Retorna array vazio em vez de throw
    }
  }

  async getUSDToBRLRate(): Promise<number> {
    try {
      const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
      const url = `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)?@moeda='1'&@dataCotacao='${today}'&$top=1&$format=json`;
      
      const response = await this.fetchWithTimeout(url);
      
      if (!response.ok) {
        console.warn(`BACEN USD/BRL HTTP ${response.status}`);
        return 5.20;
      }
      
      const text = await response.text();
      
      // Verifica se a resposta é JSON válido
      if (!text.trim().startsWith('{')) {
        console.warn('BACEN USD/BRL retornou conteúdo não-JSON:', text.substring(0, 100));
        return 5.20;
      }
      
      const data: BacenResponse = JSON.parse(text);

      if (data.value && data.value.length > 0) {
        const cotacao = data.value[0];
        const rate = cotacao.cotacaoVenda || cotacao.cotacaoCompra;
        return rate && rate > 0 ? rate : 5.20;
      }

      return 5.20; // fallback
    } catch (error) {
      console.error('Erro ao buscar cotação USD/BRL:', error);
      return 5.20; // fallback
    }
  }

  // Função principal para obter todas as cotações
  async getAllRates(): Promise<Map<string, ExchangeRate>> {
    const now = Date.now();
    
    // Debounce: evita requisições muito frequentes
    if (now - this.lastRequestTime < this.MIN_REQUEST_INTERVAL) {
      return this.getCachedRates();
    }
    
    this.lastRequestTime = now;
    const ratesMap = new Map<string, ExchangeRate>();

    try {
      // Busca cotações em paralelo
      const [cryptoRates, bacenRates] = await Promise.all([
        this.getCryptoRates().catch(() => []),
        this.getBacenRates().catch(() => [])
      ]);

      // Adiciona todas as cotações no mapa
      [...cryptoRates, ...bacenRates].forEach(rate => {
        ratesMap.set(rate.currency, rate);
        // Cache a cotação
        this.cache.set(rate.currency, {
          rate,
          expiry: Date.now() + this.CACHE_DURATION
        });
      });

    } catch (error) {
      console.error('Erro ao buscar cotações:', error);
    }

    return ratesMap;
  }

  // Retorna cotações do cache se disponíveis
  private getCachedRates(): Map<string, ExchangeRate> {
    const ratesMap = new Map<string, ExchangeRate>();
    const now = Date.now();
    
    this.cache.forEach((cached, currency) => {
      if (cached.expiry > now) {
        ratesMap.set(currency, cached.rate);
      }
    });
    
    return ratesMap;
  }

  // Busca cotação específica com cache
  async getRate(currency: string): Promise<ExchangeRate | null> {
    // Verifica cache primeiro
    const cached = this.cache.get(currency);
    if (cached && cached.expiry > Date.now()) {
      return cached.rate;
    }

    try {
      const rates = await this.getAllRates();
      return rates.get(currency) || null;
    } catch (error) {
      console.error(`Erro ao buscar cotação para ${currency}:`, error);
      return null;
    }
  }

  // Valores fallback quando APIs falham
  getFallbackRates(): Map<string, ExchangeRate> {
    const fallbackRates = new Map<string, ExchangeRate>();
    
    const usdToBrlRate = 5.20;
    const rates = [
      { currency: 'USD', rateToUSD: 1, rateToBRL: usdToBrlRate },
      { currency: 'USDT', rateToUSD: 1, rateToBRL: usdToBrlRate },
      { currency: 'BTC', rateToUSD: 95000, rateToBRL: 95000 * usdToBrlRate }, // ~$95k por BTC
      { currency: 'TRX', rateToUSD: 0.22, rateToBRL: 0.22 * usdToBrlRate }, // ~$0.22 por TRX
      { currency: 'EUR', rateToUSD: 1.09, rateToBRL: 1.09 * usdToBrlRate },
      { currency: 'AED', rateToUSD: 0.27, rateToBRL: 0.27 * usdToBrlRate }
    ];

    rates.forEach(rate => {
      fallbackRates.set(rate.currency, {
        ...rate,
        lastUpdated: new Date(),
        source: 'binance'
      });
    });

    return fallbackRates;
  }
}

export const exchangeRateService = new ExchangeRateService(); 