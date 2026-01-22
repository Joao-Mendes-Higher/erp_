import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get("clientId");

    const db = await getDb();
    const collection = db.collection("client_wallets");

    if (clientId) {
      const result = await collection.findOne({ clientId });
      return NextResponse.json(result || { clientId, wallets: [] });
    }

    const results = await collection.find({}).toArray();
    return NextResponse.json(results);
  } catch (error) {
    console.error("GET /operacional/wallets error:", error);
    return NextResponse.json(
      { ok: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { clientId, wallets } = body;

    if (!clientId || !Array.isArray(wallets)) {
      return NextResponse.json(
        { ok: false, message: "Invalid data" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const collection = db.collection("client_wallets");

    await collection.updateOne(
      { clientId },
      { $set: { clientId, wallets, updatedAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /operacional/wallets error:", error);
    return NextResponse.json(
      { ok: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
