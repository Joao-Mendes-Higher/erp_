import { NextResponse } from "next/server";

// Função para registrar logs detalhados
function logError(message: string, error: any, requestInfo?: any) {
  console.error(`[PIX API] ${message}`, {
    error: error instanceof Error ? {
      message: error.message,
      stack: error.stack,
      name: error.name
    } : error,
    timestamp: new Date().toISOString(),
    requestInfo
  });
}

export async function GET(request: Request) {
  const requestId = crypto.randomUUID();
  
  try {
    // Log da requisição
    console.log(`[PIX API] [${requestId}] Requisição recebida para obter chave PIX`);
    
    // URL base da API real
    const API_BASE_URL = process.env.API_BASE_URL || 'https://api.application.develop.higher.systems';
    
    try {
      console.log(`[PIX API] [${requestId}] Consultando chave PIX na API: ${API_BASE_URL}/v1/accountmanager/showpixkey`);
      
      // Chamada para a API real
      const apiResponse = await fetch(`${API_BASE_URL}/v1/accountmanager/showpixkey`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.BANK_API_TOKEN || ''}`
        }
      });
      
      if (!apiResponse.ok) {
        const errorData = await apiResponse.json().catch(() => ({}));
        console.error(`[PIX API] [${requestId}] Erro na resposta da API:`, {
          status: apiResponse.status,
          statusText: apiResponse.statusText,
          errorData
        });
        throw new Error(`Erro na API: ${errorData.message || apiResponse.statusText || 'Desconhecido'}`);
      }
      
      const apiData = await apiResponse.json();
      console.log(`[PIX API] [${requestId}] Chave PIX obtida com sucesso da API`);
      
      // Usar dados da API ou fallback para valores locais
      const pixKey = {
        key: apiData?.key || process.env.PIX_KEY || "exemplo@higher.com.br",
        type: apiData?.type || "email",
        name: apiData?.name || "Higher Global Payments"
      };
      
      return NextResponse.json({ success: true, data: pixKey, requestId });
      
    } catch (serviceError) {
      // Erro específico do serviço externo
      logError("Erro ao comunicar com serviço de PIX", serviceError, { requestId });
      return NextResponse.json(
        { 
          success: false, 
          error: "Falha na comunicação com o serviço de PIX", 
          requestId,
          details: process.env.NODE_ENV === 'development' ? serviceError.message : undefined
        },
        { status: 503 }
      );
    }
  } catch (error) {
    // Erro geral não esperado
    logError("Erro não esperado ao obter chave PIX", error, { requestId });
    return NextResponse.json(
      { 
        success: false, 
        error: "Falha ao processar a requisição", 
        requestId,
        details: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : String(error)) : undefined
      },
      { status: 500 }
    );
  }
}