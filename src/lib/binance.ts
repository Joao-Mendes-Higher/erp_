import crypto from 'crypto';
import { getRequiredEnv } from '@/lib/envHelper';

type BinanceWithdrawParams = {
  coin: 'USDT' | 'BTC' | 'TRX' | 'USDC' | 'ETH';
  amount: string; // string para evitar problemas de precisão
  address: string;
  network?: string; // Ex.: 'TRX', 'BTC', 'BSC', 'ETH', 'ERC20'
  addressTag?: string; // Para moedas/com redes que exigem memo/tag
  name?: string; // etiqueta opcional
  walletType?: number; // 0: Spot, 1: Funding
};

type BinanceCoin = BinanceWithdrawParams['coin'];

const COIN_NETWORKS: Record<BinanceCoin, string[]> = {
  USDT: ['TRX', 'BSC', 'ETH', 'MATIC', 'ARBITRUM', 'SOL'],
  BTC: ['BTC'],
  TRX: ['TRX'],
  USDC: ['TRX', 'BSC', 'ETH', 'ARBITRUM', 'SOL'],
  ETH: ['ETH', 'ARBITRUM', 'OP'],
};

function signQuery(query: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(query).digest('hex');
}

// Função para obter timestamp sincronizado com servidor Binance
async function getBinanceTimestamp(): Promise<number> {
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

// Função de teste local para desenvolvimento
export async function binanceWithdrawTest(params: BinanceWithdrawParams): Promise<{ id?: string }> {
  console.log('🧪 TESTE LOCAL - Simulando saque Binance:', {
    coin: params.coin,
    amount: params.amount,
    address: params.address,
    network: params.network,
    name: params.name
  });

  // Simula delay de rede
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Gera ID único para teste
  const testId = `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  console.log('✅ TESTE LOCAL - Saque simulado com sucesso. ID:', testId);
  
  return { id: testId };
}

export async function binanceWithdraw(initialParams: BinanceWithdrawParams): Promise<{ id?: string }> {
  const apiKey = getRequiredEnv('BINANCE_API_KEY');
  const apiSecret = getRequiredEnv('BINANCE_API_SECRET');

  const baseUrl = process.env.BINANCE_API_BASE_URL || 'https://api.binance.com';
  const endpoint = '/sapi/v1/capital/withdraw/apply';

  // Obtém timestamp sincronizado com servidor Binance
  const timestamp = await getBinanceTimestamp();
  const recvWindow = 60_000; // 60 segundos para compensar diferenças de tempo

  const allowedNetworks = getNetworksForCoin(initialParams.coin);
  let network = initialParams.network;

  if (allowedNetworks.length > 0) {
    if (!network) {
      network = allowedNetworks[0];
      console.log(`ℹ️ Rede não informada para ${initialParams.coin}. Usando padrão: ${network}`);
    } else if (!allowedNetworks.includes(network)) {
      throw new Error(`Rede ${network} não suportada para ${initialParams.coin}. Redes válidas: ${allowedNetworks.join(', ')}`);
    }
  }

  // Constrói os parâmetros em um objeto para garantir ordem alfabética
  const params: Record<string, string> = {
    coin: initialParams.coin,
    amount: initialParams.amount,
    address: initialParams.address,
    timestamp: String(timestamp),
    recvWindow: String(recvWindow),
  };

  if (network) params.network = network;
  if (initialParams.addressTag) params.addressTag = initialParams.addressTag;
  if (initialParams.name) params.name = initialParams.name;
  if (typeof initialParams.walletType === 'number') params.walletType = String(initialParams.walletType);

  // Ordena os parâmetros alfabeticamente (requisito da Binance)
  const sortedKeys = Object.keys(params).sort();
  const queryString = sortedKeys
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    .join('&');

  // Calcula a assinatura ANTES de adicionar o signature
  const signature = signQuery(queryString, apiSecret);

  // Adiciona a assinatura e constrói a URL final
  const finalQueryString = `${queryString}&signature=${signature}`;
  const url = `${baseUrl}${endpoint}?${finalQueryString}`;

  console.log('🔐 Query string para assinatura:', queryString);
  console.log('🔐 Assinatura calculada:', signature.substring(0, 10) + '...');

  console.log('🚀 Executando saque Binance:', {
    coin: initialParams.coin,
    amount: initialParams.amount,
    address: initialParams.address,
    network,
    timestamp,
    recvWindow,
    serverTime: new Date(timestamp).toISOString()
  });

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'X-MBX-APIKEY': apiKey,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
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

export function getDefaultNetworkForCoin(coin: BinanceCoin): string | undefined {
  const networks = COIN_NETWORKS[coin];
  return networks?.[0];
}

export function getNetworksForCoin(coin: BinanceCoin): string[] {
  return COIN_NETWORKS[coin] ?? [];
}

// Consulta histórico de saques e tenta obter o txId on-chain para um id de saque específico
export async function getWithdrawTxIdById(withdrawId: string): Promise<string | null> {
  try {
    const apiKey = getRequiredEnv('BINANCE_API_KEY');
    const apiSecret = getRequiredEnv('BINANCE_API_SECRET');
    const baseUrl = process.env.BINANCE_API_BASE_URL || 'https://api.binance.com';
    const endpoint = '/sapi/v1/capital/withdraw/history';

    const timestamp = await getBinanceTimestamp();
    const recvWindow = 60_000;
    const params: Record<string, string> = {
      timestamp: String(timestamp),
      recvWindow: String(recvWindow),
      // Usa janela curta para reduzir resultados; Binance não tem filtro por id diretamente
      startTime: String(timestamp - 24 * 60 * 60 * 1000),
      endTime: String(timestamp + 60 * 1000),
      limit: '100',
    };
    const sortedKeys = Object.keys(params).sort();
    const queryString = sortedKeys.map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join('&');
    const signature = signQuery(queryString, apiSecret);
    const url = `${baseUrl}${endpoint}?${queryString}&signature=${signature}`;

    const res = await fetch(url, { method: 'GET', headers: { 'X-MBX-APIKEY': apiKey } });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      console.error('❌ Erro ao consultar histórico de saques Binance:', res.status, text);
      return null;
    }
    const arr = await res.json();
    if (!Array.isArray(arr)) return null;
    const match = arr.find((item: any) => item && (item.id === withdrawId || item.withdrawId === withdrawId));
    const txId: string | undefined = match?.txId;
    return txId && typeof txId === 'string' && txId.trim() !== '' ? txId : null;
  } catch (e) {
    console.error('❌ Falha ao obter txId por id de saque:', e);
    return null;
  }
}


