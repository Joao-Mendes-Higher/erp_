import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export const runtime = 'nodejs';

/**
 * Verifica status de uma sessão 2FA
 * GET /api/two-factor/check-session?sessionId=xxx
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json(
        { message: 'sessionId é obrigatório' },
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

    // Verifica expiração
    const now = new Date();
    if (session.status === 'pending' && session.expiresAt < now) {
      await db.collection('twoFactorSessions').updateOne(
        { _id: new ObjectId(sessionId) },
        { $set: { status: 'expired' } }
      );
      session.status = 'expired';
    }

    return NextResponse.json({
      sessionId: session._id.toString(),
      status: session.status,
      code1Verified: session.code1Verified || false,
      code2Verified: session.code2Verified || false,
      allVerified: session.code1Verified && session.code2Verified,
      expiresAt: session.expiresAt?.toISOString(),
      createdAt: session.createdAt?.toISOString(),
    });
  } catch (error) {
    console.error('GET /api/two-factor/check-session error', error);
    return NextResponse.json(
      { message: 'Erro ao verificar sessão' },
      { status: 500 }
    );
  }
}

