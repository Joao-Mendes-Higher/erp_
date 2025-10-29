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
                console.log(`[PIX API] [${requestId}] Chamando API: ${API_BASE_URL}/v1/pix/cashin/immediate/create`);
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
                // Preparar payload com campos obrigatórios
                // debtor e additionalInformation são OBRIGATÓRIOS segundo a API
                // IMPORTANTE: amount.original deve ser em REAIS (não centavos)
                // O erro "deve ser maior que 1" se refere ao valor mínimo de R$ 1,00
                const amountInReais = Number(amount);
                if (amountInReais < 1) {
                    console.warn(`[PIX API] [${requestId}] ⚠️ Valor R$ ${amountInReais} é menor que o mínimo de R$ 1,00`);
                    throw new Error('O valor mínimo para PIX é R$ 1,00');
                }
                const payload = {
                    key: pixKey,
                    debtor: {
                        name: "Higher Global Payments",
                        cnpj: "",
                        cpf: ""
                    },
                    amount: {
                        original: amountInReais,
                        changeType: 0
                    },
                    calendar: {
                        expiration: 3600 // 1 hora em segundos
                    },
                    payerQuestion: "",
                    email: clientEmail,
                    clientRequestId: requestId,
                    locationId: 0,
                    additionalInformation: [
                        {
                            key: "info",
                            value: "Pagamento Higher"
                        }
                    ]
                };
                console.log(`[PIX API] [${requestId}] 💰 Valor do PIX: R$ ${amountInReais.toFixed(2)}`);
                console.log(`[PIX API] [${requestId}] 📤 Payload enviado para immediate/create:`, JSON.stringify(payload, null, 2));
                // Agora gerar o QR code PIX (dinâmico/imediato)
                const bankApiResponse = await fetch(`${API_BASE_URL}/v1/pix/cashin/immediate/create`, {
                    method: 'POST',
                    headers: {
                        'APIKEY': 'a492bdb0-838a-49c3-9e7e-ad3e9c1d24a7',
                        'Authorization': `Bearer ${jwtToken}`,
                        'X-Tenant': 'ab214c24-174e-4592-b780-1912d1137cc8',
                        'ServiceAccountName': 'adm',
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });
                if (!bankApiResponse.ok) {
                    const errorText = await bankApiResponse.text().catch(()=>'');
                    let errorData = {};
                    try {
                        errorData = errorText ? JSON.parse(errorText) : {};
                    } catch  {}
                    console.error(`[PIX API] [${requestId}] Erro na resposta da API:`, {
                        status: bankApiResponse.status,
                        statusText: bankApiResponse.statusText,
                        headers: Object.fromEntries(bankApiResponse.headers),
                        errorData: Object.keys(errorData).length ? errorData : errorText || '(sem corpo)',
                        errorsDetail: errorData?.errors ? JSON.parse(JSON.stringify(errorData.errors)) : undefined
                    });
                    throw new Error(`Erro na API: ${errorData.message || bankApiResponse.statusText || 'Desconhecido'}`);
                }
                const bankApiData = await bankApiResponse.json();
                console.log(`[PIX API] [${requestId}] ✅ Resposta da API recebida:`, JSON.stringify(bankApiData, null, 2));
                // Extrair dados do novo formato de resposta do immediate/create
                const transactionId = bankApiData.transactionId; // Campo principal
                const transactionIdentification = bankApiData.transactionIdentification; // Campo alternativo
                const pixCode = bankApiData.location?.emv; // QR Code EMV
                const status = bankApiData.status; // Status: WAITING_PAYMENT, etc
                const expirationSeconds = bankApiData.calendar?.expiration || 3600;
                // Validar se recebemos os dados essenciais
                if (!transactionId && !transactionIdentification) {
                    console.error(`[PIX API] [${requestId}] ❌ Resposta não contém transactionId ou transactionIdentification`);
                    throw new Error('API não retornou um ID de transação válido');
                }
                if (!pixCode) {
                    console.error(`[PIX API] [${requestId}] ❌ Resposta não contém location.emv (QR Code)`);
                    throw new Error('API não retornou o código PIX (EMV)');
                }
                // Usar transactionId como principal, transactionIdentification como fallback
                const finalTransactionId = transactionId || transactionIdentification;
                console.log(`[PIX API] [${requestId}] 📥 Dados extraídos da resposta:`);
                console.log(`[PIX API] [${requestId}]   - transactionId: ${transactionId}`);
                console.log(`[PIX API] [${requestId}]   - transactionIdentification: ${transactionIdentification || 'não retornado'}`);
                console.log(`[PIX API] [${requestId}]   - status: ${status}`);
                console.log(`[PIX API] [${requestId}]   - QR Code (EMV): ${pixCode.substring(0, 50)}...`);
                console.log(`[PIX API] [${requestId}]   - Expiração: ${expirationSeconds}s`);
                console.log(`[PIX API] [${requestId}] 🎯 Transaction ID final: ${finalTransactionId}`);
                console.log(`[PIX API] [${requestId}] 💡 Este ID será usado como 'reference' no extrato bancário`);
                // Calcular data de expiração baseada nos segundos retornados
                const expirationDate = new Date(Date.now() + expirationSeconds * 1000).toISOString();
                // Mapear a resposta da API para o formato esperado pelo frontend
                const qrCodeData = {
                    qrcode: pixCode,
                    qrcode_image: null,
                    transaction_id: finalTransactionId,
                    pix_code_hash: pixCode.substring(0, 50),
                    expiration_date: expirationDate,
                    // Informações adicionais para facilitar identificação posterior
                    amount: amount,
                    client_email: clientEmail,
                    created_at: bankApiData.createAt || new Date().toISOString(),
                    status: status,
                    // Informações da resposta da API para debug
                    api_response_fields: ("TURBOPACK compile-time truthy", 1) ? {
                        available_fields: Object.keys(bankApiData),
                        transactionId: transactionId,
                        transactionIdentification: transactionIdentification,
                        status: status,
                        revision: bankApiData.revision,
                        lastUpdate: bankApiData.lastUpdate,
                        final_transaction_id: finalTransactionId,
                        endpoint_used: 'immediate/create'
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