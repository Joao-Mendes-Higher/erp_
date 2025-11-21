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
"[externals]/node:assert [external] (node:assert, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("node:assert", () => require("node:assert"));

module.exports = mod;
}}),
"[project]/src/lib/envHelper.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
/**
 * Helper para ler variáveis de ambiente
 * Tenta ler de process.env primeiro, se não encontrar, tenta ler do appsettings.json
 */ __turbopack_context__.s({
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
}}),
"[project]/src/services/graphMailService.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "sendMailViaGraph": (()=>sendMailViaGraph)
});
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$assert__$5b$external$5d$__$28$node$3a$assert$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:assert [external] (node:assert, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/envHelper.ts [app-route] (ecmascript)");
;
;
async function getGraphAccessToken() {
    // Saneamento básico: remover espaços e aspas acidentais
    // Usa getEnv para ler de process.env ou appsettings.json
    const tenantIdRaw = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEnv"])('GRAPH_TENANT_ID');
    const clientIdRaw = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEnv"])('GRAPH_CLIENT_ID');
    const clientSecretRaw = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEnv"])('GRAPH_CLIENT_SECRET');
    // Debug: verificar se as variáveis estão sendo lidas corretamente
    if (!tenantIdRaw || tenantIdRaw.includes('~') || tenantIdRaw.length > 50) {
        console.error('[GraphMail] GRAPH_TENANT_ID inválido ou ausente:', {
            hasValue: !!tenantIdRaw,
            length: tenantIdRaw?.length,
            firstChars: tenantIdRaw?.substring(0, 20)
        });
    }
    (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$assert__$5b$external$5d$__$28$node$3a$assert$2c$__cjs$29$__["default"])(tenantIdRaw, 'GRAPH_TENANT_ID ausente');
    (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$assert__$5b$external$5d$__$28$node$3a$assert$2c$__cjs$29$__["default"])(clientIdRaw, 'GRAPH_CLIENT_ID ausente');
    (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$assert__$5b$external$5d$__$28$node$3a$assert$2c$__cjs$29$__["default"])(clientSecretRaw, 'GRAPH_CLIENT_SECRET ausente');
    const sanitize = (v)=>v.trim().replace(/^['"]|['"]$/g, '');
    const tenantId = sanitize(tenantIdRaw);
    const clientId = sanitize(clientIdRaw);
    const clientSecret = sanitize(clientSecretRaw);
    // Validar formato do tenant: GUID (Directory ID) ou domínio verificado
    const tenantLooksGuid = /^[0-9a-fA-F-]{36}$/.test(tenantId);
    const tenantLooksDomain = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(tenantId);
    if (!tenantLooksGuid && !tenantLooksDomain) {
        throw new Error(`GRAPH_TENANT_ID inválido: "${tenantId}". Informe o Directory (GUID) ou domínio (ex.: contoso.onmicrosoft.com).`);
    }
    const form = new URLSearchParams();
    form.set('client_id', clientId);
    form.set('client_secret', clientSecret);
    form.set('grant_type', 'client_credentials');
    form.set('scope', 'https://graph.microsoft.com/.default');
    const tokenRes = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: form.toString()
    });
    if (!tokenRes.ok) {
        const err = await tokenRes.text();
        throw new Error(`Falha ao obter token Graph: ${tokenRes.status} ${err}`);
    }
    const data = await tokenRes.json();
    return data.access_token;
}
async function sendMailViaGraph(params) {
    const { fromEmail, toEmail, subject, bodyText, attachmentBase64, attachmentFilename } = params;
    const accessToken = await getGraphAccessToken();
    // Log não sensível para rastreamento
    console.log('[GraphMail] Preparando envio', {
        fromEmail,
        toEmail,
        subject,
        hasAttachment: Boolean(attachmentBase64 && attachmentFilename)
    });
    const message = {
        subject,
        body: {
            contentType: 'Text',
            content: bodyText
        },
        toRecipients: [
            {
                emailAddress: {
                    address: toEmail
                }
            }
        ]
    };
    if (attachmentBase64 && attachmentFilename) {
        message.attachments = [
            {
                '@odata.type': '#microsoft.graph.fileAttachment',
                name: attachmentFilename,
                contentBytes: attachmentBase64
            }
        ];
    }
    const payload = {
        message,
        saveToSentItems: true
    };
    const sendRes = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(fromEmail)}/sendMail`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });
    if (!sendRes.ok) {
        const err = await sendRes.text();
        throw new Error(`Falha ao enviar e-mail via Graph: ${sendRes.status} ${err}`);
    }
    console.log('[GraphMail] Envio concluído com sucesso');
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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$graphMailService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/graphMailService.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/envHelper.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/mongodb [external] (mongodb, cjs)");
;
;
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
        // Busca emails de variáveis de ambiente (pode vir de process.env ou appsettings.json)
        const email1 = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEnv"])('TWO_FACTOR_EMAIL_1');
        const email2 = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEnv"])('TWO_FACTOR_EMAIL_2');
        const fromEmail = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEnv"])('SENDER_EMAIL');
        if (!email1 || !email1.includes('@')) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'TWO_FACTOR_EMAIL_1 não configurado ou inválido'
            }, {
                status: 500
            });
        }
        if (!email2 || !email2.includes('@')) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'TWO_FACTOR_EMAIL_2 não configurado ou inválido'
            }, {
                status: 500
            });
        }
        if (!fromEmail) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'SENDER_EMAIL não configurado'
            }, {
                status: 500
            });
        }
        // Emails devem ser diferentes
        if (email1.toLowerCase() === email2.toLowerCase()) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'Os dois emails devem ser diferentes'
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
        // Gera o mesmo código para ambos emails
        const code = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$twoFactorAuth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["generate2FACode"])();
        const code1 = code;
        const code2 = code; // Mesmo código para ambos (pode ser diferente se preferir)
        const session = {
            operationId,
            email1: email1.toLowerCase(),
            email2: email2.toLowerCase(),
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
        // Envia códigos via email para ambos emails
        const subject = 'Código de Verificação 2FA - Operação Cripto';
        const bodyText = `Seu código de verificação 2FA é: ${code}\n\nEste código é válido por 10 minutos.\n\nSe você não solicitou este código, ignore este email.`;
        try {
            // Envia para ambos emails em paralelo
            await Promise.all([
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$graphMailService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sendMailViaGraph"])({
                    fromEmail,
                    toEmail: email1,
                    subject,
                    bodyText
                }),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$graphMailService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sendMailViaGraph"])({
                    fromEmail,
                    toEmail: email2,
                    subject,
                    bodyText
                })
            ]);
            console.log(`✅ Sessão 2FA criada e códigos enviados por email para operação ${operationId}`);
        } catch (emailError) {
            // Log do erro sem expor informações sensíveis
            console.error('❌ Erro ao enviar email:', emailError);
        // Não falha a criação da sessão, mas registra o erro
        // Em produção, você pode querer tratar isso de forma diferente
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            sessionId: result.insertedId.toString(),
            expiresAt: expiresAt.toISOString(),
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

//# sourceMappingURL=%5Broot-of-the-server%5D__2fb03962._.js.map