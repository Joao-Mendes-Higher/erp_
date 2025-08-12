// NOVA ARQUITETURA - Importando tipos e serviços separados
import { ExchangeRate } from '../types/common.types';
import { unifiedExchangeService } from './unifiedExchangeService';

// Classe simplificada que delega para o serviço unificado
class ExchangeRateService {
  // Log simples para manter compatibilidade
  private log(message: string, data?: any) {
    console.log(`[ExchangeRateService] ${message}`, data ? JSON.stringify(data) : '');
  }

  // Buscar cotação específica
  async getRate(currency: string): Promise<ExchangeRate | null> {
    this.log(`Buscando cotação para ${currency}...`);
    
    try {
      const rate = await unifiedExchangeService.getRate(currency);
      
      if (rate) {
        this.log(`Cotação ${currency} encontrada: R$${rate.rateToBRL} (fonte: ${rate.source})`);
      } else {
        this.log(`Cotação ${currency} não encontrada`);
      }
      
      return rate;
    } catch (error) {
      this.log(`Erro ao buscar cotação para ${currency}:`, error);
      return null;
    }
  }

  // Buscar todas as cotações (via API interna)
  async getAllRates(): Promise<Map<string, ExchangeRate>> {
    this.log('Buscando todas as cotações via API interna (estratégia paralela)...');
    try {
      const res = await fetch('/api/rates?strategy=parallel', { cache: 'no-store' });
      if (!res.ok) throw new Error('Falha ao obter cotações');
      const arr = await res.json();
      const map = new Map<string, ExchangeRate>();
      arr.forEach((r: any) => {
        map.set(r.currency, {
          ...r,
          lastUpdated: new Date(r.lastUpdated),
        } as ExchangeRate);
      });
      this.log(`Total de ${map.size} cotações carregadas`);
      return map;
    } catch (error) {
      this.log('Erro ao carregar cotações:', error);
      return new Map<string, ExchangeRate>();
    }
  }

  // Buscar cotações da Binance (mantido para compatibilidade)
  async getBinanceRates(): Promise<ExchangeRate[]> {
    this.log('Buscando cotações da Binance...');
    
    try {
      const ratesMap = await unifiedExchangeService.getAllRates('binance_first');
      const rates = Array.from(ratesMap.values()).filter(rate => rate.source === 'binance');
      
      this.log(`Binance: ${rates.length} cotações obtidas`);
      return rates;
    } catch (error) {
      this.log('Erro na API da Binance:', error instanceof Error ? error.message : String(error));
      return [];
    }
  }

  // Fallback rates (mantido para compatibilidade)
  async getFallbackRates(): Promise<Map<string, ExchangeRate>> {
    this.log('Usando cotações de fallback');
    try {
      const res = await fetch('/api/rates?strategy=fallback_only', { cache: 'no-store' });
      if (!res.ok) throw new Error('Falha ao obter cotações fallback');
      const arr = await res.json();
      const map = new Map<string, ExchangeRate>();
      arr.forEach((r: any) => {
        map.set(r.currency, {
          ...r,
          lastUpdated: new Date(r.lastUpdated),
        } as ExchangeRate);
      });
      return map;
    } catch {
      return new Map<string, ExchangeRate>();
    }
  }

  // Limpar cache
  clearCache(): void {
    unifiedExchangeService.clearAllCaches();
    this.log('Cache limpo');
  }

  // Expor métricas simples para o monitor
  getMetrics(): { summary: { [api: string]: { successRate: number; avgLatency: number; errorCount: number } }; recent: any[] } {
    // Implementação mínima: sem persistência real de métricas neste contexto.
    return {
      summary: {},
      recent: []
    };
  }

  // NOVOS MÉTODOS - Aproveitando a nova arquitetura

  // Verificar status dos serviços
  async getServiceStatus() {
    return await unifiedExchangeService.getServiceStatus();
  }

  // Configurar estratégia de busca
  setFetchStrategy(strategy: 'binance_first' | 'bacen_first' | 'parallel' | 'fallback_only') {
    unifiedExchangeService.setDefaultStrategy(strategy);
    this.log(`Estratégia alterada para: ${strategy}`);
  }

  // Buscar cotações com estratégia específica
  async getRatesWithStrategy(strategy: 'binance_first' | 'bacen_first' | 'parallel' | 'fallback_only'): Promise<Map<string, ExchangeRate>> {
    this.log(`Buscando cotações com estratégia: ${strategy}`);
    return await unifiedExchangeService.getAllRates(strategy);
  }

  // Verificar se uma moeda está disponível em alguma fonte
  async isCurrencyAvailable(currency: string): Promise<boolean> {
    try {
      const rate = await this.getRate(currency);
      return rate !== null;
    } catch {
      return false;
    }
  }

  // Comparar cotações entre fontes
  async compareRates(currency: string): Promise<{
    binance?: ExchangeRate;
    bacen?: ExchangeRate;
    difference?: number;
  }> {
    try {
      const [binanceRates, bacenRates] = await Promise.all([
        unifiedExchangeService.getAllRates('binance_first'),
        unifiedExchangeService.getAllRates('bacen_first')
      ]);

      const binanceRate = binanceRates.get(currency);
      const bacenRate = bacenRates.get(currency);

      let difference: number | undefined;
      if (binanceRate && bacenRate) {
        difference = Math.abs(binanceRate.rateToBRL - bacenRate.rateToBRL);
      }

      return {
        binance: binanceRate,
        bacen: bacenRate,
        difference
      };
    } catch (error) {
      this.log(`Erro ao comparar cotações para ${currency}:`, error);
      return {};
    }
  }
}

export const exchangeRateService = new ExchangeRateService();