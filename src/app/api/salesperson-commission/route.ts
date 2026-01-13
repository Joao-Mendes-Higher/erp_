import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

interface UpsertBody {
  salesperson: string;
  commissionPercent?: number;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const salesperson = searchParams.get("salesperson");

    if (!salesperson) {
      return NextResponse.json(
        { message: "salesperson é obrigatório" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const doc = await db.collection("salesperson_commissions").findOne({
      salesperson,
    });

    if (!doc) {
      return NextResponse.json({ ok: true, commissionPercent: null });
    }

    const commissionPercent = (doc as any).commissionPercent || null;
    return NextResponse.json({ ok: true, commissionPercent });
  } catch (error) {
    console.error("GET /api/salesperson-commission error", error);
    return NextResponse.json(
      { message: "Erro ao buscar comissão" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as UpsertBody;
    const { salesperson, commissionPercent } = body;

    if (!salesperson) {
      return NextResponse.json(
        { message: "salesperson é obrigatório" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const now = new Date();

    await db.collection("salesperson_commissions").updateOne(
      { salesperson },
      {
        $set: {
          salesperson,
          commissionPercent: typeof commissionPercent === "number" ? commissionPercent : null,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/salesperson-commission error", error);
    return NextResponse.json(
      { message: "Erro ao salvar comissão" },
      { status: 500 }
    );
  }
}
