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
function getRequiredEnv(name) {
    const v = process.env[name];
    if (!v) {
        throw new Error(`Variável de ambiente ausente: ${name}`);
    }
    return v;
}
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
    const apiKey = getRequiredEnv('BINANCE_API_KEY');
    const apiSecret = getRequiredEnv('BINANCE_API_SECRET');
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
    const searchParams = new URLSearchParams();
    const params = {
        ...initialParams,
        network
    };
    searchParams.set('coin', params.coin);
    searchParams.set('amount', params.amount);
    searchParams.set('address', params.address);
    if (params.network) searchParams.set('network', params.network);
    if (params.addressTag) searchParams.set('addressTag', params.addressTag);
    if (params.name) searchParams.set('name', params.name);
    if (typeof params.walletType === 'number') searchParams.set('walletType', String(params.walletType));
    searchParams.set('timestamp', String(timestamp));
    searchParams.set('recvWindow', String(recvWindow));
    const signature = signQuery(searchParams.toString(), apiSecret);
    searchParams.set('signature', signature);
    const url = `${baseUrl}${endpoint}?${searchParams.toString()}`;
    console.log('🚀 Executando saque Binance:', {
        coin: params.coin,
        amount: params.amount,
        address: params.address,
        network: params.network,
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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$binance$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/binance.ts [app-route] (ecmascript)");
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
        const IS_WITHDRAW_ENABLED = process.env.BINANCE_WITHDRAW_ENABLED === 'true';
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
                console.log('⛔ Saque Binance desativado por configuração. Operação criada segue sem disparar saque.');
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

//# sourceMappingURL=%5Broot-of-the-server%5D__640e18ad._.js.map