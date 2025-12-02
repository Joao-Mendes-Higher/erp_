import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const BASE = "https://api.production.higher.systems/v1/user";
const HEADERS = {
  ApiKey: "c454de68f96741fae7584ee0023d0c6f56078ee01f534e4edb1412a6b7087aa5",
  System: "ApiGateway_ApiBackOffice",
};

export async function GET(_req: NextRequest) {
  try {
    const res = await fetch(`${BASE}/indexbaas`, {
      method: "GET",
      headers: HEADERS,
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(
        "GET /commercial-fees -> erro do backend /indexbaas:",
        res.status,
        text
      );

      return NextResponse.json(
        {
          ok: false,
          message: `Erro ao buscar taxas (${res.status})`,
          details: text || null,
        },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("GET /commercial-fees erro inesperado:", error);
    return NextResponse.json(
      { ok: false, message: "Erro interno ao buscar taxas" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    const res = await fetch(`${BASE}/editbaas`, {
      method: "PUT",
      headers: {
        ...HEADERS,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(
        "PUT /commercial-fees -> erro do backend /editbaas:",
        res.status,
        text
      );

      return NextResponse.json(
        {
          ok: false,
          message: "Erro ao atualizar taxas",
          details: text || null,
        },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("PUT /commercial-fees erro inesperado:", error);
    return NextResponse.json(
      { ok: false, message: "Erro interno ao atualizar taxas" },
      { status: 500 }
    );
  }
}

