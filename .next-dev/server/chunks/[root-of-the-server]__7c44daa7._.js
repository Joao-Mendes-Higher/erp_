module.exports = {

"[project]/.next-internal/server/app/api/operations/route/actions.js [app-rsc] (server actions loader, ecmascript)": (function(__turbopack_context__) {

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
"[externals]/mongodb [external] (mongodb, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("mongodb", () => require("mongodb"));

module.exports = mod;
}}),
"[project]/src/lib/mongodb.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "getDb": (()=>getDb)
});
var __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/mongodb [external] (mongodb, cjs)");
;
const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/";
const dbName = process.env.MONGODB_DB || "erp";
console.log(uri);
let clientPromise;
if (!global._mongoClientPromise) {
    const client = new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__["MongoClient"](uri);
    global._mongoClientPromise = client.connect();
}
clientPromise = global._mongoClientPromise;
async function getDb() {
    if (!global._mongoDb) {
        const client = await clientPromise;
        global._mongoDb = client.db(dbName);
    }
    return global._mongoDb;
}
}}),
"[project]/src/lib/envHelper.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
/**
 * Helper para ler variáveis de ambiente
 * Tenta ler de process.env primeiro, se não encontrar, tenta ler do appsettings.json
 */ __turbopack_context__.s({
    "getBooleanEnv": (()=>getBooleanEnv),
    "getEnv": (()=>getEnv),
    "getRequiredEnv": (()=>getRequiredEnv)
});
let appSettingsCache = null;
/**
 * Carrega e faz cache do appsettings.json
 */ function loadAppSettings() {
    if (appSettingsCache) {
        return appSettingsCache;
    }
    try {
        // Tenta ler da variável de ambiente appsettings.json
        // Quando o Kubernetes usa envFrom com secretRef, chaves com pontos podem não ser expostas
        // Tentamos várias possibilidades de nomes
        const appSettingsRaw = process.env['appsettings.json'] || // Tentativa direta (pode não funcionar)
        process.env.APPSETTINGS_JSON || // Versão uppercase
        process.env.appsettings_json || // Com underscore
        process.env.APPSETTINGS || // Sem sufixo
        (()=>{
            // Procura por qualquer variável que comece com appsettings
            for(const key in process.env){
                if (key.toLowerCase().includes('appsettings') || key.toLowerCase().includes('app_setting')) {
                    const value = process.env[key];
                    if (value && (value.startsWith('{') || value.length > 100)) {
                        return value;
                    }
                }
            }
            return undefined;
        })();
        if (!appSettingsRaw) {
            // Debug: lista todas as variáveis que contêm "app" ou "setting" para ajudar a identificar
            const debugKeys = Object.keys(process.env).filter((k)=>k.toLowerCase().includes('app') || k.toLowerCase().includes('setting'));
            if (debugKeys.length > 0) {
                console.log('[EnvHelper] Variáveis relacionadas encontradas:', debugKeys);
                // Tenta pegar o valor da primeira variável encontrada para debug
                const firstKey = debugKeys[0];
                const firstValue = process.env[firstKey];
                if (firstValue) {
                    console.log(`[EnvHelper] Valor de ${firstKey} (primeiros 100 chars):`, firstValue.substring(0, 100));
                }
            } else {
                console.log('[EnvHelper] Nenhuma variável appsettings encontrada. Usando process.env diretamente.');
            }
            appSettingsCache = {};
            return appSettingsCache;
        }
        console.log('[EnvHelper] Encontrou appsettings. Tamanho:', appSettingsRaw.length, 'Primeiros 50 chars:', appSettingsRaw.substring(0, 50));
        // Tenta decodificar base64 primeiro
        let jsonString;
        // Verifica se parece ser base64 (caracteres alfanuméricos, +, /, =)
        const base64Pattern = /^[A-Za-z0-9+/=]+$/;
        const looksLikeBase64 = base64Pattern.test(appSettingsRaw.trim()) && appSettingsRaw.length > 50;
        if (looksLikeBase64) {
            try {
                const decoded = Buffer.from(appSettingsRaw, 'base64').toString('utf-8');
                // Verifica se o resultado decodificado parece ser JSON
                if (decoded.trim().startsWith('{') && decoded.trim().endsWith('}')) {
                    jsonString = decoded;
                } else {
                    // Se decodificou mas não é JSON, tenta usar o original
                    jsonString = appSettingsRaw;
                }
            } catch  {
                // Se falhou ao decodificar base64, usa o original
                jsonString = appSettingsRaw;
            }
        } else {
            // Não parece base64, usa direto
            jsonString = appSettingsRaw;
        }
        // Valida se realmente é JSON antes de fazer parse
        const trimmed = jsonString.trim();
        if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) {
            console.error('[EnvHelper] Valor não parece ser JSON válido. Primeiros 100 chars:', trimmed.substring(0, 100));
            appSettingsCache = {};
            return {};
        }
        try {
            const parsed = JSON.parse(jsonString);
            appSettingsCache = parsed;
            console.log('[EnvHelper] appsettings.json carregado com sucesso. Chaves:', Object.keys(parsed));
            return parsed;
        } catch (parseError) {
            console.error('[EnvHelper] Erro ao fazer parse do JSON:', parseError);
            console.error('[EnvHelper] Primeiros 200 chars do valor:', jsonString.substring(0, 200));
            appSettingsCache = {};
            return {};
        }
    } catch (error) {
        console.error('[EnvHelper] Erro ao carregar appsettings.json:', error);
        appSettingsCache = {};
        return {};
    }
}
function getEnv(key) {
    // Primeiro tenta process.env diretamente
    if (process.env[key]) {
        return process.env[key];
    }
    // Se não encontrou, tenta no appsettings.json
    const appSettings = loadAppSettings();
    return appSettings[key] || undefined;
}
function getRequiredEnv(key) {
    const value = getEnv(key);
    if (!value) {
        throw new Error(`Variável de ambiente ausente: ${key}`);
    }
    return value;
}
function getBooleanEnv(key, defaultValue = false) {
    const value = getEnv(key);
    if (value === undefined) {
        return defaultValue;
    }
    const normalized = value.trim().toLowerCase();
    if ([
        'true',
        '1',
        'yes',
        'on'
    ].includes(normalized)) {
        return true;
    }
    if ([
        'false',
        '0',
        'no',
        'off'
    ].includes(normalized)) {
        return false;
    }
    return defaultValue;
}
}}),
"[externals]/crypto [external] (crypto, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}}),
"[project]/src/lib/binance.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "binanceWithdraw": (()=>binanceWithdraw),
    "binanceWithdrawTest": (()=>binanceWithdrawTest),
    "getDefaultNetworkForCoin": (()=>getDefaultNetworkForCoin),
    "getNetworksForCoin": (()=>getNetworksForCoin)
});
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/envHelper.ts [app-route] (ecmascript)");
;
;
const COIN_NETWORKS = {
    USDT: [
        'TRX',
        'BSC',
        'ETH',
        'MATIC',
        'ARBITRUM'
    ],
    BTC: [
        'BTC'
    ],
    TRX: [
        'TRX'
    ],
    USDC: [
        'TRX',
        'BSC',
        'ETH',
        'ARBITRUM'
    ],
    ETH: [
        'ETH',
        'ARBITRUM',
        'OP'
    ]
};
function signQuery(query, secret) {
    return __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].createHmac('sha256', secret).update(query).digest('hex');
}
// Função para obter timestamp sincronizado com servidor Binance
async function getBinanceTimestamp() {
    try {
        const baseUrl = process.env.BINANCE_API_BASE_URL || 'https://api.binance.com';
        const res = await fetch(`${baseUrl}/api/v3/time`);
        if (res.ok) {
            const data = await res.json();
            console.log('✅ Timestamp sincronizado com servidor Binance:', new Date(data.serverTime).toISOString());
            return data.serverTime;
        }
    } catch (error) {
        console.warn('⚠️  Não foi possível sincronizar com servidor Binance, usando tempo local com offset');
    }
    // Fallback para tempo local com ajuste de offset
    const localTime = Date.now() - 1000; // Subtrai 1 segundo para compensar diferença
    console.log('⚠️  Usando tempo local com offset:', new Date(localTime).toISOString());
    return localTime;
}
async function binanceWithdrawTest(params) {
    console.log('🧪 TESTE LOCAL - Simulando saque Binance:', {
        coin: params.coin,
        amount: params.amount,
        address: params.address,
        network: params.network,
        name: params.name
    });
    // Simula delay de rede
    await new Promise((resolve)=>setTimeout(resolve, 1000));
    // Gera ID único para teste
    const testId = `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    console.log('✅ TESTE LOCAL - Saque simulado com sucesso. ID:', testId);
    return {
        id: testId
    };
}
async function binanceWithdraw(initialParams) {
    const apiKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getRequiredEnv"])('BINANCE_API_KEY');
    const apiSecret = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getRequiredEnv"])('BINANCE_API_SECRET');
    const baseUrl = process.env.BINANCE_API_BASE_URL || 'https://api.binance.com';
    const endpoint = '/sapi/v1/capital/withdraw/apply';
    // Obtém timestamp sincronizado com servidor Binance
    const timestamp = await getBinanceTimestamp();
    const recvWindow = 60_000; // 60 segundos para compensar diferenças de tempo
    const allowedNetworks = getNetworksForCoin(initialParams.coin);
    let network = initialParams.network;
    if (allowedNetworks.length > 0) {
        if (!network) {
            network = allowedNetworks[0];
            console.log(`ℹ️ Rede não informada para ${initialParams.coin}. Usando padrão: ${network}`);
        } else if (!allowedNetworks.includes(network)) {
            throw new Error(`Rede ${network} não suportada para ${initialParams.coin}. Redes válidas: ${allowedNetworks.join(', ')}`);
        }
    }
    // Constrói os parâmetros em um objeto para garantir ordem alfabética
    const params = {
        coin: initialParams.coin,
        amount: initialParams.amount,
        address: initialParams.address,
        timestamp: String(timestamp),
        recvWindow: String(recvWindow)
    };
    if (network) params.network = network;
    if (initialParams.addressTag) params.addressTag = initialParams.addressTag;
    if (initialParams.name) params.name = initialParams.name;
    if (typeof initialParams.walletType === 'number') params.walletType = String(initialParams.walletType);
    // Ordena os parâmetros alfabeticamente (requisito da Binance)
    const sortedKeys = Object.keys(params).sort();
    const queryString = sortedKeys.map((key)=>`${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`).join('&');
    // Calcula a assinatura ANTES de adicionar o signature
    const signature = signQuery(queryString, apiSecret);
    // Adiciona a assinatura e constrói a URL final
    const finalQueryString = `${queryString}&signature=${signature}`;
    const url = `${baseUrl}${endpoint}?${finalQueryString}`;
    console.log('🔐 Query string para assinatura:', queryString);
    console.log('🔐 Assinatura calculada:', signature.substring(0, 10) + '...');
    console.log('🚀 Executando saque Binance:', {
        coin: initialParams.coin,
        amount: initialParams.amount,
        address: initialParams.address,
        network,
        timestamp,
        recvWindow,
        serverTime: new Date(timestamp).toISOString()
    });
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'X-MBX-APIKEY': apiKey,
            'Content-Type': 'application/json'
        }
    });
    if (!res.ok) {
        const text = await res.text().catch(()=>'');
        console.error('❌ Erro Binance:', res.status, text);
        throw new Error(`Binance withdraw falhou: ${res.status} ${text}`);
    }
    // Resposta típica: { id: "7213fea8e94b4a5593d507237e5a555b" }
    const result = await res.json();
    // VALIDAÇÃO CRÍTICA: Verifica se realmente temos um ID de saque
    if (!result || !result.id) {
        console.error('❌ Resposta inválida da Binance:', result);
        throw new Error('Resposta inválida da Binance: ID de saque não encontrado');
    }
    console.log('✅ Saque Binance executado com sucesso:', result);
    return result;
}
function getDefaultNetworkForCoin(coin) {
    const networks = COIN_NETWORKS[coin];
    return networks?.[0];
}
function getNetworksForCoin(coin) {
    return COIN_NETWORKS[coin] ?? [];
}
}}),
"[project]/src/app/api/operations/route.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "GET": (()=>GET),
    "POST": (()=>POST),
    "runtime": (()=>runtime)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mongodb.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/envHelper.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$binance$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/binance.ts [app-route] (ecmascript)");
;
;
;
;
const runtime = 'nodejs';
async function GET() {
    try {
        const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])();
        const operations = await db.collection('operations').find({}).sort({
            date: -1
        }).toArray();
        const payload = operations.map((op)=>({
                ...op,
                id: op._id.toString(),
                _id: undefined
            }));
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(payload);
    } catch (error) {
        console.error('GET /api/operations error', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            message: 'Erro ao listar operações'
        }, {
            status: 500
        });
    }
}
async function POST(request) {
    try {
        const body = await request.json();
        // Normaliza a data
        if (body.date && !(body.date instanceof Date)) {
            body.date = new Date(body.date);
        }
        const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])();
        const result = await db.collection('operations').insertOne(body);
        // Lógica de disparo de saque Binance para operações criadas com status "Concluída"
        // Respeita flag BINANCE_WITHDRAW_ENABLED: se não for 'true', não dispara
        const withdrawFlagRaw = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEnv"])('BINANCE_WITHDRAW_ENABLED');
        const IS_WITHDRAW_ENABLED = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getBooleanEnv"])('BINANCE_WITHDRAW_ENABLED');
        if (body.status === 'Concluída' && IS_WITHDRAW_ENABLED) {
            console.log(`🔍 DEBUG: Verificando operação criada ${result.insertedId} para saque Binance:`, {
                status: body.status,
                currency: body.currency,
                currencyValue: body.currencyValue,
                customerWalletAddress: body.customerWalletAddress,
                customerWalletNetwork: body.customerWalletNetwork,
                operationType: body.operationType
            });
            const coin = body.currency && [
                'USDT',
                'BTC',
                'TRX',
                'USDC',
                'ETH'
            ].includes(body.currency) ? body.currency : undefined;
            console.log(`🔍 DEBUG: Verificação de moeda:`, {
                currency: body.currency,
                isCrypto: coin ? 'SIM' : 'NÃO',
                coin
            });
            if (coin && body.currencyValue && body.customerWalletAddress) {
                console.log(`✅ TODAS as condições atendidas para saque Binance na operação criada ${result.insertedId}`);
                try {
                    console.log(`🔄 Iniciando saque Binance para operação criada ${result.insertedId}:`, {
                        coin,
                        amount: body.currencyValue,
                        address: body.customerWalletAddress,
                        network: body.customerWalletNetwork || 'padrão'
                    });
                    // Usa a rede selecionada pelo usuário ou fallback para rede padrão
                    const network = body.customerWalletNetwork || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$binance$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultNetworkForCoin"])(coin);
                    const amountStr = String(body.currencyValue);
                    const withdrawResult = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$binance$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["binanceWithdraw"])({
                        coin,
                        amount: amountStr,
                        address: body.customerWalletAddress,
                        network,
                        walletType: 0,
                        name: body.companyName?.slice(0, 20) || 'Cliente'
                    });
                    // VALIDAÇÃO CRÍTICA: Só salva se realmente tivermos um ID válido
                    if (withdrawResult?.id && withdrawResult.id !== '') {
                        await db.collection('operations').updateOne({
                            _id: result.insertedId
                        }, {
                            $set: {
                                binanceWithdrawalId: withdrawResult.id
                            }
                        });
                        console.log(`✅ Saque Binance confirmado e salvo na operação criada ${result.insertedId}. ID: ${withdrawResult.id}`);
                    } else {
                        console.error(`❌ Saque Binance falhou: ID inválido retornado para operação criada ${result.insertedId}:`, withdrawResult);
                    // NÃO salva binanceWithdrawalId - operação fica sem confirmação de saque
                    }
                } catch (withdrawError) {
                    console.error(`❌ Erro ao realizar saque Binance para operação criada ${result.insertedId}:`, withdrawError);
                // CRÍTICO: Não falha a criação principal, mas NÃO salva binanceWithdrawalId
                // A operação fica "Concluída" mas SEM confirmação de saque
                // O usuário deve verificar manualmente o status do saque
                }
            } else {
                console.log(`❌ Condições NÃO atendidas para saque Binance na operação criada ${result.insertedId}:`, {
                    hasCoin: !!coin,
                    hasCurrencyValue: !!body.currencyValue,
                    hasCustomerWalletAddress: !!body.customerWalletAddress
                });
            }
        } else {
            if (!IS_WITHDRAW_ENABLED) {
                console.log('⛔ Saque Binance desativado por configuração. Operação criada segue sem disparar saque.', {
                    flagValue: withdrawFlagRaw ?? '<indefinido>'
                });
            } else {
                console.log(`ℹ️ Operação criada com status "${body.status}" - não dispara saque Binance`);
            }
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            ...body,
            id: result.insertedId.toString()
        }, {
            status: 201
        });
    } catch (error) {
        console.error('POST /api/operations error', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            message: 'Erro ao criar operação'
        }, {
            status: 500
        });
    }
}
}}),

};

//# sourceMappingURL=%5Broot-of-the-server%5D__7c44daa7._.js.map