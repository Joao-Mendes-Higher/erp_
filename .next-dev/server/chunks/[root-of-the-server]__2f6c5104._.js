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
            const endDate = new Date();
            const startDate = new Date();
            startDate.setDate(endDate.getDate() - 15);
            const apiResponse = await fetch(`${API_BASE_URL}/v1/accountmanager/showstatements?email=${encodeURIComponent(clientEmail)}&transactionId=${encodeURIComponent(transactionId)}&startDate=${startDate.toISOString().split('T')[0]}&endDate=${endDate.toISOString().split('T')[0]}`, {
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
            console.log(`[PIX Status API] [${requestId}] Buscando transação ID: ${transactionId}`);
            console.log(`[PIX Status API] [${requestId}] Total de transações encontradas: ${transactions.length}`);
            // Função para normalizar valores BRL corretamente
            const normalizeBrl = (s)=>{
                return parseFloat(s.toString().replace(/[R$\s]/g, '') // remove R$, espaços
                .replace(/\./g, '') // remove separador de milhar
                .replace(',', '.') // converte decimal para ponto
                );
            };
            // ESTRATÉGIA MELHORADA: Múltiplas formas de identificação única com logs detalhados
            let specificTransaction = null;
            let identificationMethod = 'not_found';
            console.log(`[PIX Status API] [${requestId}] 🔍 Iniciando busca por transação...`);
            console.log(`[PIX Status API] [${requestId}] Parâmetros de busca:`, {
                transactionId: transactionId,
                pixAmount: pixAmount,
                transactionIdLength: transactionId.length,
                transactionIdFirst50: transactionId.substring(0, 50)
            });
            // 1. Buscar por reference do banco (transactionIdentification enviado na criação)
            console.log(`[PIX Status API] [${requestId}] 🔍 Estratégia 1: Busca por reference do banco...`);
            console.log(`[PIX Status API] [${requestId}] Procurando por reference: ${transactionId}`);
            specificTransaction = transactions.find((tx)=>tx.reference === transactionId);
            if (specificTransaction) {
                identificationMethod = 'bank_reference';
                console.log(`[PIX Status API] [${requestId}] ✅ Encontrado por reference do banco: ${specificTransaction.reference}`);
            } else {
                console.log(`[PIX Status API] [${requestId}] ❌ Não encontrado por reference do banco`);
            }
            if (!specificTransaction) {
                // 2. Buscar por ID alternativo (transaction_id, id)
                console.log(`[PIX Status API] [${requestId}] 🔍 Estratégia 2: Busca por ID alternativo...`);
                specificTransaction = transactions.find((tx)=>tx.transaction_id === transactionId || tx.id === transactionId);
                if (specificTransaction) {
                    identificationMethod = 'alternative_id';
                    console.log(`[PIX Status API] [${requestId}] ✅ Encontrado por ID alternativo: ${specificTransaction.transaction_id || specificTransaction.id}`);
                } else {
                    console.log(`[PIX Status API] [${requestId}] ❌ Não encontrado por ID alternativo`);
                    // 3. Buscar por código PIX parcial (primeiros 50 caracteres)
                    console.log(`[PIX Status API] [${requestId}] 🔍 Estratégia 3: Busca por código PIX parcial...`);
                    const pixCodePartial = transactionId.substring(0, 50);
                    specificTransaction = transactions.find((tx)=>{
                        const matchesPix = tx.pix_code?.startsWith(pixCodePartial);
                        const matchesQr = tx.qr_code?.startsWith(pixCodePartial);
                        const matchesDesc = tx.description?.includes(pixCodePartial);
                        if (matchesPix || matchesQr || matchesDesc) {
                            console.log(`[PIX Status API] [${requestId}] 🎯 Match encontrado:`, {
                                tx_id: tx.id || tx.reference,
                                matchesPix,
                                matchesQr,
                                matchesDesc,
                                pix_code_sample: tx.pix_code?.substring(0, 50),
                                qr_code_sample: tx.qr_code?.substring(0, 50),
                                description: tx.description
                            });
                            return true;
                        }
                        return false;
                    });
                    if (specificTransaction) {
                        identificationMethod = 'partial_pix_code';
                        console.log(`[PIX Status API] [${requestId}] ✅ Encontrado por código PIX parcial`);
                    } else {
                        console.log(`[PIX Status API] [${requestId}] ❌ Não encontrado por código PIX parcial`);
                        // 4. ESTRATÉGIA INTELIGENTE: Combinar valor + data + tipo para identificação única
                        if (pixAmount && parseFloat(pixAmount) > 0) {
                            console.log(`[PIX Status API] [${requestId}] 🔍 Estratégia 4: Busca por valor + data + tipo...`);
                            const targetAmount = parseFloat(pixAmount);
                            // Buscar nos últimos 3 dias
                            const today = new Date().toISOString().split('T')[0];
                            const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                            const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                            console.log(`[PIX Status API] [${requestId}] 🔍 Buscando por valor R$ ${targetAmount} nos últimos 3 dias (${twoDaysAgo} a ${today})`);
                            // Primeiro, vamos analisar todas as transações recentes
                            const recentTransactions = transactions.filter((tx)=>{
                                const txDate = tx.entry_date || tx.date || tx.created_at;
                                return txDate === today || txDate === yesterday || txDate === twoDaysAgo;
                            });
                            console.log(`[PIX Status API] [${requestId}] 📊 Transações recentes encontradas: ${recentTransactions.length}`);
                            // Buscar depósitos PIX com valor exato na janela de tempo
                            const recentPixDeposits = recentTransactions.filter((tx)=>{
                                const isPixDeposit = tx.reference_type === 'Deposit' && (tx.description?.includes('QRCODE') || tx.description?.includes('PIX') || tx.type?.toLowerCase().includes('pix'));
                                if (!isPixDeposit) return false;
                                // Verificar valor com tolerância mínima usando função corrigida
                                const txAmountStr = tx.amount || tx.value || '0';
                                const txAmount = normalizeBrl(txAmountStr);
                                const amountMatch = Math.abs(txAmount - targetAmount) < 0.01;
                                if (amountMatch) {
                                    console.log(`[PIX Status API] [${requestId}] 🎯 Depósito PIX com valor correspondente:`, {
                                        tx_id: tx.id || tx.reference,
                                        amount: txAmount,
                                        target_amount: targetAmount,
                                        date: tx.entry_date || tx.date || tx.created_at,
                                        description: tx.description
                                    });
                                }
                                return amountMatch;
                            });
                            console.log(`[PIX Status API] [${requestId}] 📊 Depósitos PIX com valor correspondente: ${recentPixDeposits.length}`);
                            if (recentPixDeposits.length === 1) {
                                specificTransaction = recentPixDeposits[0];
                                identificationMethod = 'amount_and_date_unique';
                                console.log(`[PIX Status API] [${requestId}] ✅ Identificado pagamento único por valor+data: ${specificTransaction.reference || specificTransaction.id}`);
                            } else if (recentPixDeposits.length > 1) {
                                // Se há múltiplos com mesmo valor, pegar o mais recente
                                specificTransaction = recentPixDeposits.sort((a, b)=>{
                                    const dateA = new Date(a.entry_date || a.date || a.created_at).getTime();
                                    const dateB = new Date(b.entry_date || b.date || b.created_at).getTime();
                                    return dateB - dateA; // Mais recente primeiro
                                })[0];
                                identificationMethod = 'amount_and_date_multiple';
                                console.log(`[PIX Status API] [${requestId}] ⚠️ Múltiplos pagamentos encontrados (${recentPixDeposits.length}), usando o mais recente: ${specificTransaction.reference || specificTransaction.id}`);
                            } else {
                                console.log(`[PIX Status API] [${requestId}] ❌ Nenhum depósito PIX encontrado com valor R$ ${targetAmount}`);
                                // Log adicional para debug: mostrar todos os depósitos PIX recentes
                                const allRecentPixDeposits = recentTransactions.filter((tx)=>tx.reference_type === 'Deposit' && (tx.description?.includes('QRCODE') || tx.description?.includes('PIX') || tx.type?.toLowerCase().includes('pix')));
                                console.log(`[PIX Status API] [${requestId}] 📋 Todos os depósitos PIX recentes (${allRecentPixDeposits.length}):`, allRecentPixDeposits.map((tx)=>({
                                        id: tx.id || tx.reference,
                                        amount: tx.amount || tx.value,
                                        normalized_amount: normalizeBrl(tx.amount || tx.value || '0'),
                                        date: tx.entry_date || tx.date || tx.created_at,
                                        description: tx.description?.substring(0, 100)
                                    })));
                            }
                        } else {
                            console.log(`[PIX Status API] [${requestId}] ❌ Valor do PIX não fornecido - não é possível identificar pagamento sem valor de referência`);
                        }
                    }
                }
            }
            console.log(`[PIX Status API] [${requestId}] Resultado da busca: ${specificTransaction ? '✅ ENCONTRADA' : '❌ NÃO ENCONTRADA'}`);
            if (specificTransaction) {
                console.log(`[PIX Status API] [${requestId}] 📋 Detalhes da transação encontrada:`, {
                    id: specificTransaction.id || specificTransaction.reference,
                    reference: specificTransaction.reference,
                    amount: specificTransaction.amount || specificTransaction.value,
                    description: specificTransaction.description,
                    entry_date: specificTransaction.entry_date || specificTransaction.date,
                    reference_type: specificTransaction.reference_type || specificTransaction.type,
                    status: specificTransaction.status,
                    created_at: specificTransaction.created_at
                });
            } else {
                console.log(`[PIX Status API] [${requestId}] ⚠️ ATENÇÃO: Pagamento PIX não encontrado no extrato`);
                console.log(`[PIX Status API] [${requestId}] Possíveis causas:`);
                console.log(`[PIX Status API] [${requestId}] - Pagamento ainda não foi processado pelo banco`);
                console.log(`[PIX Status API] [${requestId}] - Identificador da transação está incorreto`);
                console.log(`[PIX Status API] [${requestId}] - Valor do PIX não foi fornecido para identificação`);
                console.log(`[PIX Status API] [${requestId}] - Pagamento foi feito em data anterior aos últimos 2 dias`);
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