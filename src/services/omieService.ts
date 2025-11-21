import assert from 'node:assert';
import { getEnv } from '@/lib/envHelper';
import {
  ERPClientRecord,
  ERPOpportunityItem,
  ERPOpportunityRecord,
  ERPMonthlyVolumeRecord,
  OmieSyncReport,
  OmieSyncError,
  OmieSyncSuccess,
} from '@/types/omie.types';

type OmieEndpointKey = 'clients' | 'clientCharacteristics' | 'opportunities';

const ENDPOINTS: Record<OmieEndpointKey, string> = {
  clients: 'geral/clientes',
  clientCharacteristics: 'geral/clientescaract',
  opportunities: 'crm/oportunidades',
};

class OmieApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly payload?: unknown,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'OmieApiError';
  }
}

export class OmieService {
  private readonly baseUrl: string;
  private _appKey: string | null = null;
  private _appSecret: string | null = null;

  constructor() {
    this.baseUrl = (getEnv('OMIE_BASE_URL') ?? 'https://app.omie.com.br/api/v1').replace(/\/$/, '');
    // Lazy initialization: não valida variáveis no construtor para permitir build sem elas
  }

  private get appKey(): string {
    if (this._appKey === null) {
      this._appKey = this.getRequiredEnv('OMIE_APP_KEY');
    }
    return this._appKey;
  }

  private get appSecret(): string {
    if (this._appSecret === null) {
      this._appSecret = this.getRequiredEnv('OMIE_APP_SECRET');
    }
    return this._appSecret;
  }

  async syncClients(clients: ERPClientRecord[]): Promise<OmieSyncReport> {
  // Usa UpsertCliente que faz upsert baseado no codigo_cliente_integracao
  return this.syncRecords('clients', 'UpsertCliente', clients, (client) =>
    this.buildClientPayload(client),
  );
}

  async syncOpportunities(opportunities: ERPOpportunityRecord[]): Promise<OmieSyncReport> {
    // Usa IncluirOportunidade que cria ou atualiza baseado no cCodIntOportunidade
    return this.syncRecords('opportunities', 'IncluirOportunidade', opportunities, (opp) =>
      this.buildOpportunityPayload(opp),
    );
  }

  async syncMonthlyVolumes(volumes: ERPMonthlyVolumeRecord[]): Promise<OmieSyncReport> {
    // IncluirCaractCliente processa uma característica por vez
    // Precisamos expandir cada volume em múltiplos registros (um por característica)
    const expandedRecords: Array<{ volume: ERPMonthlyVolumeRecord; campo: string; conteudo: string }> = [];
    
    for (const volume of volumes) {
      const reference = `${volume.year}-${String(volume.month).padStart(2, '0')}`;
      
      if (volume.totalValue !== undefined) {
        expandedRecords.push({
          volume,
          campo: `vol_valor_${reference}`,
          conteudo: volume.totalValue.toString(),
        });
      }
      if (volume.totalCount !== undefined) {
        expandedRecords.push({
          volume,
          campo: `vol_qtd_${reference}`,
          conteudo: volume.totalCount.toString(),
        });
      }
      if (volume.avgTicket !== undefined) {
        expandedRecords.push({
          volume,
          campo: `vol_ticket_${reference}`,
          conteudo: volume.avgTicket.toString(),
        });
      }
      if (volume.margin !== undefined) {
        expandedRecords.push({
          volume,
          campo: `vol_margem_${reference}`,
          conteudo: volume.margin.toString(),
        });
      }
    }

    return this.syncRecords(
      'clientCharacteristics',
      'IncluirCaractCliente',
      expandedRecords,
      (record) => ({
        codigo_cliente_integracao: record.volume.clientIntegrationId,
        campo: record.campo,
        conteudo: record.conteudo,
      }),
    );
  }

