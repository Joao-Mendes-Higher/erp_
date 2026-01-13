import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

interface UpsertBody {
  clientName: string;
  salesperson?: string;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const clientName = searchParams.get("clientName");

    if (!clientName) {
      return NextResponse.json(
        { message: "clientName é obrigatório" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const doc = await db.collection("commercial_estimates").findOne({
      clientName,
    });

    if (!doc) {
      return NextResponse.json({ ok: true, salesperson: null });
    }

    const salesperson = (doc as any).salesperson || null;
    return NextResponse.json({ ok: true, salesperson });
  } catch (error) {
    console.error("GET /api/client-salesperson error", error);
    return NextResponse.json(
      { message: "Erro ao buscar comercial" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as UpsertBody;
    const { clientName, salesperson } = body;

    if (!clientName) {
      return NextResponse.json(
        { message: "clientName é obrigatório" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const now = new Date();

    await db.collection("commercial_estimates").updateOne(
      { clientName },
      {
        $set: {
          clientName,
          salesperson: salesperson || "",
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/client-salesperson error", error);
    return NextResponse.json(
      { message: "Erro ao salvar comercial" },
      { status: 500 }
    );
  }
}
