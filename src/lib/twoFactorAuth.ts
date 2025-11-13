/**
 * Sistema de 2FA para operações cripto
 * Requer confirmação de dois telefones cadastrados antes de executar saque/depósito
 */

export type TwoFactorPhone = {
  id: string;
  phone: string;
  name: string;
  isActive: boolean;
  createdAt: Date;
};

export type TwoFactorSession = {
  id: string;
  operationId: string;
  phone1: string;
  phone2: string;
  code1?: string;
  code2?: string;
  code1Verified: boolean;
  code2Verified: boolean;
  code1SentAt?: Date;
  code2SentAt?: Date;
  code1VerifiedAt?: Date;
  code2VerifiedAt?: Date;
  expiresAt: Date;
  createdAt: Date;
  status: 'pending' | 'verified' | 'expired' | 'failed';
};

/**
 * Gera um código de 6 dígitos
 */
export function generate2FACode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Verifica se uma moeda requer 2FA
 */
export function requires2FA(currency: string): boolean {
  const cryptoCurrencies = ['USDC', 'USDT', 'TRX', 'BTC', 'ETH'];
  return cryptoCurrencies.includes(currency.toUpperCase());
}

/**
 * Valida formato de telefone brasileiro
 */
export function isValidPhone(phone: string): boolean {
  // Remove caracteres não numéricos
  const digits = phone.replace(/\D/g, '');
  // Telefone brasileiro: 10 ou 11 dígitos (com DDD)
  return digits.length >= 10 && digits.length <= 11;
}

/**
 * Formata telefone para exibição
 */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  } else if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return phone;
}

