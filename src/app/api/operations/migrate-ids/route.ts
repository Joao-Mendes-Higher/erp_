import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { cookies } from 'next/headers';
import { createHmac } from 'crypto';

export const runtime = 'nodejs';

/**
 * Endpoint para migrar IDs em operações antigas
 * Atualiza clientId e transactionId para operações que não possuem esses campos
 */
export async function POST() {
  try {
    // Verificação de autenticação
    const c = await cookies();
    const token = c.get('auth_token')?.value || '';
    const parts = token.split('.');
    if (parts.length !== 3) {
      return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    }
    
    const signedData = `${parts[0]}.${parts[1]}`;
    const sig = parts[2];
    const expected = createHmac('sha256', process.env.JWT_SECRET || 'dev-secret-change-me')
      .update(signedData)
      .digest('base64url');
    
    if (expected !== sig) {
      return NextResponse.json({ message: 'Não autorizado' }, { status: 401 });
    }
    
    const bodyB64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = bodyB64 + '='.repeat((4 - (bodyB64.length % 4)) % 4);
    const json = Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(json);
    const roles: string[] = payload.roles || [];
    
    // Apenas admin pode executar migração
    if (!roles.includes('admin')) {
      return NextResponse.json({ message: 'Permissão negada. Apenas admin pode executar migração.' }, { status: 403 });
    }

    const db = await getDb();
    
    // Buscar todas as operações que não têm clientId ou transactionId
    const operationsToUpdate = await db
      .collection('operations')
      .find({
        $or: [
          { clientId: { $exists: false } },
          { clientId: null },
          { transactionId: { $exists: false } },
          { transactionId: null }
        ]
      })
      .toArray();

    console.log(`📊 Encontradas ${operationsToUpdate.length} operações para migração`);

    let updated = 0;
    let errors = 0;
    const results = [];

    for (const op of operationsToUpdate) {
      try {
        const updates: any = {};

        // Gerar clientId se não existir e tiver CNPJ
        if (!op.clientId && op.cnpj) {
          const normalizedCnpj = op.cnpj.replace(/\D/g, '');
          if (normalizedCnpj) {
            updates.clientId = `CLI-${normalizedCnpj}`;
          }
        }

        // Gerar transactionId se não existir
        // Usa o _id do MongoDB como base para manter alguma relação com o ID original
        if (!op.transactionId) {
          const timestamp = op._id.getTimestamp().getTime();
          const randomSuffix = Math.random().toString(36).substr(2, 9).toUpperCase();
          updates.transactionId = `TXN-${timestamp}-${randomSuffix}`;
        }

        // Atualizar apenas se houver algo para atualizar
        if (Object.keys(updates).length > 0) {
          await db.collection('operations').updateOne(
            { _id: op._id },
            { $set: updates }
          );
          
          updated++;
          results.push({
            operationId: op._id.toString(),
            clientId: updates.clientId || op.clientId,
            transactionId: updates.transactionId || op.transactionId,
            status: 'updated'
          });
        }
      } catch (error) {
        errors++;
        console.error(`❌ Erro ao atualizar operação ${op._id}:`, error);
        results.push({
          operationId: op._id.toString(),
          status: 'error',
          error: error instanceof Error ? error.message : 'Erro desconhecido'
        });
      }
    }

    return NextResponse.json({
      message: 'Migração concluída',
      total: operationsToUpdate.length,
      updated,
      errors,
      results
    });
  } catch (error) {
    console.error('Erro na migração de IDs:', error);
    return NextResponse.json(
      { 
        message: 'Erro ao executar migração',
        error: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    );
  }
}