  private async syncRecords<TInput>(
    endpoint: OmieEndpointKey,
    call: string,
    records: TInput[],
    mapper: (record: TInput) => Record<string, unknown>,
  ): Promise<OmieSyncReport> {
    const successes: OmieSyncSuccess[] = [];
    const errors: OmieSyncError[] = [];

    console.log(`[Omie] Sincronizando ${records.length} registro(s) via ${call}...`);

    for (const record of records) {
      const payload = mapper(record);
      try {
        const response = await this.callOmie(endpoint, call, [payload]);
        
        // Extrai informações úteis da resposta para log
        const payloadAny = payload as any;
        const responseAny = response as any;
        
        const integrationId = payloadAny.codigo_cliente_integracao || 
                             payloadAny.cabecalho?.cCodIntOportunidade ||
                             payloadAny.identificacao?.cCodIntOp ||
                             'N/A';
        
        const omieId = responseAny?.codigo_cliente_omie || 
                      responseAny?.nCodOportunidade ||
                      (responseAny?.codigo_cliente_erro ? null : undefined);
        
        if (omieId) {
          console.log(`[Omie] ✅ ${call} sincronizado com sucesso. ID Integração: ${integrationId}, ID Omie: ${omieId}`);
        } else {
          console.log(`[Omie] ✅ ${call} processado. ID Integração: ${integrationId}`);
          if (response && typeof response === 'object' && Object.keys(response).length > 0) {
            console.log(`[Omie] Resposta da API:`, JSON.stringify(response).substring(0, 200));
          } else {
            console.log(`[Omie] ⚠️ API retornou resposta vazia ou null`);
          }
        }
        
        successes.push({ payload, response });
      } catch (error) {
        const payloadAny = payload as any; 
        const integrationId =
          payloadAny.codigo_cliente_integracao ||
          payloadAny.cabecalho?.cCodIntOportunidade ||
          payloadAny.identificacao?.cCodIntOp || 
          'N/A';
        console.error(`[Omie] ❌ Falha ao processar ${call} (ID: ${integrationId}):`, error);
        errors.push({
          payload,
          message: error instanceof Error ? error.message : 'Erro desconhecido',
          details: error instanceof OmieApiError ? error.details : undefined,
        });
      }
    }

    console.log(`[Omie] Resumo ${call}: ${successes.length} sucesso(s), ${errors.length} erro(s) de ${records.length} total`);

    return {
      endpoint: endpoint,
      call,
      total: records.length,
      success: successes.length,
      failure: errors.length,
      successes,
      errors,
    };
  }

