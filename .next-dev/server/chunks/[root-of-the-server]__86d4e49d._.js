module.exports = {

"[project]/.next-internal/server/app/api/rates/route/actions.js [app-rsc] (server actions loader, ecmascript)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
}}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}}),
"[externals]/@opentelemetry/api [external] (@opentelemetry/api, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("@opentelemetry/api", () => require("@opentelemetry/api"));

module.exports = mod;
}}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}}),
"[project]/src/types/binance.types.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
// Tipos específicos da API da Binance
__turbopack_context__.s({
    "BINANCE_CONFIG": (()=>BINANCE_CONFIG),
    "BINANCE_SYMBOLS": (()=>BINANCE_SYMBOLS)
});
const BINANCE_CONFIG = {
    baseUrl: 'https://api.binance.com/api/v3',
    timeout: 8000,
    cacheDuration: 10 * 1000 // 10 segundos (quase em tempo real para o formulário)
};
const BINANCE_SYMBOLS = {
    BTC_USDT: 'BTCUSDT',
    TRX_USDT: 'TRXUSDT',
    ETH_USDT: 'ETHUSDT',
    USDC_USDT: 'USDCUSDT',
    USDT_BRL: 'USDTBRL'
};
}}),
"[project]/src/services/binanceService.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "binanceRateService": (()=>binanceRateService)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$binance$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/types/binance.types.ts [app-route] (ecmascript)");
;
class BinanceRateService {
    cache = new Map();
    // Log com níveis
    log(level, message, data) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] [BinanceRateService] [${level.toUpperCase()}] ${message}`, data ? JSON.stringify(data, null, 2) : '');
    }
    // Fetch com timeout personalizado
    async fetchWithTimeout(url) {
        const controller = new AbortController();
        const timeoutId = setTimeout(()=>controller.abort(), __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$binance$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BINANCE_CONFIG"].timeout);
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
    async getBinanceRates() {
        // Verificar cache primeiro
        const cached = this.cache.get('all_rates');
        if (cached && cached.expiry > Date.now()) {
            return cached.data;
        }
        try {
            this.log('info', 'Buscando cotações da Binance...');
            const url = `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$binance$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BINANCE_CONFIG"].baseUrl}/ticker/price`;
            const response = await this.fetchWithTimeout(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const apiData = await response.json();
            // Encontrar os símbolos que precisamos
            const btcUsdt = apiData.find((item)=>item.symbol === __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$binance$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BINANCE_SYMBOLS"].BTC_USDT);
            const trxUsdt = apiData.find((item)=>item.symbol === __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$binance$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BINANCE_SYMBOLS"].TRX_USDT);
            const ethUsdt = apiData.find((item)=>item.symbol === __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$binance$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BINANCE_SYMBOLS"].ETH_USDT);
            const usdcUsdt = apiData.find((item)=>item.symbol === __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$binance$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BINANCE_SYMBOLS"].USDC_USDT);
            const usdtBrl = apiData.find((item)=>item.symbol === __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$binance$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BINANCE_SYMBOLS"].USDT_BRL);
            const rates = this.convertToStandardFormat(btcUsdt, trxUsdt, ethUsdt, usdcUsdt, usdtBrl);
            // Cachear resultado
            this.cache.set('all_rates', {
                data: rates,
                expiry: Date.now() + __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$binance$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BINANCE_CONFIG"].cacheDuration
            });
            this.log('info', `Binance: ${rates.length} cotações obtidas com sucesso`);
            return rates;
        } catch (error) {
            this.log('error', 'Erro na API da Binance:', error instanceof Error ? error.message : String(error));
            throw error;
        }
    }
    // Converter dados da Binance para formato padrão
    convertToStandardFormat(btcUsdt, trxUsdt, ethUsdt, usdcUsdt, usdtBrl) {
        const rates = [];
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
            source: 'binance'
        };
        rates.push({
            currency: 'USDT',
            ...baseRate
        });
        rates.push({
            currency: 'USD',
            ...baseRate
        });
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
        return rates;
    }
    // Buscar cotação específica
    async getRate(currency) {
        try {
            const allRates = await this.getBinanceRates();
            return allRates.find((rate)=>rate.currency === currency) || null;
        } catch (error) {
            this.log('error', `Erro ao buscar cotação ${currency} na Binance:`, error);
            return null;
        }
    }
    // Buscar todas as cotações como Map
    async getAllRates() {
        const ratesMap = new Map();
        try {
            const rates = await this.getBinanceRates();
            rates.forEach((rate)=>{
                ratesMap.set(rate.currency, rate);
            });
            this.log('info', `Total de ${ratesMap.size} cotações da Binance carregadas`);
        } catch (error) {
            this.log('error', 'Erro ao carregar cotações da Binance:', error);
        }
        return ratesMap;
    }
    // Verificar se uma moeda é suportada
    isCurrencySupported(currency) {
        const supportedCurrencies = [
            'BTC',
            'TRX',
            'USDT'
        ];
        return supportedCurrencies.includes(currency.toUpperCase());
    }
    // Limpar cache
    clearCache() {
        this.cache.clear();
        this.log('info', 'Cache da Binance limpo');
    }
    // Obter status da conexão
    async getConnectionStatus() {
        const startTime = Date.now();
        try {
            const response = await this.fetchWithTimeout(`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$binance$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BINANCE_CONFIG"].baseUrl}/ping`);
            const latency = Date.now() - startTime;
            return {
                connected: response.ok,
                latency: response.ok ? latency : undefined
            };
        } catch (error) {
            return {
                connected: false
            };
        }
    }
}
const binanceRateService = new BinanceRateService();
}}),
"[project]/src/types/bacen.types.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
// Tipos específicos da API do Bacen
__turbopack_context__.s({
    "BACEN_CONFIG": (()=>BACEN_CONFIG),
    "BACEN_CURRENCIES": (()=>BACEN_CURRENCIES)
});
const BACEN_CONFIG = {
    baseUrl: 'https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata',
    timeout: 15000,
    cacheDuration: 30 * 60 * 1000 // 30 minutos (dados oficiais mudam menos)
};
const BACEN_CURRENCIES = {
    USD: 'USD',
    EUR: 'EUR',
    AED: 'AED',
    GBP: 'GBP',
    CHF: 'CHF',
    CAD: 'CAD'
};
}}),
"[project]/src/services/bacenService.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "bacenRateService": (()=>bacenRateService)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$bacen$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/types/bacen.types.ts [app-route] (ecmascript)");
;
class BacenRateService {
    cache = new Map();
    // Log com níveis
    log(level, message, data) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] [BacenRateService] [${level.toUpperCase()}] ${message}`, data ? JSON.stringify(data, null, 2) : '');
    }
    // Fetch com timeout personalizado
    async fetchWithTimeout(url) {
        const controller = new AbortController();
        const timeoutId = setTimeout(()=>controller.abort(), __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$bacen$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BACEN_CONFIG"].timeout);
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
    formatDateForBacen(date) {
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const year = date.getFullYear();
        return `${month}-${day}-${year}`;
    }
    // Buscar cotação do Bacen
    async getBacenRate(currency) {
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
            const currencyCode = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$bacen$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BACEN_CURRENCIES"][currency];
            // URL da API do Bacen
            const url = `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$bacen$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BACEN_CONFIG"].baseUrl}/CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)?@moeda='${currencyCode}'&@dataCotacao='${formattedDate}'&$top=1&$orderby=dataHoraCotacao%20desc&$format=json`;
            this.log('debug', `URL da requisição: ${url}`);
            const response = await this.fetchWithTimeout(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const apiData = await response.json();
            if (!apiData.value || apiData.value.length === 0) {
                this.log('warn', `Nenhuma cotação encontrada para ${currency} em ${formattedDate}. Tentando período recente...`);
                // Fallback: buscar a última cotação disponível dos últimos 7 dias
                const endDate = today;
                const startDate = new Date(today);
                startDate.setDate(today.getDate() - 7);
                const formattedStart = this.formatDateForBacen(startDate);
                const formattedEnd = this.formatDateForBacen(endDate);
                const periodUrl = `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$bacen$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BACEN_CONFIG"].baseUrl}/CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@dataInicial,dataFinalCotacao=@dataFinal)?@moeda='${currencyCode}'&@dataInicial='${formattedStart}'&@dataFinalCotacao='${formattedEnd}'&$top=1&$orderby=dataHoraCotacao%20desc&$format=json`;
                this.log('debug', `URL período: ${periodUrl}`);
                const periodResp = await this.fetchWithTimeout(periodUrl);
                if (!periodResp.ok) {
                    throw new Error(`HTTP ${periodResp.status}: ${periodResp.statusText}`);
                }
                const periodData = await periodResp.json();
                if (!periodData.value || periodData.value.length === 0) {
                    this.log('warn', `Sem cotações no período para ${currency}`);
                    return null;
                }
                const latestQuote = periodData.value[0];
                const bacenData = {
                    purchaseQuote: latestQuote.cotacaoCompra,
                    salesQuote: latestQuote.cotacaoVenda,
                    date: latestQuote.dataHoraCotacao
                };
                // Cachear resultado
                this.cache.set(cacheKey, {
                    data: bacenData,
                    expiry: Date.now() + __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$bacen$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BACEN_CONFIG"].cacheDuration
                });
                this.log('info', `Cotação (período) ${currency} obtida: Compra R$${bacenData.purchaseQuote} | Venda R$${bacenData.salesQuote}`);
                return bacenData;
            }
            const latestQuote = apiData.value[0]; // Pega a cotação mais recente
            const bacenData = {
                purchaseQuote: latestQuote.cotacaoCompra,
                salesQuote: latestQuote.cotacaoVenda,
                date: latestQuote.dataHoraCotacao
            };
            // Cachear resultado
            this.cache.set(cacheKey, {
                data: bacenData,
                expiry: Date.now() + __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$bacen$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BACEN_CONFIG"].cacheDuration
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
                const currencyCode = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$bacen$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BACEN_CURRENCIES"][currency];
                const periodUrl = `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$bacen$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BACEN_CONFIG"].baseUrl}/CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@dataInicial,dataFinalCotacao=@dataFinal)?@moeda='${currencyCode}'&@dataInicial='${formattedStart}'&@dataFinalCotacao='${formattedEnd}'&$top=1&$orderby=dataHoraCotacao%20desc&$format=json`;
                this.log('debug', `Tentando fallback (período) após erro: ${periodUrl}`);
                const periodResp = await this.fetchWithTimeout(periodUrl);
                if (!periodResp.ok) {
                    throw new Error(`HTTP ${periodResp.status}: ${periodResp.statusText}`);
                }
                const periodData = await periodResp.json();
                if (!periodData.value || periodData.value.length === 0) {
                    this.log('warn', `Sem cotações no período para ${currency} (fallback após erro)`);
                    return null;
                }
                const latestQuote = periodData.value[0];
                const bacenData = {
                    purchaseQuote: latestQuote.cotacaoCompra,
                    salesQuote: latestQuote.cotacaoVenda,
                    date: latestQuote.dataHoraCotacao
                };
                // Cachear resultado
                this.cache.set(cacheKey, {
                    data: bacenData,
                    expiry: Date.now() + __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$bacen$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BACEN_CONFIG"].cacheDuration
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
    convertToStandardFormat(currency, bacenData) {
        return {
            currency: currency,
            rateToUSD: 1,
            rateToBRL: bacenData.salesQuote,
            lastUpdated: new Date(bacenData.date),
            source: 'bacen',
            purchaseRate: bacenData.purchaseQuote,
            salesRate: bacenData.salesQuote
        };
    }
    // Buscar todas as moedas suportadas
    async getAllRates() {
        const ratesMap = new Map();
        const currencies = Object.keys(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$bacen$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["BACEN_CURRENCIES"]);
        // Buscar todas as cotações em paralelo
        const promises = currencies.map(async (currency)=>{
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
    clearCache() {
        this.cache.clear();
        this.log('info', 'Cache do Bacen limpo');
    }
}
const bacenRateService = new BacenRateService();
}}),
"[project]/src/types/exchangerate.types.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
// Tipos e configuração para ExchangeRate API (exchangerate-api.com)
__turbopack_context__.s({
    "EXCHANGERATE_COM_CONFIG": (()=>EXCHANGERATE_COM_CONFIG)
});
const EXCHANGERATE_COM_CONFIG = {
    baseUrl: 'https://v6.exchangerate-api.com/v6',
    timeout: 15000,
    cacheDuration: 60 * 1000,
    prioritizedFiats: [
        'EUR',
        'AED',
        'CNY',
        'MXN',
        'CLP'
    ]
};
}}),
"[project]/src/services/exchangeRateComService.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "exchangeRateComService": (()=>exchangeRateComService)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$exchangerate$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/types/exchangerate.types.ts [app-route] (ecmascript)");
;
class ExchangeRateComService {
    cache = new Map();
    log(level, message, data) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] [ExchangeRateComService] [${level.toUpperCase()}] ${message}`, data ? JSON.stringify(data, null, 2) : '');
    }
    async fetchWithTimeout(url) {
        const controller = new AbortController();
        const timeoutId = setTimeout(()=>controller.abort(), __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$exchangerate$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["EXCHANGERATE_COM_CONFIG"].timeout);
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
    convertToStandard(mapUsdToCurrency) {
        const now = new Date();
        const result = new Map();
        // Precisamos de USD->BRL para compor rateToBRL das outras
        const usdToBrl = mapUsdToCurrency['BRL'];
        if (!usdToBrl || usdToBrl <= 0) {
            this.log('warn', 'USD->BRL ausente na resposta da ExchangeRate API');
        }
        // Para cada moeda retornada, montamos rateToUSD e rateToBRL
        Object.entries(mapUsdToCurrency).forEach(([currency, usdToCurrency])=>{
            if (!usdToCurrency || usdToCurrency <= 0) return;
            const rateToUSD = 1 / usdToCurrency; // 1 CURRENCY = X USD
            const rateToBRL = usdToBrl ? usdToCurrency * usdToBrl : 0; // 1 CURRENCY = (USD/CURRENCY * USD/BRL) invert? cuidado
            // Correção: api retorna 1 USD = N CURRENCY. Logo 1 CURRENCY = 1/usdToCurrency USD. Para BRL: 1 CURRENCY = (1/usdToCurrency)*USD/BRL
            const correctedRateToBRL = usdToBrl ? 1 / usdToCurrency * usdToBrl : 0;
            result.set(currency, {
                currency,
                rateToUSD,
                rateToBRL: correctedRateToBRL,
                lastUpdated: now,
                source: 'exchangerate'
            });
        });
        // Garante USD
        if (usdToBrl && usdToBrl > 0) {
            result.set('USD', {
                currency: 'USD',
                rateToUSD: 1,
                rateToBRL: usdToBrl,
                lastUpdated: now,
                source: 'exchangerate'
            });
        }
        return result;
    }
    async getPrioritizedFiatRates(apiKey) {
        const cacheKey = 'prioritized_fiats';
        const cached = this.cache.get(cacheKey);
        if (cached && cached.expiry > Date.now()) return new Map(cached.data);
        try {
            const url = `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$exchangerate$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["EXCHANGERATE_COM_CONFIG"].baseUrl}/${apiKey}/latest/USD`;
            this.log('info', 'Buscando taxas na ExchangeRate API...', {
                url
            });
            const resp = await this.fetchWithTimeout(url);
            if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${resp.statusText}`);
            const data = await resp.json();
            if (data.result !== 'success' || !data.conversion_rates) throw new Error(`Resposta inválida da ExchangeRate API: ${data.error_type || 'unknown'}`);
            // Filtra apenas moedas priorizadas + BRL (necessária para compor)
            const desired = new Set([
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$exchangerate$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["EXCHANGERATE_COM_CONFIG"].prioritizedFiats,
                'BRL',
                'USD'
            ]);
            const filtered = {};
            Object.entries(data.conversion_rates).forEach(([ccy, rate])=>{
                if (desired.has(ccy)) filtered[ccy] = rate;
            });
            const map = this.convertToStandard(filtered);
            this.cache.set(cacheKey, {
                data: map,
                expiry: Date.now() + __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$exchangerate$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["EXCHANGERATE_COM_CONFIG"].cacheDuration
            });
            this.log('info', `ExchangeRate: ${map.size} cotações convertidas`);
            return map;
        } catch (error) {
            this.log('error', 'Erro na ExchangeRate API', error);
            return new Map();
        }
    }
    clearCache() {
        this.cache.clear();
    }
}
const exchangeRateComService = new ExchangeRateComService();
}}),
"[project]/src/services/unifiedExchangeService.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "unifiedExchangeService": (()=>unifiedExchangeService)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$binanceService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/binanceService.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$bacenService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/bacenService.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$exchangeRateComService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/exchangeRateComService.ts [app-route] (ecmascript)");
;
;
;
class UnifiedExchangeService {
    config = {
        defaultStrategy: 'binance_first',
        enableFallback: true,
        fallbackTimeout: 30000 // 30 segundos
    };
    // Chave ExchangeRate API (considere mover para variável de ambiente segura em produção)
    exchangeRateApiKey = process.env.NEXT_PUBLIC_EXCHANGERATE_API_KEY || '448b8cafc29e9b31071334a4';
    // Cache simples em memória por estratégia para reduzir chamadas repetidas
    // TTL curto para Binance e combinado
    allRatesCache = new Map();
    // Log centralizado
    log(level, message, data) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] [UnifiedExchangeService] [${level.toUpperCase()}] ${message}`, data ? JSON.stringify(data, null, 2) : '');
    }
    // Normaliza cotações fiduciárias do Bacen para base USD
    // Define USD.rateToUSD = 1 e, para outras moedas fiduciárias do Bacen,
    // calcula rateToUSD = rateToBRL / USD.rateToBRL
    normalizeFiatRatesWithUsdBase(allRates) {
        const usdRate = allRates.get('USD');
        if (!usdRate || usdRate.rateToBRL <= 0) {
            return;
        }
        // Garante que USD tenha base correta
        usdRate.rateToUSD = 1;
        allRates.set('USD', usdRate);
        // Ajusta demais moedas fiduciárias vindas do Bacen
        allRates.forEach((rate, currency)=>{
            const isFiatFromBacen = rate.source === 'bacen' && currency !== 'USD';
            if (isFiatFromBacen) {
                rate.rateToUSD = rate.rateToBRL / usdRate.rateToBRL;
                allRates.set(currency, rate);
            }
        });
    }
    // Fallback rates - valores de emergência
    getFallbackRates() {
        this.log('warn', 'Usando cotações de fallback');
        const fallbackRates = new Map();
        const usdToBrlRate = 5.5;
        const now = new Date();
        const rates = [
            {
                currency: 'USDT',
                rateToUSD: 1,
                rateToBRL: usdToBrlRate
            },
            {
                currency: 'BTC',
                rateToUSD: 100000,
                rateToBRL: 100000 * usdToBrlRate
            },
            {
                currency: 'TRX',
                rateToUSD: 0.25,
                rateToBRL: 0.25 * usdToBrlRate
            },
            {
                currency: 'USD',
                rateToUSD: 1,
                rateToBRL: usdToBrlRate
            },
            {
                currency: 'EUR',
                rateToUSD: 1.05,
                rateToBRL: 1.05 * usdToBrlRate
            },
            {
                currency: 'AED',
                rateToUSD: 0.272,
                rateToBRL: 0.272 * usdToBrlRate
            },
            {
                currency: 'GBP',
                rateToUSD: 0.75,
                rateToBRL: 0.75 * usdToBrlRate
            },
            {
                currency: 'CHF',
                rateToUSD: 0.90,
                rateToBRL: 0.90 * usdToBrlRate
            },
            {
                currency: 'CAD',
                rateToUSD: 0.77,
                rateToBRL: 0.77 * usdToBrlRate
            },
            {
                currency: 'CNY',
                rateToUSD: 0.14,
                rateToBRL: 0.14 * usdToBrlRate
            },
            {
                currency: 'MXN',
                rateToUSD: 0.059,
                rateToBRL: 0.059 * usdToBrlRate
            },
            {
                currency: 'CLP',
                rateToUSD: 0.0011,
                rateToBRL: 0.0011 * usdToBrlRate
            }
        ];
        rates.forEach((rate)=>{
            fallbackRates.set(rate.currency, {
                ...rate,
                lastUpdated: now,
                source: 'fallback'
            });
        });
        return fallbackRates;
    }
    // Buscar cotações usando estratégia paralela
    async fetchParallel() {
        this.log('info', 'Executando busca paralela: Binance + Bacen');
        const allRates = new Map();
        try {
            // Executar ambas as buscas em paralelo
            const [binanceRates, bacenRates, exchangeRatesFiats] = await Promise.allSettled([
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$binanceService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["binanceRateService"].getAllRates(),
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$bacenService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bacenRateService"].getAllRates(),
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$exchangeRateComService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["exchangeRateComService"].getPrioritizedFiatRates(this.exchangeRateApiKey)
            ]);
            // Processar resultados da Binance
            if (binanceRates.status === 'fulfilled') {
                binanceRates.value.forEach((rate, currency)=>{
                    allRates.set(currency, rate);
                });
                this.log('info', `Binance: ${binanceRates.value.size} cotações carregadas`);
            } else {
                this.log('error', 'Falha na Binance:', binanceRates.reason);
            }
            // Processar resultados do Bacen (priorizar para moedas fiduciárias)
            if (bacenRates.status === 'fulfilled') {
                bacenRates.value.forEach((rate, currency)=>{
                    // Bacen tem prioridade para moedas oficiais
                    if ([
                        'USD',
                        'EUR',
                        'AED',
                        'GBP',
                        'CHF',
                        'CAD'
                    ].includes(currency)) {
                        allRates.set(currency, rate);
                    }
                });
                this.log('info', `Bacen: ${bacenRates.value.size} cotações carregadas`);
            } else {
                this.log('error', 'Falha no Bacen:', bacenRates.reason);
            }
            // Processar resultados da ExchangeRate para EUR, AED, CNY, MXN, CLP
            if (exchangeRatesFiats.status === 'fulfilled') {
                exchangeRatesFiats.value.forEach((rate, currency)=>{
                    if ([
                        'EUR',
                        'AED',
                        'CNY',
                        'MXN',
                        'CLP'
                    ].includes(currency)) {
                        const existing = allRates.get(currency);
                        const isBacenPriority = existing && existing.source === 'bacen' && [
                            'USD',
                            'EUR',
                            'AED'
                        ].includes(currency);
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
                fallbackRates.forEach((rate, currency)=>{
                    allRates.set(currency, rate);
                });
            }
            // Normaliza base USD e calcula EUR->BRL corretamente (Bacen já fornece rateToBRL)
            this.normalizeFiatRatesWithUsdBase(allRates);
        } catch (error) {
            this.log('error', 'Erro na busca paralela:', error);
            // Em caso de erro geral, usar fallback
            const fallbackRates = this.getFallbackRates();
            fallbackRates.forEach((rate, currency)=>{
                allRates.set(currency, rate);
            });
        }
        this.log('info', `Total final: ${allRates.size} cotações disponíveis`);
        return allRates;
    }
    // Buscar cotações com prioridade Binance
    async fetchBinanceFirst() {
        this.log('info', 'Executando busca: Binance primeiro, Bacen como backup');
        try {
            const binanceRates = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$binanceService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["binanceRateService"].getAllRates();
            // NÃO complementar com Bacen nesta estratégia para reduzir carga
            // USD/EUR virão da aproximação via Binance (USDT/BRL)
            this.normalizeFiatRatesWithUsdBase(binanceRates);
            return binanceRates;
        } catch (binanceError) {
            this.log('warn', 'Binance falhou, tentando só Bacen:', binanceError);
            try {
                return await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$bacenService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bacenRateService"].getAllRates();
            } catch (bacenError) {
                this.log('error', 'Ambas as APIs falharam:', {
                    binanceError,
                    bacenError
                });
                return this.getFallbackRates();
            }
        }
    }
    // Buscar cotações com prioridade Bacen
    async fetchBacenFirst() {
        this.log('info', 'Executando busca: Bacen primeiro, Binance como backup');
        try {
            const bacenRates = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$bacenService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bacenRateService"].getAllRates();
            // Se Bacen funcionou, complementar com Binance para criptos
            try {
                const binanceRates = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$binanceService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["binanceRateService"].getAllRates();
                binanceRates.forEach((rate, currency)=>{
                    if ([
                        'BTC',
                        'TRX',
                        'USDT',
                        'ETH',
                        'USDC'
                    ].includes(currency)) {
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
                return await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$binanceService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["binanceRateService"].getAllRates();
            } catch (binanceError) {
                this.log('error', 'Ambas as APIs falharam:', {
                    bacenError,
                    binanceError
                });
                return this.getFallbackRates();
            }
        }
    }
    // Método principal: buscar todas as cotações
    async getAllRates(strategy) {
        const selectedStrategy = strategy || this.config.defaultStrategy;
        this.log('info', `Iniciando busca com estratégia: ${selectedStrategy}`);
        // Verifica cache por estratégia
        const cacheKey = `all_${selectedStrategy}`;
        const cached = this.allRatesCache.get(cacheKey);
        if (cached && cached.expiry > Date.now()) {
            this.log('info', `Retornando cotações do cache para estratégia ${selectedStrategy}`);
            return new Map(cached.data);
        }
        switch(selectedStrategy){
            case 'binance_first':
                {
                    const data = await this.fetchBinanceFirst();
                    // TTL curto (10s) para estratégia focada em Binance
                    this.allRatesCache.set(cacheKey, {
                        data,
                        expiry: Date.now() + 10_000
                    });
                    return data;
                }
            case 'bacen_first':
                {
                    const data = await this.fetchBacenFirst();
                    // TTL mais longo (5 min) para Bacen
                    this.allRatesCache.set(cacheKey, {
                        data,
                        expiry: Date.now() + 5 * 60_000
                    });
                    return data;
                }
            case 'parallel':
                {
                    const data = await this.fetchParallel();
                    // TTL intermediário (30s) para paralelo
                    this.allRatesCache.set(cacheKey, {
                        data,
                        expiry: Date.now() + 30_000
                    });
                    return data;
                }
            case 'fallback_only':
                return this.getFallbackRates();
            default:
                this.log('warn', `Estratégia desconhecida: ${selectedStrategy}, usando paralelo`);
                {
                    const data = await this.fetchParallel();
                    this.allRatesCache.set(cacheKey, {
                        data,
                        expiry: Date.now() + 30_000
                    });
                    return data;
                }
        }
    }
    // Buscar cotação específica
    async getRate(currency, strategy) {
        try {
            const upper = currency.toUpperCase();
            // Busca direta e leve no Bacen quando for fiduciária principal
            if ([
                'USD',
                'EUR',
                'AED'
            ].includes(upper)) {
                const bacenData = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$bacenService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bacenRateService"].getBacenRate(upper);
                if (bacenData) {
                    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$bacenService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bacenRateService"].convertToStandardFormat(upper, bacenData);
                }
                // Fallback: tentar ExchangeRate API para EUR/AED quando Bacen falhar
                if ([
                    'EUR',
                    'AED',
                    'USD'
                ].includes(upper)) {
                    try {
                        const map = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$exchangeRateComService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["exchangeRateComService"].getPrioritizedFiatRates(this.exchangeRateApiKey);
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
    async getServiceStatus() {
        try {
            const binanceStatus = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$binanceService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["binanceRateService"].getConnectionStatus();
            // Bacen não tem endpoint de ping, então tentamos uma requisição simples
            let bacenAvailable = false;
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$bacenService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bacenRateService"].getBacenRate('USD');
                bacenAvailable = true;
            } catch  {
                bacenAvailable = false;
            }
            let overall = 'down';
            if (binanceStatus.connected && bacenAvailable) {
                overall = 'healthy';
            } else if (binanceStatus.connected || bacenAvailable) {
                overall = 'degraded';
            }
            return {
                binance: {
                    available: !!binanceStatus.connected,
                    latency: binanceStatus.latency
                },
                bacen: {
                    available: bacenAvailable
                },
                overall
            };
        } catch (error) {
            this.log('error', 'Erro ao verificar status dos serviços:', error);
            return {
                binance: {
                    available: false
                },
                bacen: {
                    available: false
                },
                overall: 'down'
            };
        }
    }
    // Limpar todos os caches
    clearAllCaches() {
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$binanceService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["binanceRateService"].clearCache();
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$bacenService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bacenRateService"].clearCache();
        this.allRatesCache.clear();
        this.log('info', 'Todos os caches foram limpos');
    }
    // Configurar estratégia padrão
    setDefaultStrategy(strategy) {
        this.config.defaultStrategy = strategy;
        this.log('info', `Estratégia padrão alterada para: ${strategy}`);
    }
}
const unifiedExchangeService = new UnifiedExchangeService();
}}),
"[project]/src/app/api/rates/route.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "GET": (()=>GET),
    "runtime": (()=>runtime)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$unifiedExchangeService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/unifiedExchangeService.ts [app-route] (ecmascript)");
;
;
const runtime = 'nodejs';
async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const strategyParam = searchParams.get('strategy');
        const ratesMap = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$unifiedExchangeService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["unifiedExchangeService"].getAllRates(strategyParam ?? undefined);
        const ratesArray = Array.from(ratesMap.values()).map((r)=>({
                ...r,
                lastUpdated: new Date(r.lastUpdated).toISOString()
            }));
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(ratesArray);
    } catch (error) {
        console.error('GET /api/rates error', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            message: 'Erro ao obter cotações'
        }, {
            status: 500
        });
    }
}
}}),

};

//# sourceMappingURL=%5Broot-of-the-server%5D__86d4e49d._.js.map