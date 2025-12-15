import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const ENDPOINT =
  process.env.HIGHER_IUGU_ENDPOINT?.trim() ||
  "https://api.production.higher.systems/v1/accountmanager/createcomplianceaccount";

const HEADERS_BASE = {
  ApiKey: process.env.HIGHER_API_KEY?.trim() || "",
  System: process.env.HIGHER_SYSTEM_NAME?.trim() || "ApiGateway_ApiBackOffice",
};

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || undefined;

    const headers: Record<string, string> = {
      ...HEADERS_BASE,
    };
    if (contentType) {
      headers["Content-Type"] = contentType;
    }

    const upstreamRes = await fetch(ENDPOINT, {
      method: "POST",
      headers,
      body: req.body, 
    });

    const text = await upstreamRes.text();

    if (!upstreamRes.ok) {
      console.error(
        "POST /api/commercial/iugu-onboarding erro upstream:",
        upstreamRes.status,
        text
      );

      try {
        const json = JSON.parse(text || "{}");
        return NextResponse.json(
          {
            ok: false,
            message: json.message || "Erro ao enviar cadastro para Iugu",
            details: json,
          },
          { status: upstreamRes.status }
        );
      } catch {
        return NextResponse.json(
          {
            ok: false,
            message: "Erro ao enviar cadastro para Iugu",
            details: text || null,
          },
          { status: upstreamRes.status }
        );
      }
    }

    try {
      const json = JSON.parse(text || "{}");
      return NextResponse.json(json, { status: 200 });
    } catch {
      
      return NextResponse.json({ ok: true, raw: text }, { status: 200 });
    }
  } catch (error) {
    console.error(
      "POST /api/commercial/iugu-onboarding erro inesperado:",
      error
    );
    return NextResponse.json(
      { ok: false, message: "Erro interno ao enviar cadastro para Iugu" },
      { status: 500 }
    );
  }
}
