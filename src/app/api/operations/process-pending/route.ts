import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { binanceWithdraw, getDefaultNetworkForCoin, getWithdrawTxIdById } from '@/lib/binance';
import { calculateTotalWithdrawalAmount } from '@/lib/binanceUtils';
import { getBooleanEnv, getEnv } from '@/lib/envHelper';

export const runtime = 'nodejs';

// Rota para processar TODAS as operações "Concluída" pendentes de saque Binance
export async function POST() {
  try {
    // Respeita flag BINANCE_WITHDRAW_ENABLED: se não for 'true', não processa nada
    const withdrawFlagRaw = getEnv('BINANCE_WITHDRAW_ENABLED');
    if (!getBooleanEnv('BINANCE_WITHDRAW_ENABLED')) {
      return NextResponse.json({
        message: 'Processamento de pendentes ignorado: saques desativados por configuração.',
        flagValue: withdrawFlagRaw ?? '<indefinido>'
      });
    }

    const db = await getDb();
    
    // Busca todas as operações "Concluída" com cripto que não têm binanceWithdrawalId
    const pendingOperations = await db.collection('operations').find({
      status: 'Concluída',
      currency: { $in: ['USDT', 'BTC', 'TRX', 'USDC', 'ETH'] },
      customerWalletAddress: { $exists: true, $ne: '' },
      binanceWithdrawalId: { $exists: false }
    }).toArray();

    console.log(`🔄 Encontradas ${pendingOperations.length} operações pendentes de saque Binance`);

    const results = {
      processed: 0,
      success: 0,
      errors: 0,
      details: [] as any[]
    };

    for (const operation of pendingOperations) {
      try {
        const coin = operation.currency as 'USDT' | 'BTC' | 'TRX' | 'USDC' | 'ETH';
        const network = operation.customerWalletNetwork || getDefaultNetworkForCoin(coin);
        // Calcula o valor total incluindo a taxa de saque
        const totalAmount = await calculateTotalWithdrawalAmount(
          operation.currency,
          operation.currencyValue,
          operation.withdrawalFee || 0
        );
        const amountStr = String(totalAmount);
        
        console.log(`🔄 Processando operação ${operation._id}:`, {
          coin: operation.currency,
          originalAmount: operation.currencyValue,
          withdrawalFeeUSD: operation.withdrawalFee || 0,
          totalAmount,
          address: operation.customerWalletAddress,
          network: network || 'padrão'
        });

        const result = await binanceWithdraw({
          coin,
          amount: amountStr,
          address: operation.customerWalletAddress,
          network,
          walletType: 0,
          name: operation.companyName?.slice(0, 20) || 'Cliente',
        });

        // VALIDAÇÃO CRÍTICA: Só salva se realmente tivermos um ID válido
        if (result?.id && result.id !== '') {
          // Usar findOneAndUpdate para garantir atomicidade e verificar se foi salvo corretamente
          const updateResult = await db.collection('operations').findOneAndUpdate(
            { _id: operation._id },
            { $set: { binanceWithdrawalId: result.id } },
            { returnDocument: 'after' }
          );
          
          let savedSuccessfully = false;
          
          if (updateResult && updateResult.binanceWithdrawalId === result.id) {
            console.log(`✅ Saque Binance confirmado para operação ${operation._id}. ID: ${result.id}`);
            savedSuccessfully = true;
          } else {
            console.error(`❌ ERRO CRÍTICO: Falha ao salvar binanceWithdrawalId na operação ${operation._id}. ID retornado: ${result.id}, mas não foi salvo no banco.`);
            // Tentar novamente com updateOne direto
            const retryResult = await db.collection('operations').updateOne(
              { _id: operation._id },
              { $set: { binanceWithdrawalId: result.id } }
            );
            if (retryResult.modifiedCount > 0) {
              console.log(`✅ Retry bem-sucedido: binanceWithdrawalId salvo na operação ${operation._id}`);
              savedSuccessfully = true;
            } else {
              console.error(`❌ ERRO PERSISTENTE: Não foi possível salvar binanceWithdrawalId mesmo após retry para operação ${operation._id}`);
              results.errors++;
              results.details.push({
                operationId: operation._id,
                status: 'error',
                error: 'Falha ao salvar binanceWithdrawalId no banco de dados',
                coin,
                amount: amountStr
              });
              results.processed++;
              continue; // Pula para próxima operação
            }
          }
          
          // Só continua processando (txId, etc) se salvou com sucesso
          if (!savedSuccessfully) {
            results.processed++;
            continue;
          }

          // Tentar obter o txId on-chain imediatamente
          try {
            const txId = await getWithdrawTxIdById(result.id);
            if (txId) {
              await db.collection('operations').updateOne(
                { _id: operation._id },
                { $set: { binanceTxId: txId } }
              );
              console.log(`🔗 txId on-chain localizado para ${operation._id}: ${txId}`);
            } else {
              console.log(`ℹ️ txId ainda não disponível para ${operation._id}. Será possível consultar posteriormente.`);
            }
          } catch (txErr) {
            console.error(`❌ Erro ao buscar txId para operação ${operation._id}:`, txErr);
          }
          
          results.success++;
          results.details.push({
            operationId: operation._id,
            status: 'success',
            binanceId: result.id,
            coin,
            amount: amountStr
          });
        } else {
          console.error(`❌ Saque Binance falhou: ID inválido para operação ${operation._id}:`, result);
          results.errors++;
          results.details.push({
            operationId: operation._id,
            status: 'error',
            error: 'ID inválido retornado pela Binance',
            coin,
            amount: amountStr
          });
        }

        results.processed++;

      } catch (error) {
        console.error(`❌ Erro ao processar operação ${operation._id}:`, error);
        results.errors++;
        results.details.push({
          operationId: operation._id,
          status: 'error',
          error: error instanceof Error ? error.message : 'Erro desconhecido',
          coin: operation.currency,
          amount: operation.currencyValue
        });
      }
    }

    console.log(`✅ Processamento concluído:`, results);

    return NextResponse.json({
      message: 'Processamento de operações pendentes concluído',
      summary: results
    });

  } catch (error) {
    console.error('❌ Erro ao processar operações pendentes:', error);
    return NextResponse.json(
      { message: 'Erro ao processar operações pendentes', error: error instanceof Error ? error.message : 'Erro desconhecido' }, 
      { status: 500 }
    );
  }
}
