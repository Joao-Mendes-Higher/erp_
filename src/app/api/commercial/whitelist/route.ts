import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const BASE = "https://api.production.higher.systems";
const HEADERS = {
  ApiKey: "c454de68f96741fae7584ee0023d0c6f56078ee01f534e4edb1412a6b7087aa5",
  System: "ApiGateway_ApiBackOffice",
};

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = searchParams.get("page") ?? "1";
    const pageSize = searchParams.get("pageSize") ?? "10";

    const url = new URL("/v1/accountmanager/indexpinsbaas", BASE);
    url.searchParams.set("page", page);
    url.searchParams.set("pageSize", pageSize);

    const res = await fetch(url.toString(), {
      method: "GET",
      headers: HEADERS,
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(
        "GET /api/commercial/whitelist -> erro backend /indexpinsbaas:",
        res.status,
        text
      );

      return NextResponse.json(
        {
          ok: false,
          message: `Erro ao buscar whitelist (${res.status})`,
          details: text || null,
        },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("GET /api/commercial/whitelist erro inesperado:", error);
    return NextResponse.json(
      { ok: false, message: "Erro interno ao buscar whitelist" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const res = await fetch(
      `${BASE}/v1/accountmanager/generateverificationcode`,
      {
        method: "POST",
        headers: {
          ...HEADERS,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      console.error(
        "POST /api/commercial/whitelist -> erro backend /generateverificationcode:",
        res.status,
        data
      );

      return NextResponse.json(
        {
          ok: false,
          message: data?.message || data?.error || "Erro ao adicionar e-mail",
          raw: data,
        },
        { status: res.status }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("POST /api/commercial/whitelist erro inesperado:", error);
    return NextResponse.json(
      { ok: false, message: "Erro interno ao adicionar e-mail" },
      { status: 500 }
    );
  }
}
