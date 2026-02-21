import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ObjectId } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import { binanceWithdraw, getDefaultNetworkForCoin, getWithdrawTxIdById } from '@/lib/binance';
import { getBooleanEnv, getEnv } from '@/lib/envHelper';
import { createHmac } from 'crypto';
import {calculateTotalWithdrawalAmount} from '@/lib/binanceUtils'

export const runtime = 'nodejs';

export async function PATCH(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const c = await cookies();
    const token = c.get('auth_token')?.value || '';
    const parts = token.split('.');
    if (parts.length !== 3) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    const data = `${parts[0]}.${parts[1]}`;
    const expected = createHmac('sha256', process.env.JWT_SECRET || 'dev-secret-change-me').update(data).digest('base64url');
    if (expected !== parts[2]) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    const bodyB64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = bodyB64 + '='.repeat((4 - (bodyB64.length % 4)) % 4);
    const jsonPayload = Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(jsonPayload);
    const roles: string[] = payload.roles || [];
    const canMutate = roles.includes('admin') || roles.includes('operacional');
    if (!canMutate) return NextResponse.json({ message: 'Permissão negada' }, { status: 403 });
    const body = await _req.json();
    const db = await getDb();
    const { id } = await params; // Aguarda params
    const _id = new ObjectId(id);

    // IMPORTANTE: Buscar a operação ORIGINAL antes de atualizar
    // Isso é crítico para evitar processar saque novamente em operações já processadas
    const original = await db.collection('operations').findOne({ _id });
    if (!original) {
      return NextResponse.json({ message: 'Operação não encontrada' }, { status: 404 });
    }

    // Verificar se a operação original já foi processada (tem binanceWithdrawalId)
    const wasAlreadyProcessed = original.binanceWithdrawalId && original.binanceWithdrawalId !== '';

    if (body.date) {
      body.date = new Date(body.date);
    }

    await db.collection('operations').updateOne({ _id }, { $set: body });

    // Lógica de disparo de saque Binance para operações concluídas com cripto
    // Regras:
    // - status === 'Concluída'
    // - currency ∈ { 'USDT', 'BTC', 'TRX', 'USDC', 'ETH' }
    // - Existem valor e endereço de carteira do cliente
    // - NÃO tem binanceWithdrawalId (não foi processado ainda)
    // - CRÍTICO: A operação original NÃO deve ter sido processada anteriormente
    
    // Busca a operação atualizada para verificar se precisa de saque
    const updated = await db.collection('operations').findOne({ _id });
    
    console.log(`🔍 DEBUG: Verificando operação ${id} para saque Binance:`, {
      status: updated?.status,
      currency: updated?.currency,
      currencyValue: updated?.currencyValue,
      customerWalletAddress: updated?.customerWalletAddress,
      customerWalletNetwork: updated?.customerWalletNetwork,
      binanceWithdrawalId: updated?.binanceWithdrawalId,
      operationType: updated?.operationType
    });
    
    const withdrawFlagRaw = getEnv('BINANCE_WITHDRAW_ENABLED');
    const IS_WITHDRAW_ENABLED = getBooleanEnv('BINANCE_WITHDRAW_ENABLED');
    
    // PROTEÇÃO CRÍTICA: Se a operação original já foi processada, NUNCA processar saque novamente
    // Mesmo que a atualização remova o binanceWithdrawalId ou mude outros campos
    if (wasAlreadyProcessed) {
      console.log(`⛔ Operação ${id} já foi processada anteriormente (binanceWithdrawalId: ${original.binanceWithdrawalId}). Editando apenas informações, sem processar saque novamente.`);
      return NextResponse.json({ ok: true });
    }
    
    if (updated?.status === 'Concluída' && IS_WITHDRAW_ENABLED) {
      console.log(`✅ Status "Concluída" detectado para operação ${id}`);
      
      const coin: 'USDT' | 'BTC' | 'TRX' | 'USDC' | 'ETH' |  undefined =
        updated?.currency && ['USDT', 'BTC', 'TRX', 'USDC', 'ETH'].includes(updated.currency)
          ? (updated.currency as 'USDT' | 'BTC' | 'TRX' | 'USDC' | 'ETH')
          : undefined;

      console.log(`🔍 DEBUG: Verificação de moeda:`, {
        currency: updated?.currency,
        isCrypto: coin ? 'SIM' : 'NÃO',
        coin
      });

      if (coin && updated?.currencyValue && updated?.customerWalletAddress && !updated?.binanceWithdrawalId) {
        // PROTEÇÃO CRÍTICA: Verificar se já existe uma operação similar que já foi processada
        // Isso previne que duas operações idênticas sejam atualizadas e ambas tentem fazer saque
        const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
        const existingProcessed = await db.collection('operations').findOne({
          _id: { $ne: _id },
          companyName: updated.companyName,
          currency: updated.currency,
          currencyValue: updated.currencyValue,
          customerWalletAddress: updated.customerWalletAddress,
          binanceWithdrawalId: { $exists: true, $ne: '' },
          date: { $gte: twoMinutesAgo }
        });

        //if (existingProcessed) {
          //console.log(`⚠️ Operação similar já foi processada com saque Binance. Cancelando processamento para ${id}:`, {
            //existingId: existingProcessed._id.toString(),
            //existingBinanceId: existingProcessed.binanceWithdrawalId
          //});
          // Não processa o saque, mas mantém a atualização da operação
          //return NextResponse.json({ ok: true });
        //}

        // LOCK ATÔMICO: Usar findOneAndUpdate para garantir que apenas uma operação processe o saque
        // Isso previne race conditions onde duas atualizações tentam processar simultaneamente
        const lockResult = await db.collection('operations').findOneAndUpdate(
          { 
            _id,
            binanceWithdrawalId: { $exists: false } // Só processa se ainda não tem binanceWithdrawalId
          },
          { 
            $set: { 
              binanceProcessingLock: true, // Flag temporária de lock
              binanceProcessingLockAt: new Date()
            } 
          },
          { returnDocument: 'after' }
        );

        // Se não conseguiu fazer o lock (já foi processado por outra thread), não processa
        if (!lockResult) {
          console.log(`⚠️ Operação ${id} já está sendo processada ou já foi processada. Pulando saque Binance.`);
          return NextResponse.json({ ok: true });
        }

        console.log(`✅ TODAS as condições atendidas para saque Binance na operação ${id}`);
        
        try {
          // Calcula o valor total incluindo a taxa de saque para logging
          const totalAmountForLog = await calculateTotalWithdrawalAmount(
            updated.currency,
            updated.currencyValue,
            updated.withdrawalFee || 0
          );
          console.log(`🔄 Iniciando saque Binance para operação ${id}:`, {
            coin,
            originalAmount: updated.currencyValue,
            withdrawalFeeUSD: updated.withdrawalFee || 0,
            totalAmount: totalAmountForLog,
            address: updated.customerWalletAddress,
            network: updated?.customerWalletNetwork || 'padrão'
          });

          // Usa a rede selecionada pelo usuário ou fallback para rede padrão
          const network = updated?.customerWalletNetwork || getDefaultNetworkForCoin(coin);
          // Calcula o valor total incluindo a taxa de saque
          const totalAmount = await calculateTotalWithdrawalAmount(
            updated.currency,
            updated.currencyValue,
            updated.withdrawalFee || 0
          );
          const amountStr = String(totalAmount);
          const result = await binanceWithdraw({
            coin,
            amount: amountStr,
            address: updated.customerWalletAddress,
            network,
            walletType: 0,
            name: updated.companyName?.slice(0, 20) || 'Cliente',
          });

          // VALIDAÇÃO CRÍTICA: Só salva se realmente tivermos um ID válido
          if (result?.id && result.id !== '') {
            // Usar findOneAndUpdate para garantir atomicidade e verificar se foi salvo corretamente
            const updateResult = await db.collection('operations').findOneAndUpdate(
              { _id },
              { 
                $set: { binanceWithdrawalId: result.id },
                $unset: { binanceProcessingLock: '', binanceProcessingLockAt: '' } // Remove flag de lock
              },
              { returnDocument: 'after' }
            );
            
            if (updateResult && updateResult.binanceWithdrawalId === result.id) {
              console.log(`✅ Saque Binance confirmado e salvo na operação ${id}. ID: ${result.id}`);
            } else {
              console.error(`❌ ERRO CRÍTICO: Falha ao salvar binanceWithdrawalId na operação ${id}. ID retornado: ${result.id}, mas não foi salvo no banco.`);
              // Tentar novamente com updateOne direto
              const retryResult = await db.collection('operations').updateOne(
                { _id },
                { $set: { binanceWithdrawalId: result.id } }
              );
              if (retryResult.modifiedCount > 0) {
                console.log(`✅ Retry bem-sucedido: binanceWithdrawalId salvo na operação ${id}`);
              } else {
                console.error(`❌ ERRO PERSISTENTE: Não foi possível salvar binanceWithdrawalId mesmo após retry para operação ${id}`);
              }
            }
          } else {
            console.error(`❌ Saque Binance falhou: ID inválido retornado para operação ${id}:`, result);
            // Remove flag de lock mesmo em caso de erro
            await db.collection('operations').updateOne(
              { _id },
              { $unset: { binanceProcessingLock: '', binanceProcessingLockAt: '' } }
            );
            // NÃO salva binanceWithdrawalId - operação fica sem confirmação de saque
          }
        } catch (withdrawError) {
          console.error(`❌ Erro ao realizar saque Binance para operação ${id}:`, withdrawError);
          // Remove flag de lock em caso de erro
          await db.collection('operations').updateOne(
            { _id },
            { $unset: { binanceProcessingLock: '', binanceProcessingLockAt: '' } }
          );
          // CRÍTICO: Não falha a atualização principal, mas NÃO salva binanceWithdrawalId
          // A operação fica "Concluída" mas SEM confirmação de saque
          // O usuário deve verificar manualmente o status do saque
        }
      } else {
        console.log(`❌ Condições NÃO atendidas para saque Binance na operação ${id}:`, {
          hasCoin: !!coin,
          hasCurrencyValue: !!updated?.currencyValue,
          hasCustomerWalletAddress: !!updated?.customerWalletAddress,
          hasBinanceWithdrawalId: !!updated?.binanceWithdrawalId
        });
      }
    } else {
      if (!IS_WITHDRAW_ENABLED) {
        console.log('⛔ Saque Binance desativado por configuração. Atualização segue sem disparar saque.', {
          flagValue: withdrawFlagRaw ?? '<indefinido>'
        });
      } else {
        console.log(`❌ Status NÃO é "Concluída" para operação ${id}. Status atual:`, updated?.status);
      }
    }
    
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('PATCH /api/operations/[id] error', error);
    return NextResponse.json({ message: 'Erro ao atualizar operação' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const c = await cookies();
    const token = c.get('auth_token')?.value || '';
    const parts = token.split('.');
    if (parts.length !== 3) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    const data = `${parts[0]}.${parts[1]}`;
    const expected = createHmac('sha256', process.env.JWT_SECRET || 'dev-secret-change-me').update(data).digest('base64url');
    if (expected !== parts[2]) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    const bodyB64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = bodyB64 + '='.repeat((4 - (bodyB64.length % 4)) % 4);
    const jsonPayload = Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(jsonPayload);
    const roles: string[] = payload.roles || [];
    const canMutate = roles.includes('admin') || roles.includes('operacional');
    if (!canMutate) return NextResponse.json({ message: 'Permissão negada' }, { status: 403 });
    const db = await getDb();
    const { id } = await params; // Aguarda params
    const _id = new ObjectId(id);
    await db.collection('operations').deleteOne({ _id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/operations/[id] error', error);
    return NextResponse.json({ message: 'Erro ao excluir operação' }, { status: 500 });
  }
}

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const c = await cookies();
    const token = c.get('auth_token')?.value || '';
    const parts = token.split('.');
    if (parts.length !== 3) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    const data = `${parts[0]}.${parts[1]}`;
    const expected = createHmac('sha256', process.env.JWT_SECRET || 'dev-secret-change-me').update(data).digest('base64url');
    if (expected !== parts[2]) return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    const bodyB64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = bodyB64 + '='.repeat((4 - (bodyB64.length % 4)) % 4);
    const jsonPayload = Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(jsonPayload);
    const roles: string[] = payload.roles || [];
    const canMutate = roles.includes('admin') || roles.includes('operacional');
    if (!canMutate) return NextResponse.json({ message: 'Permissão negada' }, { status: 403 });
    const body = await _req.json().catch(() => ({}));
    const { id } = await params;
    const db = await getDb();
    const _id = new ObjectId(id);
    const op = await db.collection('operations').findOne({ _id });
    if (!op) return NextResponse.json({ message: 'Operação não encontrada' }, { status: 404 });
    if (body?.action !== 'refreshTxId') return NextResponse.json({ message: 'Ação inválida' }, { status: 400 });

    const withdrawId: string | undefined = op.binanceWithdrawalId;
    if (!withdrawId || withdrawId === '') {
      return NextResponse.json({ message: 'Sem binanceWithdrawalId' }, { status: 400 });
    }
    const txId = await getWithdrawTxIdById(withdrawId);
    if (txId) {
      await db.collection('operations').updateOne({ _id }, { $set: { binanceTxId: txId } });
      return NextResponse.json({ txId });
    }
    return NextResponse.json({ txId: null });
  } catch (error) {
    console.error('POST /api/operations/[id] refreshTxId error', error);
    return NextResponse.json({ message: 'Erro ao atualizar txId' }, { status: 500 });
  }
}

