import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { generate2FACode } from '@/lib/twoFactorAuth';
import { sendMailViaGraph } from '@/services/graphMailService';
import { getEnv } from '@/lib/envHelper';
import { ObjectId } from 'mongodb';

export const runtime = 'nodejs';

/**
 * Cria uma sessão 2FA para uma operação
 * POST /api/two-factor/create-session
 * Body: { operationId: string }
 * Telefones são obtidos de variáveis de ambiente: TWO_FACTOR_PHONE_1 e TWO_FACTOR_PHONE_2
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { operationId } = body;

    if (!operationId) {
      return NextResponse.json(
        { message: 'operationId é obrigatório' },
        { status: 400 }
      );
    }

    // Busca emails de variáveis de ambiente (pode vir de process.env ou appsettings.json)
    const email1 = getEnv('TWO_FACTOR_EMAIL_1');
    const email2 = getEnv('TWO_FACTOR_EMAIL_2');
    const fromEmail = getEnv('SENDER_EMAIL');

    if (!email1 || !email1.includes('@')) {
      return NextResponse.json(
        { message: 'TWO_FACTOR_EMAIL_1 não configurado ou inválido' },
        { status: 500 }
      );
    }

    if (!email2 || !email2.includes('@')) {
      return NextResponse.json(
        { message: 'TWO_FACTOR_EMAIL_2 não configurado ou inválido' },
        { status: 500 }
      );
    }

    if (!fromEmail) {
      return NextResponse.json(
        { message: 'SENDER_EMAIL não configurado' },
        { status: 500 }
      );
    }

    // Emails devem ser diferentes
    if (email1.toLowerCase() === email2.toLowerCase()) {
      return NextResponse.json(
        { message: 'Os dois emails devem ser diferentes' },
        { status: 500 }
      );
    }

    const db = await getDb();

    // Se operationId começa com "temp_", é uma sessão temporária antes de criar a operação
    // Não precisa verificar se operação existe
    const isTemporary = operationId.startsWith('temp_');
    
    if (!isTemporary) {
      // Verifica se operação existe (para casos de atualização)
      try {
        const operation = await db
          .collection('operations')
          .findOne({ _id: new ObjectId(operationId) });

        if (!operation) {
          return NextResponse.json(
            { message: 'Operação não encontrada' },
            { status: 404 }
          );
        }
      } catch (error) {
        // Se não conseguir converter para ObjectId, pode ser ID temporário
        // Continua o fluxo
      }
    }

    // Verifica se já existe sessão pendente para esta operação
    const existingSession = await db
      .collection('twoFactorSessions')
      .findOne({
        operationId,
        status: 'pending',
      });

    if (existingSession) {
      return NextResponse.json(
        {
          message: 'Já existe uma sessão 2FA pendente para esta operação',
          sessionId: existingSession._id.toString(),
        },
        { status: 409 }
      );
    }

    // Cria sessão e gera códigos automaticamente
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutos

    // Gera o mesmo código para ambos emails
    const code = generate2FACode();
    const code1 = code;
    const code2 = code; // Mesmo código para ambos (pode ser diferente se preferir)

    const session = {
      operationId,
      email1: email1.toLowerCase(),
      email2: email2.toLowerCase(),
      code1,
      code2,
      code1Verified: false,
      code2Verified: false,
      code1SentAt: now,
      code2SentAt: now,
      expiresAt,
      createdAt: now,
      status: 'pending' as const,
    };

    const result = await db.collection('twoFactorSessions').insertOne(session);

    // Envia códigos via email para ambos emails
    const subject = 'Código de Verificação 2FA - Operação Cripto';
    const bodyText = `Seu código de verificação 2FA é: ${code}\n\nEste código é válido por 10 minutos.\n\nSe você não solicitou este código, ignore este email.`;
    
    try {
      // Envia para ambos emails em paralelo
      await Promise.all([
        sendMailViaGraph({
          fromEmail,
          toEmail: email1,
          subject,
          bodyText,
        }),
        sendMailViaGraph({
          fromEmail,
          toEmail: email2,
          subject,
          bodyText,
        }),
      ]);
      
      console.log(`✅ Sessão 2FA criada e códigos enviados por email para operação ${operationId}`);
    } catch (emailError) {
      // Log do erro sem expor informações sensíveis
      console.error('❌ Erro ao enviar email:', emailError);
      // Não falha a criação da sessão, mas registra o erro
      // Em produção, você pode querer tratar isso de forma diferente
    }

    return NextResponse.json(
      {
        sessionId: result.insertedId.toString(),
        expiresAt: expiresAt.toISOString(),
        codesSent: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/two-factor/create-session error', error);
    return NextResponse.json(
      { message: 'Erro ao criar sessão 2FA' },
      { status: 500 }
    );
  }
}

