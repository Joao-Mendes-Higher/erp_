import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

function getConfig() {
  const API_BASE_URL = process.env.HIGHER_API_BASE_URL?.trim() || "https://api.production.higher.systems";
  const BASIC_AUTH = process.env.HIGHER_BASIC_AUTH?.trim() || "";
  const APIKEY = process.env.HIGHER_API_KEY?.trim() || "";
  const TENANT = process.env.HIGHER_TENANT?.trim() || "ab214c24-174e-4592-b780-1912d1137cc8";
  const SERVICE_ACCOUNT = process.env.HIGHER_SERVICE_ACCOUNT?.trim() || "adm";
  return { API_BASE_URL, BASIC_AUTH, APIKEY, TENANT, SERVICE_ACCOUNT };
}

function logError(message: string, error: any, requestInfo?: any) {
  console.error(`[Whitelist API] ${message}`, {
    error:
      error instanceof Error
        ? {
            message: error.message,
            stack: error.stack,
            name: error.name,
          }
        : error,
    timestamp: new Date().toISOString(),
    requestInfo,
  });
}

async function authenticateWithHigher(requestId: string): Promise<string> {
  const { API_BASE_URL, BASIC_AUTH } = getConfig();

  console.log(`[Whitelist API] [${requestId}] Fazendo login na Higher API...`);

  const loginResponse = await fetch(`${API_BASE_URL}/v1/authentication/login`, {
    method: "POST",
    headers: {
      accept: "*/*",
      "Content-Type": "application/json",
      Authorization: `Basic ${BASIC_AUTH}`,
    },
  });

  if (!loginResponse.ok) {
    const errorData = await loginResponse.json().catch(() => ({}));
    console.error(`[Whitelist API] [${requestId}] Erro no login:`, {
      status: loginResponse.status,
      statusText: loginResponse.statusText,
      errorData,
    });
    throw new Error(
      `Erro no login: ${
        (errorData as any).message ||
        loginResponse.statusText ||
        "Desconhecido"
      }`
    );
  }

  const token = await loginResponse.text();

  if (!token || token.trim() === "") {
    console.error(
      `[Whitelist API] [${requestId}] Token vazio na resposta do login`
    );
    throw new Error("Token vazio na resposta do login");
  }

  console.log(`[Whitelist API] [${requestId}] Login realizado com sucesso`);
  return token;
}

export async function GET(req: NextRequest) {
  const requestId = crypto.randomUUID();
  const { API_BASE_URL, APIKEY, TENANT, SERVICE_ACCOUNT } = getConfig();

  try {
    const { searchParams } = new URL(req.url);
    const page = searchParams.get("page") ?? "1";
    const pageSize = searchParams.get("pageSize") ?? "10";

    console.log(
      `[Whitelist API] [${requestId}] Buscando whitelist (page=${page}, pageSize=${pageSize})`
    );

    const jwtToken = await authenticateWithHigher(requestId);

    const url = new URL("/v1/accountmanager/indexpinsbaas", API_BASE_URL);
    url.searchParams.set("page", page);
    url.searchParams.set("pageSize", pageSize);

    const apiResponse = await fetch(url.toString(), {
      method: "GET",
      headers: {
        APIKEY,
        Authorization: `Bearer ${jwtToken}`,
        "X-Tenant": TENANT,
        ServiceAccountName: SERVICE_ACCOUNT,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!apiResponse.ok) {
      const errorData = await apiResponse.json().catch(() => ({}));
      console.error(
        `[Whitelist API] [${requestId}] Erro backend /indexpinsbaas:`,
        {
          status: apiResponse.status,
          statusText: apiResponse.statusText,
          errorData,
        }
      );

      return NextResponse.json(
        {
          ok: false,
          message: `Erro ao buscar whitelist (${apiResponse.status})`,
          details: errorData || null,
          requestId,
        },
        { status: apiResponse.status }
      );
    }

    const data = await apiResponse.json();
    console.log(`[Whitelist API] [${requestId}] Whitelist obtida com sucesso`);

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    logError("Erro inesperado ao buscar whitelist", error, { requestId });
    return NextResponse.json(
      {
        ok: false,
        message: "Erro interno ao buscar whitelist",
        requestId,
        details:
          process.env.NODE_ENV === "development"
            ? error instanceof Error
              ? error.message
              : String(error)
            : undefined,
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const requestId = crypto.randomUUID();
  const { API_BASE_URL, APIKEY, TENANT, SERVICE_ACCOUNT } = getConfig();

  try {
    const body = await req.json();

    console.log(
      `[Whitelist API] [${requestId}] Criando código de verificação para e-mail`,
      body?.email
    );

    const jwtToken = await authenticateWithHigher(requestId);

    const apiResponse = await fetch(
      `${API_BASE_URL}/v1/accountmanager/generateverificationcode`,
      {
        method: "POST",
        headers: {
          APIKEY,
          Authorization: `Bearer ${jwtToken}`,
          "X-Tenant": TENANT,
          ServiceAccountName: SERVICE_ACCOUNT,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const data = await apiResponse.json().catch(() => ({}));

    if (!apiResponse.ok) {
      console.error(
        `[Whitelist API] [${requestId}] Erro backend /generateverificationcode:`,
        {
          status: apiResponse.status,
          statusText: apiResponse.statusText,
          data,
        }
      );

      return NextResponse.json(
        {
          ok: false,
          message:
            (data as any)?.message ||
            (data as any)?.error ||
            "Erro ao adicionar e-mail",
          raw: data,
          requestId,
        },
        { status: apiResponse.status }
      );
    }

    console.log(`[Whitelist API] [${requestId}] Código gerado com sucesso`);

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    logError("Erro inesperado ao adicionar e-mail na whitelist", error, {
      requestId,
    });
    return NextResponse.json(
      {
        ok: false,
        message: "Erro interno ao adicionar e-mail",
        requestId,
        details:
          process.env.NODE_ENV === "development"
            ? error instanceof Error
              ? error.message
              : String(error)
            : undefined,
      },
      { status: 500 }
    );
  }
}
