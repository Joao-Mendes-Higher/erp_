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
    if (coin === 'USDT') return 'TRX';
    if (coin === 'TRX') return 'TRX';
    if (coin === 'BTC') return 'BTC';
    return undefined;
}
}}),
"[project]/src/lib/twoFactorService.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "create2FAVerification": (()=>create2FAVerification),
    "generate2FACode": (()=>generate2FACode),
    "hash2FACode": (()=>hash2FACode),
    "is2FACodeExpired": (()=>is2FACodeExpired),
    "verify2FACode": (()=>verify2FACode)
});
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
;
/**
 * Serviço de 2FA (Two-Factor Authentication) para aprovação de saques e depósitos
 * Gera códigos de 6 dígitos válidos por 10 minutos
 */ const CODE_LENGTH = 6;
const CODE_EXPIRY_MS = 10 * 60 * 1000; // 10 minutos
const CODE_SECRET = process.env.TWO_FACTOR_SECRET || 'change-me-in-production';
function generate2FACode() {
    const randomBytes = __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].randomBytes(3);
    const code = (randomBytes.readUIntBE(0, 3) % 1000000).toString().padStart(6, '0');
    return code;
}
function hash2FACode(code) {
    return __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].createHmac('sha256', CODE_SECRET).update(code).digest('hex');
}
function verify2FACode(code, hash) {
    const computedHash = hash2FACode(code);
    return __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].timingSafeEqual(Buffer.from(computedHash, 'hex'), Buffer.from(hash, 'hex'));
}
function is2FACodeExpired(createdAt) {
    const now = Date.now();
    const created = createdAt.getTime();
    return now - created > CODE_EXPIRY_MS;
}
function create2FAVerification() {
    const code = generate2FACode();
    const hash = hash2FACode(code);
    const createdAt = new Date();
    return {
        code,
        hash,
        createdAt,
        expiresAt: new Date(createdAt.getTime() + CODE_EXPIRY_MS)
    };
}
}}),
"[project]/src/lib/binanceApprovalService.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "createApprovalRequest": (()=>createApprovalRequest)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mongodb.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/mongodb [external] (mongodb, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$twoFactorService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/twoFactorService.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$binance$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/binance.ts [app-route] (ecmascript)");
;
;
;
;
async function createApprovalRequest(payload, requestedBy = 'system') {
    const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])();
    // Verifica se a operação existe
    const operation = await db.collection('operations').findOne({
        _id: new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__["ObjectId"](payload.operationId)
    });
    if (!operation) {
        throw new Error('Operação não encontrada');
    }
    // Verifica se já existe uma solicitação pendente para esta operação
    const existingApproval = await db.collection('binance_approvals').findOne({
        operationId: payload.operationId,
        status: 'pending'
    });
    if (existingApproval) {
        throw new Error('Já existe uma solicitação pendente para esta operação');
    }
    // Gera código 2FA
    const twoFactor = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$twoFactorService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["create2FAVerification"])();
    // Determina rede padrão se não fornecida
    const network = payload.network || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$binance$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultNetworkForCoin"])(payload.coin);
    // Cria solicitação de aprovação
    const approvalRequest = {
        operationId: payload.operationId,
        transactionType: payload.transactionType,
        coin: payload.coin,
        amount: payload.amount,
        address: payload.address,
        network,
        addressTag: payload.addressTag,
        name: payload.name || operation.companyName?.slice(0, 20) || 'Cliente',
        walletType: payload.walletType ?? 0,
        status: 'pending',
        requestedBy,
        requestedAt: new Date(),
        twoFactorCode: twoFactor.hash,
        twoFactorCodeExpiresAt: twoFactor.expiresAt,
        metadata: {
            companyName: operation.companyName,
            customerName: operation.customer,
            operationType: operation.operationType,
            ...payload.metadata
        }
    };
    const result = await db.collection('binance_approvals').insertOne(approvalRequest);
    console.log(`✅ Solicitação de aprovação criada: ${result.insertedId}`, {
        operationId: payload.operationId,
        transactionType: payload.transactionType,
        coin: payload.coin,
        amount: payload.amount,
        twoFactorCode: twoFactor.code
    });
    return {
        id: result.insertedId.toString(),
        twoFactorCode: twoFactor.code
    };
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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$binanceApprovalService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/binanceApprovalService.ts [app-route] (ecmascript)");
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
        // Lógica de criação de solicitação de aprovação 2FA para saques Binance
        // Respeita flag BINANCE_WITHDRAW_ENABLED: se não for 'true', não cria solicitação
        const IS_WITHDRAW_ENABLED = process.env.BINANCE_WITHDRAW_ENABLED === 'true';
        if (body.status === 'Concluída' && IS_WITHDRAW_ENABLED) {
            console.log(`🔍 DEBUG: Verificando operação criada ${result.insertedId} para solicitação de aprovação Binance:`, {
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
                'TRX'
            ].includes(body.currency) ? body.currency : undefined;
            console.log(`🔍 DEBUG: Verificação de moeda:`, {
                currency: body.currency,
                isCrypto: coin ? 'SIM' : 'NÃO',
                coin
            });
            if (coin && body.currencyValue && body.customerWalletAddress) {
                console.log(`✅ TODAS as condições atendidas para solicitação de aprovação Binance na operação criada ${result.insertedId}`);
                try {
                    // Cria solicitação de aprovação 2FA ao invés de executar diretamente
                    const approvalData = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$binanceApprovalService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["createApprovalRequest"])({
                        operationId: result.insertedId.toString(),
                        transactionType: 'withdraw',
                        coin,
                        amount: String(body.currencyValue),
                        address: body.customerWalletAddress,
                        network: body.customerWalletNetwork || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$binance$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultNetworkForCoin"])(coin),
                        name: body.companyName?.slice(0, 20) || 'Cliente',
                        walletType: 0,
                        metadata: {
                            companyName: body.companyName,
                            customerName: body.customer,
                            operationType: body.operationType
                        }
                    });
                    console.log(`✅ Solicitação de aprovação 2FA criada para operação ${result.insertedId}. ID: ${approvalData.id}`);
                    console.log(`🔐 Código 2FA gerado: ${approvalData.twoFactorCode} (válido por 10 minutos)`);
                } catch (approvalError) {
                    console.error(`❌ Erro ao criar solicitação de aprovação 2FA para operação criada ${result.insertedId}:`, approvalError);
                // CRÍTICO: Não falha a criação principal, mas não cria solicitação de aprovação
                // O time de operação deve criar manualmente a solicitação se necessário
                }
            } else {
                console.log(`❌ Condições NÃO atendidas para solicitação de aprovação Binance na operação criada ${result.insertedId}:`, {
                    hasCoin: !!coin,
                    hasCurrencyValue: !!body.currencyValue,
                    hasCustomerWalletAddress: !!body.customerWalletAddress
                });
            }
        } else {
            if (!IS_WITHDRAW_ENABLED) {
                console.log('⛔ Saque Binance desativado por configuração. Operação criada segue sem criar solicitação de aprovação.');
            } else {
                console.log(`ℹ️ Operação criada com status "${body.status}" - não cria solicitação de aprovação Binance`);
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

//# sourceMappingURL=%5Broot-of-the-server%5D__612aafb1._.js.map