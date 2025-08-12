#!/usr/bin/env node

/**
 * Script de teste para as APIs melhoradas
 * Testa Binance, AwesomeAPI, BACEN e CoinGecko
 */

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

class ImprovedAPITester {
  constructor(options = {}) {
    this.timeout = options.timeout || 15000;
    this.verbose = options.verbose || false;
    this.results = {};
  }

  log(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const levels = {
      info: '[INFO]',
      success: '[SUCCESS]',
      warn: '[WARN]',
      error: '[ERROR]'
    };
    
    console.log(`${levels[level]} ${timestamp} ${message}`);
    if (data && this.verbose) {
      console.log(JSON.stringify(data, null, 2));
    }
  }

  async fetchWithTimeout(url, timeout = this.timeout) {
    return new Promise(async (resolve, reject) => {
      const startTime = Date.now();
      
      const timeoutId = setTimeout(() => {
        const latency = Date.now() - startTime;
        reject({ error: 'Timeout', latency });
      }, timeout);

      try {
        const response = await fetch(url, {
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'User-Agent': 'ERP-Test/1.0'
          }
        });
        
        clearTimeout(timeoutId);
        const latency = Date.now() - startTime;
        
        let data;
        const text = await response.text();
        
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          data = text;
        }
        
        resolve({
          status: response.status,
          data,
          latency,
          headers: Object.fromEntries(response.headers.entries())
        });
        
      } catch (error) {
        clearTimeout(timeoutId);
        const latency = Date.now() - startTime;
        reject({ error: error.message, latency });
      }
    });
  }

  async testBinance() {
    this.log('info', '🔄 Testando Binance API (otimizada)...');
    
    try {
      // Teste endpoint otimizado (todos os preços)
      const allPricesResult = await this.fetchWithTimeout(
        'https://api.binance.com/api/v3/ticker/price'
      );
      
      if (allPricesResult.status === 200 && Array.isArray(allPricesResult.data)) {
        const relevantSymbols = allPricesResult.data.filter(item => 
          ['BTCUSDT', 'TRXUSDT'].includes(item.symbol)
        );
        
        this.log('success', `✅ Binance OK - ${allPricesResult.data.length} símbolos, ${relevantSymbols.length} relevantes`);
        
        this.results.binance = {
          status: 'success',
          latency: allPricesResult.latency,
          data: {
            totalSymbols: allPricesResult.data.length,
            relevantSymbols: relevantSymbols.length,
            btcPrice: relevantSymbols.find(s => s.symbol === 'BTCUSDT')?.price
          }
        };
        
      } else {
        throw new Error(`Status: ${allPricesResult.status}`);
      }
      
    } catch (error) {
      this.log('error', '❌ Binance API falhou');
      this.results.binance = {
        status: 'error',
        latency: 0,
        error: error.error || error.message
      };
    }
  }

  async testAwesomeAPI() {
    this.log('info', '🔄 Testando AwesomeAPI (cotações tempo real)...');
    
    try {
      const pairs = ['USD-BRL', 'EUR-BRL', 'GBP-BRL'];
      const result = await this.fetchWithTimeout(
        `https://economia.awesomeapi.com.br/json/last/${pairs.join(',')}`
      );
      
      if (result.status === 200 && result.data) {
        const usdRate = result.data.USDBRL?.bid;
        const eurRate = result.data.EURBRL?.bid;
        const gbpRate = result.data.GBPBRL?.bid;
        
        this.log('success', `✅ AwesomeAPI OK - USD: R$${usdRate}, EUR: R$${eurRate}, GBP: R$${gbpRate}`);
        
        this.results.awesomeapi = {
          status: 'success',
          latency: result.latency,
          data: {
            USD_BRL: parseFloat(usdRate),
            EUR_BRL: parseFloat(eurRate),
            GBP_BRL: parseFloat(gbpRate),
            pairs: Object.keys(result.data).length,
            timestamps: {
              USD: result.data.USDBRL?.timestamp,
              EUR: result.data.EURBRL?.timestamp,
              GBP: result.data.GBPBRL?.timestamp
            }
          }
        };
        
      } else {
        throw new Error(`Status: ${result.status}`);
      }
      
    } catch (error) {
      this.log('error', '❌ AwesomeAPI falhou');
      this.results.awesomeapi = {
        status: 'error',
        latency: 0,
        error: error.error || error.message
      };
    }
  }

  async testBACEN() {
    this.log('info', '🔄 Testando BACEN API (melhorada)...');
    
    const currencies = [
      { code: 'USD', bacenCode: '1', name: 'Dólar' },
      { code: 'EUR', bacenCode: '978', name: 'Euro' }
    ];
    
    let found = false;
    
    for (const currency of currencies) {
      try {
        // Tentar últimos 10 dias úteis
        for (let daysBack = 0; daysBack <= 10 && !found; daysBack++) {
          const date = new Date();
          date.setDate(date.getDate() - daysBack);
          
          // Pular fins de semana
          if (date.getDay() === 0 || date.getDay() === 6) continue;
          
          const dateString = date.toISOString().split('T')[0].replace(/-/g, '');
          
          this.log('info', `Testando ${currency.name} para ${dateString}...`);
          
          const url = `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)?@moeda='${currency.bacenCode}'&@dataCotacao='${dateString}'&$top=1&$format=json`;
          
          try {
            const result = await this.fetchWithTimeout(url, 8000);
            
            if (result.status === 200 && result.data.value && result.data.value.length > 0) {
              const cotacao = result.data.value[0];
              const rate = cotacao.cotacaoVenda || cotacao.cotacaoCompra;
              
              if (rate > 0) {
                this.log('success', `✅ BACEN ${currency.name} OK - Taxa: R$ ${rate} (${dateString})`);
                
                if (!found) {
                  this.results.bacen = {
                    status: 'success',
                    latency: result.latency,
                    data: {
                      currency: currency.code,
                      rate,
                      date: dateString,
                      source: 'BACEN'
                    }
                  };
                  found = true;
                }
              }
            }
          } catch (dateError) {
            // Continue para próxima data
          }
        }
        
        if (found) break;
        
      } catch (error) {
        this.log('warn', `Erro testando ${currency.name}: ${error.error || error.message}`);
      }
    }
    
    if (!found) {
      this.log('error', '❌ BACEN falhou completamente');
      this.results.bacen = {
        status: 'error',
        latency: 0,
        error: 'Nenhuma cotação encontrada nos últimos 10 dias úteis'
      };
    }
  }

  async testCoinGecko() {
    this.log('info', '🔄 Testando CoinGecko API (fallback crypto)...');
    
    try {
      const result = await this.fetchWithTimeout(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,tron,tether&vs_currencies=usd,brl'
      );
      
      if (result.status === 200 && result.data) {
        const btcPrice = result.data.bitcoin?.usd;
        const trxPrice = result.data.tron?.usd;
        const usdtPrice = result.data.tether?.usd;
        
        this.log('success', `✅ CoinGecko OK - BTC: $${btcPrice}, TRX: $${trxPrice}, USDT: $${usdtPrice}`);
        
        this.results.coingecko = {
          status: 'success',
          latency: result.latency,
          data: {
            BTC_USD: btcPrice,
            TRX_USD: trxPrice,
            USDT_USD: usdtPrice,
            bitcoin: result.data.bitcoin,
            tron: result.data.tron,
            tether: result.data.tether
          }
        };
        
      } else {
        throw new Error(`Status: ${result.status}`);
      }
      
    } catch (error) {
      this.log('error', '❌ CoinGecko falhou');
      this.results.coingecko = {
        status: 'error',
        latency: 0,
        error: error.error || error.message
      };
    }
  }

  async testExternalAPIs() {
    this.log('info', '🔄 Testando APIs externas para fallback...');
    
    try {
      const result = await this.fetchWithTimeout(
        'https://api.exchangerate-api.com/v4/latest/USD',
        5000
      );
      
      if (result.status === 200 && result.data && result.data.rates) {
        const brlRate = result.data.rates.BRL;
        const eurRate = 1 / result.data.rates.EUR;
        
        this.log('success', `✅ ExchangeRate-API OK - USD/BRL: ${brlRate}, EUR/USD: ${eurRate.toFixed(4)}`);
        
        this.results.external = {
          status: 'success',
          latency: result.latency,
          data: {
            USD_BRL: brlRate,
            EUR_USD: eurRate,
            totalRates: Object.keys(result.data.rates).length
          }
        };
        
      } else {
        throw new Error(`Status: ${result.status}`);
      }
      
    } catch (error) {
      this.log('error', '❌ APIs externas falharam');
      this.results.external = {
        status: 'error',
        latency: 0,
        error: error.error || error.message
      };
    }
  }

  async testAll() {
    this.log('info', '🚀 Iniciando testes das APIs melhoradas...');
    this.log('info', '');
    
    await Promise.all([
      this.testBinance(),
      this.testAwesomeAPI(),
      this.testCoinGecko(),
      this.testExternalAPIs()
    ]);
    
    // Testar BACEN separadamente (sequencial para evitar rate limits)
    await this.testBACEN();
    
    this.printSummary();
  }

  printSummary() {
    this.log('info', '');
    this.log('info', '============================================================');
    this.log('info', '📊 RESUMO DOS TESTES MELHORADOS');
    this.log('info', '============================================================');
    
    const apis = [
      { key: 'binance', name: 'BINANCE', description: 'Criptomoedas' },
      { key: 'awesomeapi', name: 'AWESOMEAPI', description: 'Moedas tempo real' },
      { key: 'bacen', name: 'BACEN', description: 'Moedas oficiais' },
      { key: 'coingecko', name: 'COINGECKO', description: 'Crypto fallback' },
      { key: 'external', name: 'EXTERNAL', description: 'Fallback dinâmico' }
    ];
    
    let totalLatency = 0;
    let successCount = 0;
    let errorCount = 0;
    
    apis.forEach(api => {
      const result = this.results[api.key];
      if (result) {
        const status = result.status === 'success' ? '✅' : '❌';
        const latency = result.latency > 0 ? `${result.latency}ms` : 'N/A';
        
        this.log('info', `${status} ${api.name.padEnd(12)} | ${latency.padEnd(8)} | ${api.description}`);
        
        if (result.status === 'success') {
          totalLatency += result.latency;
          successCount++;
        } else {
          errorCount++;
          if (result.error) {
            this.log('info', `   └─ Erro: ${result.error}`);
          }
        }
      }
    });
    
    this.log('info', '============================================================');
    this.log('info', `Taxa de Sucesso: ${successCount}/${apis.length} (${(successCount / apis.length * 100).toFixed(1)}%)`);
    
    if (successCount > 0) {
      this.log('info', `Latência Média: ${Math.round(totalLatency / successCount)}ms`);
    }
    
    if (errorCount === 0) {
      this.log('success', '🎉 Todas as APIs estão funcionando perfeitamente!');
    } else if (successCount >= 3) {
      this.log('success', '✅ Sistema resiliente - múltiplas fontes funcionando!');
    } else {
      this.log('warn', '⚠️ Poucas APIs funcionando - verifique configurações.');
    }
    
    // Mostrar melhorias implementadas
    this.log('info', '');
    this.log('info', '🔧 MELHORIAS IMPLEMENTADAS:');
    this.log('info', '• AwesomeAPI: Cotações USD/BRL, EUR/BRL em tempo real');
    this.log('info', '• Fallbacks dinâmicos: APIs externas para valores atualizados');
    this.log('info', '• Cache otimizado: 2 minutos para dados mais frescos');
    this.log('info', '• BACEN melhorado: Busca em dias úteis com retry inteligente');
    this.log('info', '• Rate limiting: Controle automático para evitar bloqueios');
    this.log('info', '• Valores estáticos removidos: Apenas dados em tempo real');
    
    if (this.verbose) {
      this.log('info', '');
      this.log('info', '📋 DADOS DETALHADOS:');
      console.log(JSON.stringify(this.results, null, 2));
    }
  }
}

// Executar os testes
const tester = new ImprovedAPITester({ 
  verbose: process.argv.includes('--verbose') || process.argv.includes('-v') 
});

tester.testAll().catch(error => {
  console.error('Erro crítico nos testes:', error);
  process.exit(1);
});