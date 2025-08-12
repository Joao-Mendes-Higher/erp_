import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDb } from '@/lib/mongodb';

export const runtime = 'nodejs';

export async function PATCH(_req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await _req.json();
    const db = await getDb();
    const { id } = params;
    const _id = new ObjectId(id);

    if (body.date) {
      body.date = new Date(body.date);
    }

    await db.collection('operations').updateOne({ _id }, { $set: body });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('PATCH /api/operations/[id] error', error);
    return NextResponse.json({ message: 'Erro ao atualizar operação' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const db = await getDb();
    const { id } = params;
    const _id = new ObjectId(id);
    await db.collection('operations').deleteOne({ _id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/operations/[id] error', error);
    return NextResponse.json({ message: 'Erro ao excluir operação' }, { status: 500 });
  }
}


