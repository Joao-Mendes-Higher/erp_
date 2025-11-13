module.exports = {

"[project]/.next-internal/server/app/api/two-factor/create-session/route/actions.js [app-rsc] (server actions loader, ecmascript)": (function(__turbopack_context__) {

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
"[project]/src/lib/twoFactorAuth.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
/**
 * Sistema de 2FA para operações cripto
 * Requer confirmação de dois telefones cadastrados antes de executar saque/depósito
 */ __turbopack_context__.s({
    "formatPhone": (()=>formatPhone),
    "generate2FACode": (()=>generate2FACode),
    "isValidPhone": (()=>isValidPhone),
    "requires2FA": (()=>requires2FA)
});
function generate2FACode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}
function requires2FA(currency) {
    const cryptoCurrencies = [
        'USDC',
        'USDT',
        'TRX',
        'BTC',
        'ETH'
    ];
    return cryptoCurrencies.includes(currency.toUpperCase());
}
function isValidPhone(phone) {
    // Remove caracteres não numéricos
    const digits = phone.replace(/\D/g, '');
    // Telefone brasileiro: 10 ou 11 dígitos (com DDD)
    return digits.length >= 10 && digits.length <= 11;
}
function formatPhone(phone) {
    const digits = phone.replace(/\D/g, '');
    if (digits.length === 11) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    } else if (digits.length === 10) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return phone;
}
}}),
"[project]/src/app/api/two-factor/create-session/route.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "POST": (()=>POST),
    "runtime": (()=>runtime)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mongodb.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$twoFactorAuth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/twoFactorAuth.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/mongodb [external] (mongodb, cjs)");
;
;
;
;
const runtime = 'nodejs';
async function POST(request) {
    try {
        const body = await request.json();
        const { operationId } = body;
        if (!operationId) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'operationId é obrigatório'
            }, {
                status: 400
            });
        }
        // Busca telefones de variáveis de ambiente
        const phone1 = process.env.TWO_FACTOR_PHONE_1;
        const phone2 = process.env.TWO_FACTOR_PHONE_2;
        if (!phone1 || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$twoFactorAuth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isValidPhone"])(phone1)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'TWO_FACTOR_PHONE_1 não configurado ou inválido'
            }, {
                status: 500
            });
        }
        if (!phone2 || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$twoFactorAuth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isValidPhone"])(phone2)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'TWO_FACTOR_PHONE_2 não configurado ou inválido'
            }, {
                status: 500
            });
        }
        // Telefones devem ser diferentes
        if (phone1.replace(/\D/g, '') === phone2.replace(/\D/g, '')) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'Os dois telefones devem ser diferentes'
            }, {
                status: 500
            });
        }
        const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])();
        // Se operationId começa com "temp_", é uma sessão temporária antes de criar a operação
        // Não precisa verificar se operação existe
        const isTemporary = operationId.startsWith('temp_');
        if (!isTemporary) {
            // Verifica se operação existe (para casos de atualização)
            try {
                const operation = await db.collection('operations').findOne({
                    _id: new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__["ObjectId"](operationId)
                });
                if (!operation) {
                    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        message: 'Operação não encontrada'
                    }, {
                        status: 404
                    });
                }
            } catch (error) {
            // Se não conseguir converter para ObjectId, pode ser ID temporário
            // Continua o fluxo
            }
        }
        // Verifica se já existe sessão pendente para esta operação
        const existingSession = await db.collection('twoFactorSessions').findOne({
            operationId,
            status: 'pending'
        });
        if (existingSession) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'Já existe uma sessão 2FA pendente para esta operação',
                sessionId: existingSession._id.toString()
            }, {
                status: 409
            });
        }
        // Cria sessão e gera códigos automaticamente
        const now = new Date();
        const expiresAt = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutos
        // Gera o mesmo código para ambos telefones (ou códigos diferentes - ambos funcionam)
        const code = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$twoFactorAuth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["generate2FACode"])();
        const code1 = code;
        const code2 = code; // Mesmo código para ambos (pode ser diferente se preferir)
        const session = {
            operationId,
            phone1: phone1.replace(/\D/g, ''),
            phone2: phone2.replace(/\D/g, ''),
            code1,
            code2,
            code1Verified: false,
            code2Verified: false,
            code1SentAt: now,
            code2SentAt: now,
            expiresAt,
            createdAt: now,
            status: 'pending'
        };
        const result = await db.collection('twoFactorSessions').insertOne(session);
        // TODO: Integrar com serviço de SMS real (Twilio, AWS SNS, etc)
        // Envia códigos para ambos telefones
        const isDevelopment = ("TURBOPACK compile-time value", "development") === 'development';
        console.log(`📱 Código 2FA enviado para ${phone1.replace(/\d(?=\d{4})/g, '*')}: ${code1}`);
        console.log(`📱 Código 2FA enviado para ${phone2.replace(/\d(?=\d{4})/g, '*')}: ${code2}`);
        // Em produção, aqui seria:
        // await sendSMS(phone1, `Seu código de verificação é: ${code1}`);
        // await sendSMS(phone2, `Seu código de verificação é: ${code2}`);
        console.log(`✅ Sessão 2FA criada para operação ${operationId}:`, {
            sessionId: result.insertedId.toString(),
            phone1: session.phone1.replace(/\d(?=\d{4})/g, '*'),
            phone2: session.phone2.replace(/\d(?=\d{4})/g, '*'),
            codesSent: true
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            sessionId: result.insertedId.toString(),
            expiresAt: expiresAt.toISOString(),
            phone1: phone1.replace(/\d(?=\d{4})/g, '*'),
            phone2: phone2.replace(/\d(?=\d{4})/g, '*'),
            code: ("TURBOPACK compile-time truthy", 1) ? code : ("TURBOPACK unreachable", undefined),
            codesSent: true
        }, {
            status: 201
        });
    } catch (error) {
        console.error('POST /api/two-factor/create-session error', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            message: 'Erro ao criar sessão 2FA'
        }, {
            status: 500
        });
    }
}
}}),

};

//# sourceMappingURL=%5Broot-of-the-server%5D__4d468fc5._.js.map