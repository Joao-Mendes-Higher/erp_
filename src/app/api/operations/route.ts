import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDb } from '@/lib/mongodb';
import { getBooleanEnv, getEnv } from '@/lib/envHelper';
import { binanceWithdraw, getDefaultNetworkForCoin } from '@/lib/binance';
import { createHmac } from 'crypto';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const db = await getDb();
    const operations = await db
      .collection('operations')
      .find({})
      .sort({ date: -1 })
      .toArray();

    const payload = operations.map((op: any) => ({
      ...op,
      id: op._id.toString(),
      _id: undefined,
    }));

    return NextResponse.json(payload);
  } catch (error) {
    console.error('GET /api/operations error', error);
    return NextResponse.json({ message: 'Erro ao listar operações' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const c = await cookies();
    const token = c.get('auth_token')?.value || '';
    const parts = token.split('.');
    if (parts.length !== 3) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    const signedData = `${parts[0]}.${parts[1]}`;
    const sig = parts[2];
    const expected = createHmac('sha256', process.env.JWT_SECRET || 'dev-secret-change-me').update(signedData).digest('base64url');
    if (expected !== sig) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    const bodyB64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = bodyB64 + '='.repeat((4 - (bodyB64.length % 4)) % 4);
    const json = Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(json);
    const roles: string[] = payload.roles || [];
    const canMutate = roles.includes('admin') || roles.includes('operacional');
    if (!canMutate) return NextResponse.json({ message: 'Permissão negada' }, { status: 403 });
    const body = await request.json();

    // Normaliza a data
    if (body.date && !(body.date instanceof Date)) {
      body.date = new Date(body.date);
    }

    const db = await getDb();
    
    // Proteção contra duplicação: verificar se existe operação similar nos últimos 2 minutos
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const duplicateCheck = await db.collection('operations').findOne({
      companyName: body.companyName,
      currency: body.currency,
      currencyValue: body.currencyValue,
      customerWalletAddress: body.customerWalletAddress,
      date: { $gte: twoMinutesAgo }
    });
    
    if (duplicateCheck) {
      console.log(`⚠️ Tentativa de duplicação detectada para operação:`, {
        companyName: body.companyName,
        currency: body.currency,
        currencyValue: body.currencyValue,
        existingId: duplicateCheck._id.toString()
      });
      return NextResponse.json({ 
        message: 'Operação duplicada detectada. Aguarde pelo menos 1 minuto antes de criar uma nova operação similar.',
        duplicateId: duplicateCheck._id.toString()
      }, { status: 409 });
    }
    
    const result = await db.collection('operations').insertOne(body);

    // Lógica de disparo de saque Binance para operações criadas com status "Concluída"
    // Respeita flag BINANCE_WITHDRAW_ENABLED: se não for 'true', não dispara
    const withdrawFlagRaw = getEnv('BINANCE_WITHDRAW_ENABLED');
    const IS_WITHDRAW_ENABLED = getBooleanEnv('BINANCE_WITHDRAW_ENABLED');
    if (body.status === 'Concluída' && IS_WITHDRAW_ENABLED) {
      console.log(`🔍 DEBUG: Verificando operação criada ${result.insertedId} para saque Binance:`, {
        status: body.status,
        currency: body.currency,
        currencyValue: body.currencyValue,
        customerWalletAddress: body.customerWalletAddress,
        customerWalletNetwork: body.customerWalletNetwork,
        operationType: body.operationType
      });

      const coin: 'USDT' | 'BTC' | 'TRX' | 'USDC' | 'ETH' | undefined =
        body.currency && ['USDT', 'BTC', 'TRX', 'USDC', 'ETH'].includes(body.currency)
          ? (body.currency as 'USDT' | 'BTC' | 'TRX' | 'USDC' | 'ETH')
          : undefined;

      console.log(`🔍 DEBUG: Verificação de moeda:`, {
        currency: body.currency,
        isCrypto: coin ? 'SIM' : 'NÃO',
        coin
      });

      if (coin && body.currencyValue && body.customerWalletAddress) {
        console.log(`✅ TODAS as condições atendidas para saque Binance na operação criada ${result.insertedId}`);
        
        try {
          console.log(`🔄 Iniciando saque Binance para operação criada ${result.insertedId}:`, {
            coin,
            amount: body.currencyValue,
            address: body.customerWalletAddress,
            network: body.customerWalletNetwork || 'padrão'
          });

          // Usa a rede selecionada pelo usuário ou fallback para rede padrão
          const network = body.customerWalletNetwork || getDefaultNetworkForCoin(coin);
          const amountStr = String(body.currencyValue);
          const withdrawResult = await binanceWithdraw({
            coin,
            amount: amountStr,
            address: body.customerWalletAddress,
            network,
            walletType: 0,
            name: body.companyName?.slice(0, 20) || 'Cliente',
          });

          // VALIDAÇÃO CRÍTICA: Só salva se realmente tivermos um ID válido
          if (withdrawResult?.id && withdrawResult.id !== '') {
            await db.collection('operations').updateOne(
              { _id: result.insertedId }, 
              { $set: { binanceWithdrawalId: withdrawResult.id } }
            );
            console.log(`✅ Saque Binance confirmado e salvo na operação criada ${result.insertedId}. ID: ${withdrawResult.id}`);
          } else {
            console.error(`❌ Saque Binance falhou: ID inválido retornado para operação criada ${result.insertedId}:`, withdrawResult);
            // NÃO salva binanceWithdrawalId - operação fica sem confirmação de saque
          }
        } catch (withdrawError) {
          console.error(`❌ Erro ao realizar saque Binance para operação criada ${result.insertedId}:`, withdrawError);
          // CRÍTICO: Não falha a criação principal, mas NÃO salva binanceWithdrawalId
          // A operação fica "Concluída" mas SEM confirmação de saque
          // O usuário deve verificar manualmente o status do saque
        }
      } else {
        console.log(`❌ Condições NÃO atendidas para saque Binance na operação criada ${result.insertedId}:`, {
          hasCoin: !!coin,
          hasCurrencyValue: !!body.currencyValue,
          hasCustomerWalletAddress: !!body.customerWalletAddress
        });
      }
    } else {
      if (!IS_WITHDRAW_ENABLED) {
        console.log('⛔ Saque Binance desativado por configuração. Operação criada segue sem disparar saque.', {
          flagValue: withdrawFlagRaw ?? '<indefinido>'
        });
      } else {
        console.log(`ℹ️ Operação criada com status "${body.status}" - não dispara saque Binance`);
      }
    }

    return NextResponse.json({ ...body, id: result.insertedId.toString() }, { status: 201 });
  } catch (error) {
    console.error('POST /api/operations error', error);
    return NextResponse.json({ message: 'Erro ao criar operação' }, { status: 500 });
  }
}
