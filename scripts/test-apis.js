#!/usr/bin/env node

/**
 * Script de Teste das APIs Binance e BACEN
 * 
 * Como usar:
 * node scripts/test-apis.js [opções]
 * 
 * Opções:
 * --binance    Testar apenas Binance
 * --bacen      Testar apenas BACEN
 * --verbose    Mostrar logs detalhados
 * --timeout    Timeout customizado (em ms)
 */

const https = require('https');
const http = require('http');

class APITester {
  constructor(options = {}) {
    this.timeout = options.timeout || 15000;
    this.verbose = options.verbose || false;
    this.results = {
      binance: { status: 'pending', latency: 0, error: null, data: null },
      bacen: { status: 'pending', latency: 0, error: null, data: null },
      coingecko: { status: 'pending', latency: 0, error: null, data: null }
    };
  }

  log(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const levels = {
      info: '\x1b[36m[INFO]\x1b[0m',
      warn: '\x1b[33m[WARN]\x1b[0m', 
      error: '\x1b[31m[ERROR]\x1b[0m',
      success: '\x1b[32m[SUCCESS]\x1b[0m'
    };
    
    console.log(`${levels[level]} ${timestamp} ${message}`);
    if (data && this.verbose) {
      console.log(JSON.stringify(data, null, 2));
    }
  }

