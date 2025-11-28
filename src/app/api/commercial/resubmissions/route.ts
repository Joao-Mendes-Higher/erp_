import { NextRequest, NextResponse } from "next/server";

const UPSTREAM_URL = `${process.env.API_BASE_URL}/v1/accountmanager/resenddocs`; 


export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const email: string = body?.email;
    const files: Record<string, string> = body?.files ?? {};

    if (!email) {
      return NextResponse.json(
        { error: "Campo 'email' é obrigatório." },
        { status: 400 }
      );
    }

    const payload = {
      email,
      files,
    };

    const upstreamRes = await fetch(UPSTREAM_URL, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/plain",
        Authorization: `Bearer ${process.env.API_KEY ?? ""}`,
      },
      body: JSON.stringify(payload),
    });

    const text = await upstreamRes.text();

    let parsed: any = text;
    try {
      parsed = JSON.parse(text);
    } catch {
      
    }

    if (!upstreamRes.ok) {
      return NextResponse.json(
        {
          error: "Erro no servidor externo.",
          status: upstreamRes.status,
          details: parsed,
        },
        { status: upstreamRes.status }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        data: parsed,
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("Erro interno /commercial/resubmissions:", err);

    return NextResponse.json(
      {
        error: "Erro interno do servidor.",
        details: err?.message ?? String(err),
      },
      { status: 500 }
    );
  }
}
