import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDb } from '@/lib/mongodb';
import { getBooleanEnv, getEnv } from '@/lib/envHelper';
import { binanceWithdraw, getDefaultNetworkForCoin } from '@/lib/binance';
import { calculateTotalWithdrawalAmount } from '@/lib/binanceUtils';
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

    // Gerar IDs para tracking se não existirem
    if (!body.clientId && body.cnpj) {
      const normalizedCnpj = body.cnpj.replace(/\D/g, '');
      body.clientId = `CLI-${normalizedCnpj}`;
    }

    // Verificar se transactionId foi fornecido (para deduplicação precisa)
    const wasTransactionIdProvided = !!body.transactionId;

    if (!body.transactionId) {
      body.transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    }

    const db = await getDb();
    
    // Proteção contra duplicação: verificar se existe operação similar
    // IMPORTANTE: Só bloqueia se a operação anterior foi processada com sucesso (tem binanceWithdrawalId)
    
    let duplicateCheck;
    const duplicateWindow = new Date(Date.now() - 30 * 1000); // Janela de 30 segundos para evitar double-clicks

    if (wasTransactionIdProvided) {
      // Se o cliente enviou um ID, confiamos nele para deduplicação
      duplicateCheck = await db.collection('operations').findOne({
        transactionId: body.transactionId,
        binanceWithdrawalId: { $exists: true, $ne: '' }
      });
    } else {
      // Se não enviou ID, usamos heurística baseada no conteúdo, mas com janela curta (30s)
      duplicateCheck = await db.collection('operations').findOne({
        companyName: body.companyName,
        currency: body.currency,
        currencyValue: body.currencyValue,
        customerWalletAddress: body.customerWalletAddress,
        binanceWithdrawalId: { $exists: true, $ne: '' },
        date: { $gte: duplicateWindow }
      });
    }
    
    if (duplicateCheck) {
      console.log(`⚠️ Tentativa de duplicação detectada para operação:`, {
        companyName: body.companyName,
        currency: body.currency,
        currencyValue: body.currencyValue,
        existingId: duplicateCheck._id.toString(),
        hasBinanceWithdrawalId: !!duplicateCheck.binanceWithdrawalId,
        binanceWithdrawalId: duplicateCheck.binanceWithdrawalId
      });
      return NextResponse.json({ 
        message: 'Operação duplicada detectada. Já existe uma operação similar que foi processada com sucesso.',
        duplicateId: duplicateCheck._id.toString(),
        binanceWithdrawalId: duplicateCheck.binanceWithdrawalId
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
        // PROTEÇÃO CRÍTICA: Verificar se já existe uma operação similar que já foi processada
        // Isso previne que duas operações idênticas sejam criadas e ambas tentem fazer saque
        let existingProcessed;
        
        if (wasTransactionIdProvided) {
          existingProcessed = await db.collection('operations').findOne({
            _id: { $ne: result.insertedId },
            transactionId: body.transactionId,
            binanceWithdrawalId: { $exists: true, $ne: '' }
          });
        } else {
          existingProcessed = await db.collection('operations').findOne({
            _id: { $ne: result.insertedId },
            companyName: body.companyName,
            currency: body.currency,
            currencyValue: body.currencyValue,
            customerWalletAddress: body.customerWalletAddress,
            binanceWithdrawalId: { $exists: true, $ne: '' },
            date: { $gte: duplicateWindow }
          });
        }

        if (existingProcessed) {
          console.log(`⚠️ Operação similar já foi processada com saque Binance. Cancelando processamento para ${result.insertedId}:`, {
            existingId: existingProcessed._id.toString(),
            existingBinanceId: existingProcessed.binanceWithdrawalId
          });
          // Remove a operação duplicada que acabou de ser criada
          await db.collection('operations').deleteOne({ _id: result.insertedId });
          return NextResponse.json({ 
            message: 'Operação duplicada detectada. Já existe uma operação similar que foi processada.',
            duplicateId: existingProcessed._id.toString(),
            binanceWithdrawalId: existingProcessed.binanceWithdrawalId
          }, { status: 409 });
        }

        // LOCK ATÔMICO: Usar findOneAndUpdate para garantir que apenas uma operação processe o saque
        // Isso previne race conditions onde duas operações tentam processar simultaneamente
        const lockResult = await db.collection('operations').findOneAndUpdate(
          { 
            _id: result.insertedId,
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
          console.log(`⚠️ Operação ${result.insertedId} já está sendo processada ou já foi processada. Pulando saque Binance.`);
          return NextResponse.json({ ...body, id: result.insertedId.toString() }, { status: 201 });
        }

        console.log(`✅ TODAS as condições atendidas para saque Binance na operação criada ${result.insertedId}`);
        
        try {
          // Calcula o valor total incluindo a taxa de saque para logging
          const totalAmountForLog = await calculateTotalWithdrawalAmount(
            body.currency,
            body.currencyValue,
            body.withdrawalFee || 0
          );
          console.log(`🔄 Iniciando saque Binance para operação criada ${result.insertedId}:`, {
            coin,
            originalAmount: body.currencyValue,
            withdrawalFeeUSD: body.withdrawalFee || 0,
            totalAmount: totalAmountForLog,
            address: body.customerWalletAddress,
            network: body.customerWalletNetwork || 'padrão'
          });

          // Usa a rede selecionada pelo usuário ou fallback para rede padrão
          const network = body.customerWalletNetwork || getDefaultNetworkForCoin(coin);
          // Calcula o valor total incluindo a taxa de saque
          const totalAmount = await calculateTotalWithdrawalAmount(
            body.currency,
            body.currencyValue,
            body.withdrawalFee || 0
          );
          const amountStr = String(totalAmount);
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
            // Usar findOneAndUpdate para garantir atomicidade e verificar se foi salvo corretamente
            const updateResult = await db.collection('operations').findOneAndUpdate(
              { _id: result.insertedId },
              { 
                $set: { binanceWithdrawalId: withdrawResult.id },
                $unset: { binanceProcessingLock: '', binanceProcessingLockAt: '' } // Remove flag de lock
              },
              { returnDocument: 'after' }
            );
            
            if (updateResult && updateResult.binanceWithdrawalId === withdrawResult.id) {
              console.log(`✅ Saque Binance confirmado e salvo na operação criada ${result.insertedId}. ID: ${withdrawResult.id}`);
            } else {
              console.error(`❌ ERRO CRÍTICO: Falha ao salvar binanceWithdrawalId na operação criada ${result.insertedId}. ID retornado: ${withdrawResult.id}, mas não foi salvo no banco.`);
              // Tentar novamente com updateOne direto
              const retryResult = await db.collection('operations').updateOne(
                { _id: result.insertedId },
                { $set: { binanceWithdrawalId: withdrawResult.id } }
              );
              if (retryResult.modifiedCount > 0) {
                console.log(`✅ Retry bem-sucedido: binanceWithdrawalId salvo na operação ${result.insertedId}`);
              } else {
                console.error(`❌ ERRO PERSISTENTE: Não foi possível salvar binanceWithdrawalId mesmo após retry para operação ${result.insertedId}`);
              }
            }
          } else {
            console.error(`❌ Saque Binance falhou: ID inválido retornado para operação criada ${result.insertedId}:`, withdrawResult);
            // Remove flag de lock mesmo em caso de erro
            await db.collection('operations').updateOne(
              { _id: result.insertedId },
              { $unset: { binanceProcessingLock: '', binanceProcessingLockAt: '' } }
            );
            // NÃO salva binanceWithdrawalId - operação fica sem confirmação de saque
          }
        } catch (withdrawError) {
          console.error(`❌ Erro ao realizar saque Binance para operação criada ${result.insertedId}:`, withdrawError);
          // Remove flag de lock em caso de erro
          await db.collection('operations').updateOne(
            { _id: result.insertedId },
            { $unset: { binanceProcessingLock: '', binanceProcessingLockAt: '' } }
          );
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