  async fetchWithTimeout(url, timeout = this.timeout) {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      const protocol = url.startsWith('https:') ? https : http;
      
      const req = protocol.get(url, {
        headers: {
          'User-Agent': 'ERP-API-Tester/1.0',
          'Accept': 'application/json'
        }
      }, (res) => {
        let data = '';
        
        res.on('data', chunk => {
          data += chunk;
        });
        
        res.on('end', () => {
          const latency = Date.now() - startTime;
          
          try {
            const parsed = JSON.parse(data);
            resolve({
              status: res.statusCode,
              latency,
              data: parsed,
              raw: data
            });
          } catch (parseError) {
            resolve({
              status: res.statusCode,
              latency,
              data: null,
              raw: data,
              parseError: parseError.message
            });
          }
        });
      });
      
      req.on('error', (error) => {
        const latency = Date.now() - startTime;
        reject({ error: error.message, latency });
      });
      
      req.setTimeout(timeout, () => {
        req.destroy();
        const latency = Date.now() - startTime;
        reject({ error: 'Timeout', latency });
      });
    });
  }

  async testBinance() {
    this.log('info', '🔄 Testando Binance API...');
    
    try {
      // Teste 1: Endpoint otimizado (todos os preços)
      this.log('info', 'Teste 1: Buscando todos os preços...');
      const allPricesResult = await this.fetchWithTimeout(
        'https://api.binance.com/api/v3/ticker/price'
      );
      
      if (allPricesResult.status === 200 && Array.isArray(allPricesResult.data)) {
        const relevantSymbols = allPricesResult.data.filter(item => 
          ['BTCUSDT', 'TRXUSDT'].includes(item.symbol)
        );
        
        this.log('success', `✅ Binance OK - ${allPricesResult.data.length} símbolos encontrados`);
        this.log('info', `Rate Limit Headers: ${JSON.stringify({
          used: allPricesResult.headers?.['x-mbx-used-weight-1m'] || 'N/A',
          remaining: 'Não disponível no teste'
        })}`);
        
        this.results.binance = {
          status: 'success',
          latency: allPricesResult.latency,
          data: {
            totalSymbols: allPricesResult.data.length,
            relevantSymbols,
            samplePrices: allPricesResult.data.slice(0, 5)
          }
        };
        
        if (this.verbose) {
          this.log('info', 'Símbolos relevantes encontrados:', relevantSymbols);
        }
        
      } else {
        throw new Error(`Status: ${allPricesResult.status}, Data invalid`);
      }
      
      // Teste 2: Endpoint específico (para comparação)
      this.log('info', 'Teste 2: Endpoint específico BTCUSDT...');
      const btcResult = await this.fetchWithTimeout(
        'https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT'
      );
      
      if (btcResult.status === 200 && btcResult.data.symbol === 'BTCUSDT') {
        this.log('success', `✅ BTC específico OK - Preço: $${btcResult.data.price}`);
      }
      
    } catch (error) {
      this.log('error', '❌ Binance falhou', error);
      this.results.binance = {
        status: 'error',
        latency: error.latency || 0,
        error: error.error || error.message
      };
    }
  }

  async testBACEN() {
    this.log('info', '🔄 Testando BACEN API...');
    
    const currencies = [
      { code: 'USD', bacenCode: '1', name: 'Dólar' },
      { code: 'EUR', bacenCode: '978', name: 'Euro' }
    ];
    
    for (const currency of currencies) {
      try {
        // Tentar data atual e até 5 dias anteriores
        let found = false;
        
        for (let daysBack = 0; daysBack <= 5 && !found; daysBack++) {
          const date = new Date();
          date.setDate(date.getDate() - daysBack);
          const dateString = date.toISOString().split('T')[0].replace(/-/g, '');
          
          this.log('info', `Testando ${currency.name} para ${dateString}...`);
          
          const url = `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)?@moeda='${currency.bacenCode}'&@dataCotacao='${dateString}'&$top=1&$format=json`;
          
          try {
            const result = await this.fetchWithTimeout(url);
            
            if (result.status === 200 && result.data.value && result.data.value.length > 0) {
              const cotacao = result.data.value[0];
              const rate = cotacao.cotacaoVenda || cotacao.cotacaoCompra;
              
              if (rate > 0) {
                this.log('success', `✅ ${currency.name} OK - Taxa: R$ ${rate} (${dateString})`);
                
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
          } catch (dateError) {
            this.log('warn', `Falha para ${dateString}: ${dateError.error || dateError.message}`);
          }
        }
        
        if (!found) {
          throw new Error(`Nenhuma cotação encontrada para ${currency.name} nos últimos 5 dias`);
        }
        
      } catch (error) {
        this.log('error', `❌ BACEN ${currency.name} falhou`, error);
        this.results.bacen = {
          status: 'error',
          latency: error.latency || 0,
          error: error.error || error.message
        };
      }
    }
  }

  async testCoinGecko() {
    this.log('info', '🔄 Testando CoinGecko API (fallback)...');
    
    try {
      const result = await this.fetchWithTimeout(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,tron,tether&vs_currencies=usd,brl'
      );
      
      if (result.status === 200 && result.data.bitcoin) {
        this.log('success', `✅ CoinGecko OK - BTC: $${result.data.bitcoin.usd}`);
        
        this.results.coingecko = {
          status: 'success',
          latency: result.latency,
          data: result.data
        };
        
        if (this.verbose) {
          this.log('info', 'Dados CoinGecko:', result.data);
        }
        
      } else {
        throw new Error(`Status: ${result.status}, Data invalid`);
      }
      
    } catch (error) {
      this.log('error', '❌ CoinGecko falhou', error);
      this.results.coingecko = {
        status: 'error',
        latency: error.latency || 0,
        error: error.error || error.message
      };
    }
  }

  async runTests(options = {}) {
    this.log('info', '🚀 Iniciando testes das APIs...');
    this.log('info', `Timeout configurado: ${this.timeout}ms`);
    
    const tests = [];
    
    if (!options.onlyBACEN) {
      tests.push(this.testBinance());
      tests.push(this.testCoinGecko());
    }
    
    if (!options.onlyBinance) {
      tests.push(this.testBACEN());
    }
    
    await Promise.all(tests);
    
    this.printSummary();
  }

  printSummary() {
    console.log('\n' + '='.repeat(60));
    this.log('info', '📊 RESUMO DOS TESTES');
    console.log('='.repeat(60));
    
    Object.entries(this.results).forEach(([api, result]) => {
      const status = result.status === 'success' ? '✅' : result.status === 'error' ? '❌' : '⏳';
      const latency = result.latency ? `${result.latency}ms` : 'N/A';
      
      console.log(`${status} ${api.toUpperCase().padEnd(10)} | Latência: ${latency.padEnd(8)} | Status: ${result.status}`);
      
      if (result.error) {
        console.log(`   └─ Erro: ${result.error}`);
      }
    });
    
    console.log('\n' + '='.repeat(60));
    
    // Estatísticas gerais
    const successful = Object.values(this.results).filter(r => r.status === 'success').length;
    const total = Object.values(this.results).filter(r => r.status !== 'pending').length;
    const avgLatency = Object.values(this.results)
      .filter(r => r.latency > 0)
      .reduce((sum, r) => sum + r.latency, 0) / 
      Object.values(this.results).filter(r => r.latency > 0).length;
    
    this.log('info', `Taxa de Sucesso: ${successful}/${total} (${((successful/total)*100).toFixed(1)}%)`);
    this.log('info', `Latência Média: ${avgLatency.toFixed(0)}ms`);
    
    if (successful === total) {
      this.log('success', '🎉 Todas as APIs estão funcionando!');
    } else {
      this.log('warn', '⚠️ Algumas APIs falharam. Verifique os logs acima.');
    }
  }
}

// Processar argumentos da linha de comando
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    onlyBinance: args.includes('--binance'),
    onlyBACEN: args.includes('--bacen'),
    verbose: args.includes('--verbose'),
    timeout: 15000
  };
  
  const timeoutIndex = args.indexOf('--timeout');
  if (timeoutIndex !== -1 && args[timeoutIndex + 1]) {
    options.timeout = parseInt(args[timeoutIndex + 1]) || 15000;
  }
  
  return options;
}

// Executar testes
async function main() {
  const options = parseArgs();
  
  if (process.argv.includes('--help')) {
    console.log(`
📡 Testador de APIs Binance e BACEN

Uso: node scripts/test-apis.js [opções]

Opções:
  --binance     Testar apenas Binance API
  --bacen       Testar apenas BACEN API  
  --verbose     Mostrar logs detalhados
  --timeout N   Timeout personalizado em ms (padrão: 15000)
  --help        Mostrar esta ajuda

Exemplos:
  node scripts/test-apis.js                    # Testar todas as APIs
  node scripts/test-apis.js --binance          # Apenas Binance
  node scripts/test-apis.js --verbose          # Com logs detalhados
  node scripts/test-apis.js --timeout 30000    # Timeout de 30 segundos
`);
    return;
  }
  
  const tester = new APITester(options);
  
  try {
    await tester.runTests(options);
  } catch (error) {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  }
}

// Executar apenas se chamado diretamente
if (require.main === module) {
  main();
}

module.exports = { APITester }; 