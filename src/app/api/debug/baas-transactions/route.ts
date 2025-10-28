import { NextResponse } from "next/server";

// Função para fazer login e obter token JWT (reutilizada)
async function authenticateWithHigher(requestId: string): Promise<string> {
  const API_BASE_URL = 'https://api.production.higher.systems';
  
  console.log(`[DEBUG BaaS] [${requestId}] Fazendo login na Higher API...`);
  
  const loginResponse = await fetch(`${API_BASE_URL}/v1/authentication/login`, {
    method: 'POST',
    headers: {
      'accept': '*/*',
      'Content-Type': 'application/json',
      'Authorization': 'Basic YWIyMTRjMjQtMTc0ZS00NTkyLWI3ODAtMTkxMmQxMTM3Y2M4OjEyMzQ='
    }
  });
  
  if (!loginResponse.ok) {
    const errorData = await loginResponse.json().catch(() => ({}));
    throw new Error(`Erro no login: ${errorData.message || loginResponse.statusText || 'Desconhecido'}`);
  }
  
  const token = await loginResponse.text();
  
  if (!token || token.trim() === '') {
    throw new Error('Token vazio na resposta do login');
  }
  
  return token;
}

export async function GET(request: Request) {
  const requestId = crypto.randomUUID();
  
  try {
    const { searchParams } = new URL(request.url);
    const clientEmail = searchParams.get("clientEmail");
    const days = parseInt(searchParams.get("days") || "7"); // Padrão: últimos 7 dias

    console.log(`[DEBUG BaaS] [${requestId}] Buscando transações para: ${clientEmail} (últimos ${days} dias)`);

    // Validação dos parâmetros
    if (!clientEmail || typeof clientEmail !== 'string' || !clientEmail.includes('@')) {
      return NextResponse.json(
        { success: false, error: "E-mail do cliente inválido", requestId },
        { status: 400 }
      );
    }

    try {
      // Configuração da API de produção
      const API_BASE_URL = 'https://api.production.higher.systems';
      
      // Fazer login para obter token JWT
      const jwtToken = await authenticateWithHigher(requestId);
      
      // Calcular datas para consulta
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - days);
      
      const apiResponse = await fetch(`${API_BASE_URL}/v1/accountmanager/showstatements?email=${encodeURIComponent(clientEmail)}&startDate=${startDate.toISOString().split('T')[0]}&endDate=${endDate.toISOString().split('T')[0]}`, {
        method: 'GET',
        headers: { 
          'APIKEY': 'a492bdb0-838a-49c3-9e7e-ad3e9c1d24a7',
          'Authorization': `Bearer ${jwtToken}`,
          'X-Tenant': 'ab214c24-174e-4592-b780-1912d1137cc8',
          'ServiceAccountName': 'adm',
          'Content-Type': 'application/json'
        }
      });
      
      if (!apiResponse.ok) {
        const errorData = await apiResponse.json().catch(() => ({}));
        throw new Error(`Erro na API: ${errorData.message || apiResponse.statusText || 'Desconhecido'}`);
      }
      
      const apiData = await apiResponse.json();
      const transactions = apiData.transactions || [];
      
      console.log(`[DEBUG BaaS] [${requestId}] Total de transações encontradas: ${transactions.length}`);
      
      // Analisar estrutura das transações
      const transactionAnalysis = {
        total_transactions: transactions.length,
        sample_transaction: transactions[0] || null,
        all_field_names: [...new Set(transactions.flatMap(tx => Object.keys(tx)))].sort(),
        pix_transactions: transactions.filter(tx => 
          tx.description?.includes('PIX') || 
          tx.description?.includes('QRCODE') ||
          tx.type?.toLowerCase().includes('pix') ||
          tx.reference_type === 'Deposit'
        ),
        recent_deposits: transactions.filter(tx => {
          const txDate = new Date(tx.entry_date || tx.date || tx.created_at);
          const isRecent = (Date.now() - txDate.getTime()) < (2 * 24 * 60 * 60 * 1000); // Últimos 2 dias
          return tx.reference_type === 'Deposit' && isRecent;
        }),
        field_analysis: {}
      };
      
      // Analisar campos específicos
      const fieldsToAnalyze = ['reference', 'transaction_id', 'id', 'pix_code', 'qr_code', 'description', 'amount', 'value', 'entry_date', 'date', 'created_at', 'reference_type', 'type', 'status'];
      
      fieldsToAnalyze.forEach(field => {
        const values = transactions
          .map(tx => tx[field])
          .filter(val => val !== null && val !== undefined && val !== '')
          .slice(0, 5); // Primeiros 5 valores como exemplo
        
        transactionAnalysis.field_analysis[field] = {
          present_in_transactions: transactions.filter(tx => tx[field] !== null && tx[field] !== undefined && tx[field] !== '').length,
          sample_values: values
        };
      });
      
      // Filtrar transações PIX para análise detalhada
      const pixTransactions = transactionAnalysis.pix_transactions.map(tx => ({
        id: tx.id,
        reference: tx.reference,
        transaction_id: tx.transaction_id,
        description: tx.description,
        amount: tx.amount || tx.value,
        entry_date: tx.entry_date || tx.date || tx.created_at,
        reference_type: tx.reference_type || tx.type,
        status: tx.status,
        pix_code: tx.pix_code,
        qr_code: tx.qr_code,
        all_fields: Object.keys(tx)
      }));
      
      const debugData = {
        request_info: {
          client_email: clientEmail,
          days_searched: days,
          date_range: {
            start: startDate.toISOString().split('T')[0],
            end: endDate.toISOString().split('T')[0]
          }
        },
        analysis: transactionAnalysis,
        pix_transactions_detailed: pixTransactions,
        raw_api_response: process.env.NODE_ENV === 'development' ? apiData : 'Hidden in production'
      };

      console.log(`[DEBUG BaaS] [${requestId}] Análise concluída:`, {
        total: transactionAnalysis.total_transactions,
        pix_count: transactionAnalysis.pix_transactions.length,
        recent_deposits: transactionAnalysis.recent_deposits.length
      });

      return NextResponse.json({ 
        success: true, 
        data: debugData,
        requestId
      });
      
    } catch (serviceError) {
      console.error(`[DEBUG BaaS] [${requestId}] Erro ao comunicar com serviço bancário:`, serviceError);
      return NextResponse.json(
        { 
          success: false, 
          error: "Falha na comunicação com o serviço bancário", 
          requestId,
          details: process.env.NODE_ENV === 'development' ? (serviceError instanceof Error ? serviceError.message : String(serviceError)) : undefined
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error(`[DEBUG BaaS] [${requestId}] Erro não esperado:`, error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Falha ao processar a requisição de debug", 
        requestId,
        details: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : String(error)) : undefined
      },
      { status: 500 }
    );
  }
}