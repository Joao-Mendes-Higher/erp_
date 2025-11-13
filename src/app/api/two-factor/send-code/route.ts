import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { generate2FACode, isValidPhone } from '@/lib/twoFactorAuth';
import { ObjectId } from 'mongodb';

export const runtime = 'nodejs';

/**
 * Envia código 2FA para um telefone
 * POST /api/two-factor/send-code
 * Body: { phone: string, sessionId: string, phoneNumber: '1' | '2' }
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, sessionId, phoneNumber } = body;

    if (!phone || !isValidPhone(phone)) {
      return NextResponse.json(
        { message: 'Telefone inválido' },
        { status: 400 }
      );
    }

    if (!sessionId) {
      return NextResponse.json(
        { message: 'sessionId é obrigatório' },
        { status: 400 }
      );
    }

    if (!phoneNumber || !['1', '2'].includes(phoneNumber)) {
      return NextResponse.json(
        { message: 'phoneNumber deve ser "1" ou "2"' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const session = await db
      .collection('twoFactorSessions')
      .findOne({ _id: new ObjectId(sessionId) });

    if (!session) {
      return NextResponse.json(
        { message: 'Sessão não encontrada' },
        { status: 404 }
      );
    }

    if (session.status !== 'pending') {
      return NextResponse.json(
        { message: 'Sessão já foi finalizada' },
        { status: 400 }
      );
    }

    // Verifica se o telefone corresponde à sessão
    const expectedPhone = phoneNumber === '1' ? session.phone1 : session.phone2;
    if (phone.replace(/\D/g, '') !== expectedPhone.replace(/\D/g, '')) {
      return NextResponse.json(
        { message: 'Telefone não corresponde à sessão' },
        { status: 400 }
      );
    }

    // Gera código
    const code = generate2FACode();
    const now = new Date();

    // Atualiza sessão com código
    const updateField = phoneNumber === '1' ? 'code1' : 'code2';
    const sentAtField = phoneNumber === '1' ? 'code1SentAt' : 'code2SentAt';

    await db.collection('twoFactorSessions').updateOne(
      { _id: new ObjectId(sessionId) },
      {
        $set: {
          [updateField]: code,
          [sentAtField]: now,
        },
      }
    );

    // TODO: Integrar com serviço de SMS real (Twilio, AWS SNS, etc)
    // Por enquanto, apenas loga o código (em produção, remover este log)
    console.log(`📱 Código 2FA para ${phone}: ${code}`);

    // Em desenvolvimento, retorna o código (remover em produção)
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    // Simula envio de SMS
    // Em produção, aqui seria a chamada para o serviço de SMS
    // await sendSMS(phone, `Seu código de verificação é: ${code}`);

    return NextResponse.json({
      message: 'Código enviado com sucesso',
      code: isDevelopment ? code : undefined, // Apenas em desenvolvimento
      phone: phone.replace(/\d(?=\d{4})/g, '*'), // Mascara telefone
    });
  } catch (error) {
    console.error('POST /api/two-factor/send-code error', error);
    return NextResponse.json(
      { message: 'Erro ao enviar código' },
      { status: 500 }
    );
  }
}

