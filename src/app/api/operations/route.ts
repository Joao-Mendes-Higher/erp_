import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const db = await getDb();
    const operations = await db
      .collection('operations')
      .find({})
      .sort({ date: -1 })
      .toArray();

    const payload = operations.map((op: any) => ({
      ...op,
      id: op._id.toString(),
      _id: undefined,
    }));

    return NextResponse.json(payload);
  } catch (error) {
    console.error('GET /api/operations error', error);
    return NextResponse.json({ message: 'Erro ao listar operações' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Normaliza a data
    if (body.date && !(body.date instanceof Date)) {
      body.date = new Date(body.date);
    }

    const db = await getDb();
    const result = await db.collection('operations').insertOne(body);

    return NextResponse.json({ ...body, id: result.insertedId.toString() }, { status: 201 });
  } catch (error) {
    console.error('POST /api/operations error', error);
    return NextResponse.json({ message: 'Erro ao criar operação' }, { status: 500 });
  }
}


