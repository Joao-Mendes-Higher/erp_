import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export const runtime = 'nodejs';

/**
 * Verifica código 2FA
 * POST /api/two-factor/verify-code
 * Body: { sessionId: string, code: string }
 * Aceita qualquer um dos códigos enviados aos dois telefones
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { sessionId, code } = body;

    if (!sessionId || !code) {
      return NextResponse.json(
        { message: 'sessionId e code são obrigatórios' },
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

    // Verifica expiração (código válido por 10 minutos)
    const now = new Date();
    if (session.expiresAt < now) {
      await db.collection('twoFactorSessions').updateOne(
        { _id: new ObjectId(sessionId) },
        { $set: { status: 'expired' } }
      );
      return NextResponse.json(
        { message: 'Sessão expirada' },
        { status: 400 }
      );
    }

    // Verifica código - aceita qualquer um dos dois códigos (code1 ou code2)
    const isValidCode1 = code === session.code1;
    const isValidCode2 = code === session.code2;
    
    if (!isValidCode1 && !isValidCode2) {
      return NextResponse.json(
        { message: 'Código inválido' },
        { status: 400 }
      );
    }

    // Marca ambos como verificados (qualquer código aceito)
    await db.collection('twoFactorSessions').updateOne(
      { _id: new ObjectId(sessionId) },
      {
        $set: {
          code1Verified: true,
          code2Verified: true,
          code1VerifiedAt: now,
          code2VerifiedAt: now,
          status: 'verified',
        },
      }
    );

    return NextResponse.json({
      message: 'Código verificado com sucesso',
      allVerified: true,
    });
  } catch (error) {
    console.error('POST /api/two-factor/verify-code error', error);
    return NextResponse.json(
      { message: 'Erro ao verificar código' },
      { status: 500 }
    );
  }
}

