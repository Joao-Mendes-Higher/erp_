import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET() {
  try {
    console.log('🧪 TESTE: Iniciando teste com importação');
    
    // Teste de importação
    try {
      const { binanceWithdraw } = await import('@/lib/binance');
      console.log('🧪 TESTE: Função binanceWithdraw importada com sucesso');
      
      // Teste da função
      const result = await binanceWithdraw({
        coin: 'USDT',
        amount: '10',
        address: 'Txxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
        network: 'TRX',
        walletType: 0,
        name: 'Teste'
      });

      console.log('🧪 TESTE: Resultado da função binanceWithdraw:', result);

      return NextResponse.json({
        message: 'Teste da função binanceWithdraw concluído',
        result
      });

    } catch (importError) {
      console.error('🧪 TESTE: Erro na importação ou execução:', importError);
      return NextResponse.json({
        message: 'Erro na importação ou execução',
        error: importError instanceof Error ? importError.message : 'Erro desconhecido'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('🧪 TESTE: Erro geral no teste:', error);
    return NextResponse.json(
      { message: 'Erro geral no teste', error: error instanceof Error ? error.message : 'Erro desconhecido' }, 
      { status: 500 }
    );
  }
}
