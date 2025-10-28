module.exports = {

"[project]/.next-internal/server/app/api/pix/cashin/static/create/route/actions.js [app-rsc] (server actions loader, ecmascript)": (function(__turbopack_context__) {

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
"[project]/src/app/api/pix/cashin/static/create/route.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "POST": (()=>POST)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
// Função para registrar logs detalhados
function logError(message, error, requestInfo) {
    console.error(`[PIX API] ${message}`, {
        error: error instanceof Error ? {
            message: error.message,
            stack: error.stack,
            name: error.name
        } : error,
        timestamp: new Date().toISOString(),
        requestInfo
    });
}
// Função para fazer login e obter token JWT
async function authenticateWithHigher(requestId) {
    const API_BASE_URL = 'https://api.production.higher.systems';
    console.log(`[PIX API] [${requestId}] Fazendo login na Higher API...`);
    const loginResponse = await fetch(`${API_BASE_URL}/v1/authentication/login`, {
        method: 'POST',
        headers: {
            'accept': '*/*',
            'Content-Type': 'application/json',
            'Authorization': 'Basic YWIyMTRjMjQtMTc0ZS00NTkyLWI3ODAtMTkxMmQxMTM3Y2M4OjEyMzQ='
        }
    });
    if (!loginResponse.ok) {
        const errorData = await loginResponse.json().catch(()=>({}));
        console.error(`[PIX API] [${requestId}] Erro no login:`, {
            status: loginResponse.status,
            statusText: loginResponse.statusText,
            errorData
        });
        throw new Error(`Erro no login: ${errorData.message || loginResponse.statusText || 'Desconhecido'}`);
    }
    // A API retorna o token JWT diretamente como texto, não como JSON
    const token = await loginResponse.text();
    if (!token || token.trim() === '') {
        console.error(`[PIX API] [${requestId}] Token vazio na resposta do login`);
        throw new Error('Token vazio na resposta do login');
    }
    console.log(`[PIX API] [${requestId}] Login realizado com sucesso`);
    return token;
}
async function POST(request) {
    const requestId = crypto.randomUUID();
    try {
        console.log(`[PIX API] [${requestId}] Requisição recebida para gerar QRCode PIX`);
        let body;
        try {
            body = await request.json();
        } catch (parseError) {
            logError("Erro ao processar corpo da requisição", parseError, {
                requestId
            });
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: false,
                error: "Formato de requisição inválido",
                requestId
            }, {
                status: 400
            });
        }
        const { amount, clientEmail } = body;
        // Validação dos dados de entrada
        if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
            console.log(`[PIX API] [${requestId}] Valor inválido: ${amount}`);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: false,
                error: "Valor deve ser um número positivo",
                requestId
            }, {
                status: 400
            });
        }
        if (!clientEmail || typeof clientEmail !== 'string' || !clientEmail.includes('@')) {
            console.log(`[PIX API] [${requestId}] E-mail inválido: ${clientEmail}`);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: false,
                error: "E-mail do cliente inválido",
                requestId
            }, {
                status: 400
            });
        }
        try {
            // Configuração da API de produção
            const API_BASE_URL = 'https://api.production.higher.systems';
            console.log(`[PIX API] [${requestId}] Gerando QRCode PIX para valor: ${amount}, e-mail: ${clientEmail}`);
            // Fazer login para obter token JWT
            const jwtToken = await authenticateWithHigher(requestId);
            // Chamada real para API
            try {
                console.log(`[PIX API] [${requestId}] Chamando API: ${API_BASE_URL}/v1/pix/cashin/static/create`);
                // Obter a chave PIX primeiro
                const pixKeyResponse = await fetch(`${API_BASE_URL}/v1/accountmanager/showpixkey?email=${encodeURIComponent(clientEmail)}`, {
                    method: 'GET',
                    headers: {
                        'APIKEY': 'a492bdb0-838a-49c3-9e7e-ad3e9c1d24a7',
                        'Authorization': `Bearer ${jwtToken}`,
                        'X-Tenant': 'ab214c24-174e-4592-b780-1912d1137cc8',
                        'ServiceAccountName': 'adm',
                        'Content-Type': 'application/json'
                    }
                });
                if (!pixKeyResponse.ok) {
                    const errorData = await pixKeyResponse.json().catch(()=>({}));
                    console.error(`[PIX API] [${requestId}] Erro ao obter chave PIX:`, {
                        status: pixKeyResponse.status,
                        statusText: pixKeyResponse.statusText,
                        errorData
                    });
                    throw new Error(`Erro ao obter chave PIX: ${errorData.message || pixKeyResponse.statusText || 'Desconhecido'}`);
                }
                const pixKeyData = await pixKeyResponse.text();
                const pixKey = pixKeyData?.trim() || "ae39e5ad-89ae-4b73-9879-e83224814353";
                console.log(`[PIX API] [${requestId}] Chave PIX obtida: ${pixKey}`);
                // Agora gerar o QR code PIX
                const bankApiResponse = await fetch(`${API_BASE_URL}/v1/pix/cashin/static/create`, {
                    method: 'POST',
                    headers: {
                        'APIKEY': 'a492bdb0-838a-49c3-9e7e-ad3e9c1d24a7',
                        'Authorization': `Bearer ${jwtToken}`,
                        'X-Tenant': 'ab214c24-174e-4592-b780-1912d1137cc8',
                        'ServiceAccountName': 'adm',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        merchant: {
                            merchantCategoryCode: "0000",
                            postalCode: "71880000",
                            city: "São Paulo",
                            name: "Higher Global Payments"
                        },
                        key: pixKey,
                        amount: Number(amount),
                        transactionIdentification: `HH-${requestId.substring(0, 13).toUpperCase()}`,
                        email: clientEmail,
                        tags: [],
                        additionalInformation: "Pagamento Higher"
                    })
                });
                if (!bankApiResponse.ok) {
                    const errorData = await bankApiResponse.json().catch(()=>({}));
                    console.error(`[PIX API] [${requestId}] Erro na resposta da API:`, {
                        status: bankApiResponse.status,
                        statusText: bankApiResponse.statusText,
                        errorData
                    });
                    throw new Error(`Erro na API: ${errorData.message || bankApiResponse.statusText || 'Desconhecido'}`);
                }
                const bankApiData = await bankApiResponse.json();
                console.log(`[PIX API] [${requestId}] Resposta da API recebida:`, bankApiData);
                // Log detalhado dos campos disponíveis na resposta
                console.log(`[PIX API] [${requestId}] 🔍 Campos disponíveis na resposta:`, {
                    hasReference: !!bankApiData.reference,
                    hasDataReference: !!bankApiData.data?.reference,
                    hasId: !!bankApiData.id,
                    hasTransactionId: !!bankApiData.transaction_id,
                    hasDataId: !!bankApiData.data?.id,
                    hasDataTransactionId: !!bankApiData.data?.transaction_id,
                    allKeys: Object.keys(bankApiData),
                    dataKeys: bankApiData.data ? Object.keys(bankApiData.data) : 'no data object'
                });
                // Obter o código PIX único
                const pixCode = bankApiData.emvqrcps || bankApiData.data?.qrcode || bankApiData.qrcode || bankApiData.pixCopiaECola;
                // O transactionIdentification que enviamos é o que deve ser usado como transaction_id
                // Ele será o mesmo reference que aparecerá no extrato
                const transactionIdentification = `HH-${requestId.substring(0, 13).toUpperCase()}`;
                // Verificar se a API retornou algum reference diferente (caso raro)
                const bankReference = bankApiData.reference || bankApiData.data?.reference;
                // Usar o transactionIdentification como transaction_id (sempre)
                const finalTransactionId = transactionIdentification;
                console.log(`[PIX API] [${requestId}] TransactionIdentification enviado: ${transactionIdentification}`);
                console.log(`[PIX API] [${requestId}] Reference retornado pela API: ${bankReference || 'nenhum'}`);
                console.log(`[PIX API] [${requestId}] Transaction ID final (usando transactionIdentification): ${finalTransactionId}`);
                // Mapear a resposta da API para o formato esperado pelo frontend
                const qrCodeData = {
                    qrcode: pixCode,
                    qrcode_image: bankApiData.data?.qrcode_image || bankApiData.qrcode_image || bankApiData.imagemQrcode,
                    transaction_id: finalTransactionId,
                    pix_code_hash: pixCode ? pixCode.substring(0, 50) : transactionIdentification,
                    expiration_date: bankApiData.data?.expiration_date || bankApiData.expiration_date || bankApiData.dataExpiracao || new Date(Date.now() + 20 * 60 * 1000).toISOString(),
                    // Informações adicionais para facilitar identificação posterior
                    amount: amount,
                    client_email: clientEmail,
                    created_at: new Date().toISOString(),
                    bank_transaction_id: bankReference || finalTransactionId,
                    // Informações da resposta da API para debug
                    api_response_fields: ("TURBOPACK compile-time truthy", 1) ? {
                        available_fields: Object.keys(bankApiData),
                        emvqrcps: !!bankApiData.emvqrcps,
                        qrcode: !!bankApiData.qrcode,
                        transaction_id: !!bankApiData.transaction_id,
                        id: !!bankApiData.id,
                        reference: !!bankApiData.reference,
                        transaction_identification_sent: transactionIdentification,
                        bank_reference_returned: bankReference,
                        final_transaction_id: finalTransactionId,
                        using_transaction_identification: true
                    } : ("TURBOPACK unreachable", undefined)
                };
                console.log(`[PIX API] [${requestId}] ✅ QRCode PIX gerado com sucesso`);
                console.log(`[PIX API] [${requestId}] 📋 Detalhes da transação:`);
                console.log(`[PIX API] [${requestId}] - ID: ${qrCodeData.transaction_id?.substring(0, 50)}...`);
                console.log(`[PIX API] [${requestId}] - Valor: R$ ${amount}`);
                console.log(`[PIX API] [${requestId}] - Cliente: ${clientEmail}`);
                console.log(`[PIX API] [${requestId}] - Hash para busca: ${qrCodeData.pix_code_hash}`);
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    success: true,
                    data: qrCodeData,
                    requestId
                });
            } catch (apiError) {
                console.error(`[PIX API] [${requestId}] Erro ao processar resposta da API bancária:`, apiError);
                throw new Error(`Falha ao processar resposta da API bancária: ${apiError instanceof Error ? apiError.message : String(apiError)}`);
            }
        } catch (serviceError) {
            logError("Erro ao comunicar com serviço bancário para gerar PIX", serviceError, {
                requestId,
                amount,
                clientEmail
            });
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: false,
                error: "Falha na comunicação com o serviço bancário",
                requestId,
                details: ("TURBOPACK compile-time truthy", 1) ? serviceError instanceof Error ? serviceError.message : String(serviceError) : ("TURBOPACK unreachable", undefined)
            }, {
                status: 503
            });
        }
    } catch (error) {
        logError("Erro não esperado ao gerar QRCode PIX", error, {
            requestId
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: false,
            error: "Falha ao processar a requisição de PIX",
            requestId,
            details: ("TURBOPACK compile-time truthy", 1) ? error instanceof Error ? error.message : String(error) : ("TURBOPACK unreachable", undefined)
        }, {
            status: 500
        });
    }
}
}}),

};

//# sourceMappingURL=%5Broot-of-the-server%5D__fe5855b1._.js.map