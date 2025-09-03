module.exports = {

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
async function binanceWithdraw(params) {
    // Em desenvolvimento, usa função de teste se não houver chaves configuradas
    if (("TURBOPACK compile-time value", "development") === 'development' && (!process.env.BINANCE_API_KEY || !process.env.BINANCE_API_SECRET)) {
        console.log('⚠️  Modo de teste ativado - usando simulação local');
        return binanceWithdrawTest(params);
    }
    const apiKey = getRequiredEnv('BINANCE_API_KEY');
    const apiSecret = getRequiredEnv('BINANCE_API_SECRET');
    const baseUrl = process.env.BINANCE_API_BASE_URL || 'https://api.binance.com';
    const endpoint = '/sapi/v1/capital/withdraw/apply';
    // Obtém timestamp sincronizado com servidor Binance
    const timestamp = await getBinanceTimestamp();
    const recvWindow = 60_000; // 60 segundos para compensar diferenças de tempo
    const searchParams = new URLSearchParams();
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
    // Regras simples e explícitas; ajuste conforme necessidade
    // USDT: rede TRON (TRX) por padrão para taxa baixa; BTC: mainnet; TRX: TRON
    if (coin === 'USDT') return 'TRX';
    if (coin === 'TRX') return 'TRX';
    if (coin === 'BTC') return 'BTC';
    return undefined;
}
}}),

};

//# sourceMappingURL=%5Broot-of-the-server%5D__4849b4e8._.js.map