  private async callOmie<T>(endpoint: OmieEndpointKey, call: string, param: unknown[]): Promise<T> {
    // A API Omie requer barra no final da URL
    const url = `${this.baseUrl}/${ENDPOINTS[endpoint]}/`;
    const body = {
      call,
      app_key: this.appKey,
      app_secret: this.appSecret,
      param,
    };

    console.log(`[Omie] Chamando API: ${url}`);
    console.log(`[Omie] Método: ${call}`);
    console.log(`[Omie] Payload (sem secrets):`, JSON.stringify({ ...body, app_secret: '***' }));

    const response = await fetch(url, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const raw = await response.text();
    
    // Detecta se a resposta é HTML (erro de autenticação ou URL incorreta)
    if (raw.trim().startsWith('<') || raw.includes('<!DOCTYPE') || raw.includes('<html')) {
      const errorMsg = `API retornou HTML em vez de JSON. Isso geralmente indica:
- Credenciais inválidas (app_key/app_secret)
- URL incorreta
- Redirecionamento para página de erro

URL chamada: ${url}
Status HTTP: ${response.status}
Primeiros 500 chars da resposta: ${raw.substring(0, 500)}`;
      
      console.error(`[Omie] ❌ ${errorMsg}`);
      throw new OmieApiError(response.status, errorMsg, body, raw);
    }

    let json: any = null;
    try {
      json = raw ? JSON.parse(raw) : null;
    } catch (parseError) {
      const errorMsg = `Resposta não é JSON válido. Status: ${response.status}, Raw: ${raw.substring(0, 500)}`;
      console.error(`[Omie] ❌ ${errorMsg}`);
      throw new OmieApiError(response.status, errorMsg, body, raw);
    }

    if (!response.ok) {
      const errorMsg = json?.faultstring || json?.fault?.faultstring || raw || `Erro HTTP ${response.status}`;
      throw new OmieApiError(response.status, errorMsg, body, json || raw);
    }

    if (json?.faultstring || json?.fault?.faultstring) {
      const faultMsg = json.faultstring || json.fault?.faultstring;
      throw new OmieApiError(response.status, faultMsg, body, json);
    }

    // Log da resposta para debug (apenas se houver dados)
    if (json && Object.keys(json).length > 0) {
      console.log(`[Omie] Resposta da API ${call}:`, JSON.stringify(json).substring(0, 300));
    }

    return json as T;
  }

  private buildClientPayload(client: ERPClientRecord): Record<string, unknown> {
    const address = client.address ?? {};
    const caracteristicas =
      client.characteristics &&
      Object.entries(client.characteristics).map(([key, value]) => ({
        campo: key,
        conteudo: String(value),
      }));

    const payload: Record<string, unknown> = {
      codigo_cliente_integracao: client.integrationId,
      codigo_cliente_omie: client.omieId,
      razao_social: client.legalName,
      nome_fantasia: client.tradeName ?? client.legalName,
      cnpj_cpf: this.onlyNumbers(client.taxpayerId),
      email: client.email,
      telefone1_ddd: this.extractDDD(client.phone)?.ddd,
      telefone1_numero: this.extractDDD(client.phone)?.number,
      telefone2_ddd: this.extractDDD(client.mobile)?.ddd,
      telefone2_numero: this.extractDDD(client.mobile)?.number,
      endereco: address.street,
      endereco_numero: address.number,
      bairro: address.district,
      cidade: address.city,
      estado: address.state,
      cep: this.onlyNumbers(address.postalCode),
      // Removido 'pais' - não faz parte da estrutura clientes_cadastro
      tags: client.tags,
      caracteristicas,
      cInscricaoMunicipal: undefined,
      cInscricaoEstadual: undefined,
      inativo: client.isLead ? 'S' : 'N',
      // codigo_vendedor: client.salespersonCode,
    };

    return this.cleanPayload(payload);
  }

  private buildOpportunityPayload(opportunity: ERPOpportunityRecord): Record<string, unknown> {
    // Estrutura ajustada para o método IncluirOportunidade da API Omie
    const identificacao: Record<string, unknown> = {             
      cCodIntOp: opportunity.integrationId,                      
      nCodOp: opportunity.omieId,                                
      cDesOp: opportunity.name,                                  
      nCodConta: opportunity.clientOmieId, 
      nCodContato: opportunity.contactOmieId,                      
      // nCodEtapa: opportunity.stageCode,                          
      // nCodStatus: opportunity.statusCode,                        
      // nCodTipo: opportunity.typeCode,                            
      nCodOrigem: opportunity.originCode,                        
      nCodVendedor: opportunity.sellerCode,                      
      // Removidos campos não suportados em identificacao:
      // dDataInicio, dDataPrevisao, dDataFechamento, nValorTotal, nProbabilidade, cObservacao
    };                                                          

    // Previsão de fechamento (substitui dDataFechamento / dDataPrevisao)
    let previsaoTemp: Record<string, unknown> | undefined = undefined; 
    if (opportunity.forecastCloseAt) {                                
      const d = new Date(opportunity.forecastCloseAt);                
      const prob = opportunity.probability ?? 100;                    
      previsaoTemp = {                                               
        nTemperatura: prob,                                          
        nMesPrev: d.getMonth() + 1,                                  
        nAnoPrev: d.getFullYear(),                                   
      };                                                              
    }                                                                 

    const items = opportunity.items?.map((item) => this.buildOpportunityItem(item)); 

    return this.cleanPayload({                                        
      identificacao: this.cleanPayload(identificacao),                
      previsaoTemp,                                                   
      produto_servico: items && items.length > 0 ? items : undefined, 
    });
  }

  private buildOpportunityItem(item: ERPOpportunityItem): Record<string, unknown> {
    const payload: Record<string, unknown> = {
      cCodIntProdServ: item.integrationId,
      nCodProdServ: item.omieId,
      cDescricao: item.description,
      nQuantidade: item.quantity,
      nValorUnitario: item.unitValue,
    };

    return this.cleanPayload(payload);
  }


  private formatDate(input?: string | Date): string | undefined {
    if (!input) return undefined;
    const date = typeof input === 'string' ? new Date(input) : input;
    if (Number.isNaN(date.getTime())) {
      return undefined;
    }

    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const year = date.getUTCFullYear();
    return `${day}/${month}/${year}`;
  }

  private extractDDD(
    phone?: string,
  ):
    | {
        ddd: string;
        number: string;
      }
    | undefined {
    if (!phone) return undefined;
    const digits = this.onlyNumbers(phone);
    if (!digits) return undefined;
    const normalized = digits.length > 11 ? digits.slice(-11) : digits;
    if (normalized.length <= 8) {
      return { ddd: '11', number: normalized };
    }

    const ddd = normalized.slice(0, 2);
    const number = normalized.slice(2);
    return { ddd, number };
  }

  private onlyNumbers(value?: string): string | undefined {
    if (!value) return undefined;
    const digits = value.replace(/\D/g, '');
    return digits || undefined;
  }

  private cleanPayload<T extends Record<string, unknown>>(payload: T): T {
    Object.keys(payload).forEach((key) => {
      if (
        payload[key] === undefined ||
        payload[key] === null ||
        (Array.isArray(payload[key]) && (payload[key] as unknown[]).length === 0)
      ) {
        delete payload[key];
      }
    });
    return payload;
  }

  private getRequiredEnv(key: string): string {
    const value = getEnv(key);
    assert(value, `Variável de ambiente ausente: ${key}`);
    return value.trim();
  }
}

export const omieService = new OmieService();


