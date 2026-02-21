import { unifiedExchangeService } from '@/services/unifiedExchangeService';

/**
 * Calcula o valor total para saque na Binance, somando o valor da operação com a taxa de saque convertida
 * @param currency Moeda da operação (ex: 'USDT', 'BTC', 'TRX')
 * @param currencyValue Valor da operação na moeda especificada
 * @param withdrawalFee Taxa de saque em USD (opcional, padrão 0)
 * @returns Valor total na moeda da operação para enviar à Binance
 */
export async function calculateTotalWithdrawalAmount(
  currency: string,
  currencyValue: number,
  withdrawalFee: number = 0
): Promise<number> {
  // Se não há taxa de saque, retorna apenas o valor da operação
  if (!withdrawalFee || withdrawalFee <= 0) {
    return currencyValue;
  }

  // Se a moeda já é USD/USDT/USDC, não precisa converter
  if (currency === 'USD' || currency === 'USDT' || currency === 'USDC') {
    return currencyValue + withdrawalFee;
  }

  // Busca a cotação da moeda
  const rate = await unifiedExchangeService.getRate(currency.toUpperCase());
  
  if (!rate || !rate.rateToUSD || rate.rateToUSD <= 0) {
    console.warn(`⚠️ Não foi possível obter cotação para ${currency}. Usando apenas valor da operação sem taxa de saque.`);
    return currencyValue;
  }

  // Converte a taxa de saque de USD para a moeda da operação
  // Se 1 CURRENCY = X USD, então 1 USD = 1/X CURRENCY
  // Portanto, withdrawalFee USD = withdrawalFee / X CURRENCY
  const feeInCurrency = withdrawalFee / rate.rateToUSD;
  
  // Arredonda conforme a moeda
  let totalAmount: number;
  if (currency === 'BTC') {
    totalAmount = Math.round((currencyValue + feeInCurrency) * 100000000) / 100000000;
  } else if (currency === 'TRX') {
    totalAmount = Math.round(currencyValue + feeInCurrency);
  } else {
    totalAmount = Math.round((currencyValue + feeInCurrency) * 100) / 100;
  }

  console.log(`💰 Cálculo de saque Binance:`, {
    currency,
    currencyValue,
    withdrawalFeeUSD: withdrawalFee,
    feeInCurrency,
    totalAmount
  });

  return totalAmount;
}
