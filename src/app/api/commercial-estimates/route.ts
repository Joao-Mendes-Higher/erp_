import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

interface UpsertBody {
  clientName: string;
  month: string; // YYYY-MM
  volumeEstimate?: number;
  revenueEstimate?: number;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const clientName = searchParams.get("clientName");
    const month = searchParams.get("month");

    if (!clientName || !month) {
      return NextResponse.json(
        { message: "clientName e month são obrigatórios" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const doc = await db.collection("commercial_estimates").findOne({
      clientName,
      month,
    });

    if (!doc) {
      return NextResponse.json({ ok: true, estimate: null });
    }

    const { _id, ...estimate } = doc as any;
    return NextResponse.json({ ok: true, estimate });
  } catch (error) {
    console.error("GET /api/commercial-estimates error", error);
    return NextResponse.json(
      { message: "Erro ao buscar estimativa" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as UpsertBody;
    const { clientName, month, volumeEstimate, revenueEstimate } = body;

    if (!clientName || !month) {
      return NextResponse.json(
        { message: "clientName e month são obrigatórios" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const now = new Date();

    const update: any = {
      clientName,
      month,
      updatedAt: now,
    };

    if (typeof volumeEstimate === "number") {
      update.volumeEstimate = volumeEstimate;
    }
    if (typeof revenueEstimate === "number") {
      update.revenueEstimate = revenueEstimate;
    }

    await db.collection("commercial_estimates").updateOne(
      { clientName, month },
      {
        $set: update,
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/commercial-estimates error", error);
    return NextResponse.json(
      { message: "Erro ao salvar estimativa" },
      { status: 500 }
    );
  }
}


