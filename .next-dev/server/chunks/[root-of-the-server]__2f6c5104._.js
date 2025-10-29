module.exports = {

"[project]/.next-internal/server/app/api/accountmanager/showstatements/route/actions.js [app-rsc] (server actions loader, ecmascript)": (function(__turbopack_context__) {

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
"[project]/src/app/api/accountmanager/showstatements/route.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "GET": (()=>GET)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
function logError(message, error, requestInfo) {
    console.error(`[PIX Status API] ${message}`, {
        error: error instanceof Error ? {
            message: error.message,
            stack: error.stack,
            name: error.name
        } : error,
        timestamp: new Date().toISOString(),
        requestInfo
    });
}
// Função para fazer login e obter token JWT (reutilizada do endpoint de criação)
async function authenticateWithHigher(requestId) {
    const API_BASE_URL = 'https://api.production.higher.systems';
    console.log(`[PIX Status API] [${requestId}] Fazendo login na Higher API...`);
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
        console.error(`[PIX Status API] [${requestId}] Erro no login:`, {
            status: loginResponse.status,
            statusText: loginResponse.statusText,
            errorData
        });
        throw new Error(`Erro no login: ${errorData.message || loginResponse.statusText || 'Desconhecido'}`);
    }
    // A API retorna o token JWT diretamente como texto, não como JSON
    const token = await loginResponse.text();
    if (!token || token.trim() === '') {
        console.error(`[PIX Status API] [${requestId}] Token vazio na resposta do login`);
        throw new Error('Token vazio na resposta do login');
    }
    console.log(`[PIX Status API] [${requestId}] Login realizado com sucesso`);
    return token;
}
async function GET(request) {
    const requestId = crypto.randomUUID();
    try {
        const { searchParams } = new URL(request.url);
        const clientEmail = searchParams.get("clientEmail");
        const transactionId = searchParams.get("transactionId");
        const pixAmount = searchParams.get("pixAmount");
        console.log(`[PIX Status API] [${requestId}] Verificando status para transação: ${transactionId}, cliente: ${clientEmail}`);
        if (!clientEmail || typeof clientEmail !== 'string' || !clientEmail.includes('@')) {
            console.log(`[PIX Status API] [${requestId}] E-mail inválido: ${clientEmail}`);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: false,
                error: "E-mail do cliente inválido",
                requestId
            }, {
                status: 400
            });
        }
        if (!transactionId || typeof transactionId !== 'string') {
            console.log(`[PIX Status API] [${requestId}] ID de transação inválido: ${transactionId}`);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: false,
                error: "ID da transação inválido",
                requestId
            }, {
                status: 400
            });
        }
        try {
            const API_BASE_URL = 'https://api.production.higher.systems';
            console.log(`[PIX Status API] [${requestId}] Consultando status real do pagamento para transação ${transactionId}`);
            const jwtToken = await authenticateWithHigher(requestId);
            console.log(`[PIX Status API] [${requestId}] Consultando API: ${API_BASE_URL}/v1/accountmanager/showstatements`);
            const today = new Date().toISOString().split('T')[0];
            console.log(`[PIX Status API] [${requestId}] Período de busca: ${today} (apenas hoje)`);
            const apiResponse = await fetch(`${API_BASE_URL}/v1/accountmanager/showstatements?email=${encodeURIComponent(clientEmail)}&transactionId=${encodeURIComponent(transactionId)}&startDate=${today}&endDate=${today}`, {
                method: 'GET',
                headers: {
                    'APIKEY': 'a492bdb0-838a-49c3-9e7e-ad3e9c1d24a7',
                    'Authorization': `Bearer ${jwtToken}`,
                    'X-Tenant': 'ab214c24-174e-4592-b780-1912d1137cc8',
                    'ServiceAccountName': 'adm',
                    'Content-Type': 'application/json'
                }
            });
            if (!apiResponse.ok) {
                const errorData = await apiResponse.json().catch(()=>({}));
                console.error(`[PIX Status API] [${requestId}] Erro na resposta da API:`, {
                    status: apiResponse.status,
                    statusText: apiResponse.statusText,
                    errorData
                });
                throw new Error(`Erro na API: ${errorData.message || apiResponse.statusText || 'Desconhecido'}`);
            }
            const apiData = await apiResponse.json();
            console.log(`[PIX Status API] [${requestId}] Resposta da API recebida:`, apiData);
            // Procurar pela transação específica na lista de transações
            const transactions = apiData.transactions || [];
            console.log(`[PIX Status API] [${requestId}] 🔍 Buscando transação por transaction_id...`);
            console.log(`[PIX Status API] [${requestId}] Transaction ID: ${transactionId}`);
            console.log(`[PIX Status API] [${requestId}] Total de transações no extrato: ${transactions.length}`);
            // VALIDAÇÃO ÚNICA: Busca apenas por transaction_id = reference no extrato
            // Isso evita falsos positivos ao encontrar outros pagamentos com mesmo valor
            let specificTransaction = null;
            let identificationMethod = 'not_found';
            // ÚNICA ESTRATÉGIA: Buscar por reference === transaction_id
            specificTransaction = transactions.find((tx)=>tx.reference === transactionId);
            if (specificTransaction) {
                identificationMethod = 'bank_reference';
                console.log(`[PIX Status API] [${requestId}] ✅ PAGAMENTO CONFIRMADO`);
                console.log(`[PIX Status API] [${requestId}] Reference: ${specificTransaction.reference}`);
                console.log(`[PIX Status API] [${requestId}] Valor: ${specificTransaction.amount || specificTransaction.value}`);
                console.log(`[PIX Status API] [${requestId}] Data: ${specificTransaction.entry_date || specificTransaction.date}`);
                console.log(`[PIX Status API] [${requestId}] Descrição: ${specificTransaction.description}`);
            } else {
                console.log(`[PIX Status API] [${requestId}] ❌ PAGAMENTO NÃO ENCONTRADO`);
                console.log(`[PIX Status API] [${requestId}] Transaction ID "${transactionId}" não encontrado como reference no extrato`);
                console.log(`[PIX Status API] [${requestId}] Status: PENDENTE (aguardando processamento do banco)`);
            }
            // Mapear a resposta da API para o formato esperado pelo frontend
            const paymentStatus = {
                transaction_id: transactionId,
                status: specificTransaction ? "paid" : "pending",
                payment_date: specificTransaction?.entry_date || specificTransaction?.date || specificTransaction?.created_at || null,
                amount: specificTransaction ? parseFloat((specificTransaction.amount || specificTransaction.value || '0').toString().replace(/[R$\s]/g, '').replace(',', '.')) : pixAmount ? parseFloat(pixAmount) : 0,
                client_email: clientEmail,
                reference: specificTransaction?.reference || specificTransaction?.id || null,
                description: specificTransaction?.description || null,
                // Campos adicionais para melhor rastreamento
                bank_transaction_id: specificTransaction?.id || specificTransaction?.transaction_id || null,
                bank_reference: specificTransaction?.reference || null,
                bank_status: specificTransaction?.status || null,
                reference_type: specificTransaction?.reference_type || specificTransaction?.type || null,
                // Informações de debug (apenas em desenvolvimento)
                debug_info: ("TURBOPACK compile-time truthy", 1) ? {
                    total_transactions_found: transactions.length,
                    search_method_used: identificationMethod,
                    provided_amount: pixAmount,
                    transaction_id_length: transactionId.length,
                    transaction_id_first_50: transactionId.substring(0, 50),
                    search_parameters: {
                        transactionId,
                        pixAmount,
                        clientEmail
                    }
                } : ("TURBOPACK unreachable", undefined)
            };
            console.log(`[PIX Status API] [${requestId}] Status retornado:`, paymentStatus);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: true,
                data: paymentStatus,
                requestId
            });
        } catch (serviceError) {
            logError("Erro ao comunicar com serviço bancário para verificar status do PIX", serviceError, {
                requestId,
                transactionId,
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
        logError("Erro não esperado ao verificar status do PIX", error, {
            requestId
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: false,
            error: "Falha ao processar a requisição de verificação de PIX",
            requestId,
            details: ("TURBOPACK compile-time truthy", 1) ? error instanceof Error ? error.message : String(error) : ("TURBOPACK unreachable", undefined)
        }, {
            status: 500
        });
    }
}
}}),

};

//# sourceMappingURL=%5Broot-of-the-server%5D__2f6c5104._.js.map