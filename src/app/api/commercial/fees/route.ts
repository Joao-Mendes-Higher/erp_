import { NextRequest, NextResponse } from "next/server";
import { cookies } from 'next/headers';
import { createHmac } from 'crypto';

export const runtime = "nodejs";

const BASE = process.env.HIGHER_API_BASE_URL?.trim() || "https://api.production.higher.systems/v1/user";
function getHeaders(): Record<string, string> {
  const apiKey = process.env.HIGHER_API_KEY?.trim() || "";
  const systemHdr = process.env.HIGHER_SYSTEM_NAME?.trim() || "ApiGateway_ApiBackOffice";
  return {
    ApiKey: apiKey,
    System: systemHdr,
  };
}

export async function GET(_req: NextRequest) {
  try {
    const res = await fetch(`${BASE}/indexbaas`, {
      method: "GET",
      headers: getHeaders(),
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
    const c = await cookies();
    const token = c.get('auth_token')?.value || '';
    const parts = token.split('.');
    if (parts.length !== 3) return NextResponse.json({ ok: false, message: 'Não autorizado' }, { status: 401 });
    const signedData = `${parts[0]}.${parts[1]}`;
    const expected = createHmac('sha256', process.env.JWT_SECRET || 'dev-secret-change-me').update(signedData).digest('base64url');
    if (expected !== parts[2]) return NextResponse.json({ ok: false, message: 'Não autorizado' }, { status: 401 });
    const bodyB64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = bodyB64 + '='.repeat((4 - (bodyB64.length % 4)) % 4);
    const jsonPayload = Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(jsonPayload);
    const roles: string[] = payload.roles || [];
    const canMutate = roles.includes('admin') || roles.includes('comercial');
    if (!canMutate) return NextResponse.json({ ok: false, message: 'Permissão negada' }, { status: 403 });
    const body = await req.json();

    const res = await fetch(`${BASE}/editbaas`, {
      method: "PUT",
      headers: {
        ...getHeaders(),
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

