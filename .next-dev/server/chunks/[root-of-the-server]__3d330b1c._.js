module.exports = {

"[project]/.next-internal/server/app/api/operations/[id]/route/actions.js [app-rsc] (server actions loader, ecmascript)": (function(__turbopack_context__) {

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
    "getDefaultNetworkForCoin": (()=>getDefaultNetworkForCoin)
});
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
;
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
async function binanceWithdraw(_params) {
    // Desabilitado completamente: nenhuma chamada será feita
    console.log('⛔ Saque/Envio pela Binance está desativado.');
    return {};
    "TURBOPACK unreachable";
    // Abaixo permanece o código original como referência (inativo)
    // chama da api do binance
    const apiKey = undefined;
    const apiSecret = undefined;
    const baseUrl = undefined;
    const endpoint = undefined;
    // Obtém timestamp sincronizado com servidor Binance
    const timestamp = undefined;
    const recvWindow = undefined; // 60 segundos para compensar diferenças de tempo
    const searchParams = undefined;
    const signature = undefined;
    const url = undefined;
    const res = undefined;
    // Resposta típica: { id: "7213fea8e94b4a5593d507237e5a555b" }
    const result = undefined;
}
function getDefaultNetworkForCoin(coin) {
    // Regras simples e explícitas; ajuste conforme necessidade
    // USDT: rede TRON (TRX) por padrão para taxa baixa; BTC: mainnet; TRX: TRON
    // USDC: geralmente ERC20 ou BSC; ETH: ETH
    if (coin === 'USDT') return 'TRX';
    if (coin === 'TRX') return 'TRX';
    if (coin === 'BTC') return 'BTC';
    if (coin === 'USDC') return 'ERC20'; // ou 'BSC' dependendo da preferência
    if (coin === 'ETH') return 'ETH';
    return undefined;
}
}}),
"[project]/src/app/api/operations/[id]/route.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "DELETE": (()=>DELETE),
    "PATCH": (()=>PATCH),
    "runtime": (()=>runtime)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/mongodb [external] (mongodb, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mongodb.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$binance$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/binance.ts [app-route] (ecmascript)");
;
;
;
;
const runtime = 'nodejs';
async function PATCH(_req, { params }) {
    try {
        const body = await _req.json();
        const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])();
        const { id } = await params; // Aguarda params
        const _id = new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__["ObjectId"](id);
        if (body.date) {
            body.date = new Date(body.date);
        }
        await db.collection('operations').updateOne({
            _id
        }, {
            $set: body
        });
        // Lógica de disparo de saque Binance para TODAS as operações concluídas com cripto
        // Regras:
        // - status === 'Concluída'
        // - currency ∈ { 'USDT', 'BTC', 'TRX' }
        // - Existem valor e endereço de carteira do cliente
        // - NÃO tem binanceWithdrawalId (não foi processado ainda)
        // Busca a operação atualizada para verificar se precisa de saque
        const updated = await db.collection('operations').findOne({
            _id
        });
        console.log(`🔍 DEBUG: Verificando operação ${id} para saque Binance:`, {
            status: updated?.status,
            currency: updated?.currency,
            currencyValue: updated?.currencyValue,
            customerWalletAddress: updated?.customerWalletAddress,
            customerWalletNetwork: updated?.customerWalletNetwork,
            binanceWithdrawalId: updated?.binanceWithdrawalId,
            operationType: updated?.operationType
        });
        const IS_WITHDRAW_ENABLED = process.env.BINANCE_WITHDRAW_ENABLED === 'true';
        if (updated?.status === 'Concluída' && IS_WITHDRAW_ENABLED) {
            console.log(`✅ Status "Concluída" detectado para operação ${id}`);
            const coin = updated?.currency && [
                'USDT',
                'BTC',
                'TRX',
                'USDC',
                'ETH'
            ].includes(updated.currency) ? updated.currency : undefined;
            console.log(`🔍 DEBUG: Verificação de moeda:`, {
                currency: updated?.currency,
                isCrypto: coin ? 'SIM' : 'NÃO',
                coin
            });
            if (coin && updated?.currencyValue && updated?.customerWalletAddress && !updated?.binanceWithdrawalId) {
                console.log(`✅ TODAS as condições atendidas para saque Binance na operação ${id}`);
                try {
                    console.log(`🔄 Iniciando saque Binance para operação ${id}:`, {
                        coin,
                        amount: updated.currencyValue,
                        address: updated.customerWalletAddress,
                        network: updated?.customerWalletNetwork || 'padrão'
                    });
                    // Usa a rede selecionada pelo usuário ou fallback para rede padrão
                    const network = updated?.customerWalletNetwork || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$binance$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultNetworkForCoin"])(coin);
                    const amountStr = String(updated.currencyValue);
                    const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$binance$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["binanceWithdraw"])({
                        coin,
                        amount: amountStr,
                        address: updated.customerWalletAddress,
                        network,
                        walletType: 0,
                        name: updated.companyName?.slice(0, 20) || 'Cliente'
                    });
                    // VALIDAÇÃO CRÍTICA: Só salva se realmente tivermos um ID válido
                    if (result?.id && result.id !== '') {
                        await db.collection('operations').updateOne({
                            _id
                        }, {
                            $set: {
                                binanceWithdrawalId: result.id
                            }
                        });
                        console.log(`✅ Saque Binance confirmado e salvo na operação ${id}. ID: ${result.id}`);
                    } else {
                        console.error(`❌ Saque Binance falhou: ID inválido retornado para operação ${id}:`, result);
                    // NÃO salva binanceWithdrawalId - operação fica sem confirmação de saque
                    }
                } catch (withdrawError) {
                    console.error(`❌ Erro ao realizar saque Binance para operação ${id}:`, withdrawError);
                // CRÍTICO: Não falha a atualização principal, mas NÃO salva binanceWithdrawalId
                // A operação fica "Concluída" mas SEM confirmação de saque
                // O usuário deve verificar manualmente o status do saque
                }
            } else {
                console.log(`❌ Condições NÃO atendidas para saque Binance na operação ${id}:`, {
                    hasCoin: !!coin,
                    hasCurrencyValue: !!updated?.currencyValue,
                    hasCustomerWalletAddress: !!updated?.customerWalletAddress,
                    hasBinanceWithdrawalId: !!updated?.binanceWithdrawalId
                });
            }
        } else {
            if (!IS_WITHDRAW_ENABLED) {
                console.log('⛔ Saque Binance desativado por configuração. Atualização segue sem disparar saque.');
            } else {
                console.log(`❌ Status NÃO é "Concluída" para operação ${id}. Status atual:`, updated?.status);
            }
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            ok: true
        });
    } catch (error) {
        console.error('PATCH /api/operations/[id] error', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            message: 'Erro ao atualizar operação'
        }, {
            status: 500
        });
    }
}
async function DELETE(_req, { params }) {
    try {
        const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])();
        const { id } = await params; // Aguarda params
        const _id = new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__["ObjectId"](id);
        await db.collection('operations').deleteOne({
            _id
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            ok: true
        });
    } catch (error) {
        console.error('DELETE /api/operations/[id] error', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            message: 'Erro ao excluir operação'
        }, {
            status: 500
        });
    }
}
}}),

};

//# sourceMappingURL=%5Broot-of-the-server%5D__3d330b1c._.js.map