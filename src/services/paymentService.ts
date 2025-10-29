// Serviço para simular confirmação de pagamento
export interface PaymentConfirmation {
  transactionId: string;
  status: 'pending' | 'confirmed' | 'failed';
  amount: number;
  currency: string;
  address: string;
  operationId?: string;
}

export class PaymentService {
  private static instance: PaymentService;
  private pendingPayments: Map<string, PaymentConfirmation> = new Map();

  static getInstance(): PaymentService {
    if (!PaymentService.instance) {
      PaymentService.instance = new PaymentService();
    }
    return PaymentService.instance;
  }

  // Simular criação de pagamento
  async createPayment(amount: number, currency: string): Promise<PaymentConfirmation> {
    const transactionId = `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const address = this.generateMockAddress();
    
    const payment: PaymentConfirmation = {
      transactionId,
      status: 'pending',
      amount,
      currency,
      address
    };

    this.pendingPayments.set(transactionId, payment);
    
    // Simular confirmação automática após 5 segundos (em produção seria via webhook)
    setTimeout(() => {
      this.simulatePaymentConfirmation(transactionId);
    }, 5000);

    return payment;
  }

  // Simular confirmação de pagamento
  private async simulatePaymentConfirmation(transactionId: string): Promise<void> {
    const payment = this.pendingPayments.get(transactionId);
    if (payment) {
      payment.status = 'confirmed';
      this.pendingPayments.set(transactionId, payment);
      
      // Em produção, aqui você notificaria o frontend via WebSocket ou Server-Sent Events
      console.log(`Pagamento confirmado: ${transactionId}`);
    }
  }

  // Verificar status do pagamento
  async getPaymentStatus(transactionId: string): Promise<PaymentConfirmation | null> {
    return this.pendingPayments.get(transactionId) || null;
  }

  // Simular webhook de confirmação
  async processWebhook(webhookData: any): Promise<boolean> {
    try {
      const { transactionId, status, amount, currency } = webhookData;
      
      if (status === 'confirmed' || status === 'completed') {
        const payment = this.pendingPayments.get(transactionId);
        if (payment) {
          payment.status = 'confirmed';
          this.pendingPayments.set(transactionId, payment);
          return true;
        }
      }
      
      return false;
    } catch (error) {
      console.error('Erro ao processar webhook:', error);
      return false;
    }
  }

  // Gerar endereço mock
  private generateMockAddress(): string {
    const prefixes = ['bc1q', '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', '0x742d35Cc6634C0532925a3b8D'];
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const randomSuffix = Math.random().toString(36).substr(2, 20);
    return `${randomPrefix}${randomSuffix}`;
  }

  // Limpar pagamentos antigos (chamado periodicamente)
  cleanupOldPayments(): void {
    const now = Date.now();
    const maxAge = 24 * 60 * 60 * 1000; // 24 horas

    for (const [transactionId, payment] of this.pendingPayments.entries()) {
      if (now - parseInt(transactionId.split('_')[1]) > maxAge) {
        this.pendingPayments.delete(transactionId);
      }
    }
  }
}

export const paymentService = PaymentService.getInstance();
