module.exports = {

"[project]/.next-internal/server/app/api/two-factor/send-code/route/actions.js [app-rsc] (server actions loader, ecmascript)": (function(__turbopack_context__) {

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
"[project]/src/app/api/two-factor/send-code/route.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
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
        const { phone, sessionId, phoneNumber } = body;
        if (!phone || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$twoFactorAuth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isValidPhone"])(phone)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'Telefone inválido'
            }, {
                status: 400
            });
        }
        if (!sessionId) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'sessionId é obrigatório'
            }, {
                status: 400
            });
        }
        if (!phoneNumber || ![
            '1',
            '2'
        ].includes(phoneNumber)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'phoneNumber deve ser "1" ou "2"'
            }, {
                status: 400
            });
        }
        const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDb"])();
        const session = await db.collection('twoFactorSessions').findOne({
            _id: new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__["ObjectId"](sessionId)
        });
        if (!session) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'Sessão não encontrada'
            }, {
                status: 404
            });
        }
        if (session.status !== 'pending') {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'Sessão já foi finalizada'
            }, {
                status: 400
            });
        }
        // Verifica se o telefone corresponde à sessão
        const expectedPhone = phoneNumber === '1' ? session.phone1 : session.phone2;
        if (phone.replace(/\D/g, '') !== expectedPhone.replace(/\D/g, '')) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'Telefone não corresponde à sessão'
            }, {
                status: 400
            });
        }
        // Gera código
        const code = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$twoFactorAuth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["generate2FACode"])();
        const now = new Date();
        // Atualiza sessão com código
        const updateField = phoneNumber === '1' ? 'code1' : 'code2';
        const sentAtField = phoneNumber === '1' ? 'code1SentAt' : 'code2SentAt';
        await db.collection('twoFactorSessions').updateOne({
            _id: new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__["ObjectId"](sessionId)
        }, {
            $set: {
                [updateField]: code,
                [sentAtField]: now
            }
        });
        // TODO: Integrar com serviço de SMS real (Twilio, AWS SNS, etc)
        // Por enquanto, apenas loga o código (em produção, remover este log)
        console.log(`📱 Código 2FA para ${phone}: ${code}`);
        // Em desenvolvimento, retorna o código (remover em produção)
        const isDevelopment = ("TURBOPACK compile-time value", "development") === 'development';
        // Simula envio de SMS
        // Em produção, aqui seria a chamada para o serviço de SMS
        // await sendSMS(phone, `Seu código de verificação é: ${code}`);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            message: 'Código enviado com sucesso',
            code: ("TURBOPACK compile-time truthy", 1) ? code : ("TURBOPACK unreachable", undefined),
            phone: phone.replace(/\d(?=\d{4})/g, '*')
        });
    } catch (error) {
        console.error('POST /api/two-factor/send-code error', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            message: 'Erro ao enviar código'
        }, {
            status: 500
        });
    }
}
}}),

};

//# sourceMappingURL=%5Broot-of-the-server%5D__e524c80e._.js.map