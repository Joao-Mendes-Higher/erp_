export interface WhitelistItem {
  email: string;
  code: string;
}

interface WhitelistResult {
  items: WhitelistItem[];
  totalPages: number;
  totalItems: number;
}

export async function fetchWhitelist(
  page = 1,
  pageSize = 10
): Promise<WhitelistResult> {
  const res = await fetch(
    `/api/commercial/whitelist?page=${page}&pageSize=${pageSize}`,
    {
      method: "GET",
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error("Erro ao carregar whitelist");
  }

  const payload: any = await res.json();
  const data: any[] = Array.isArray(payload?.data) ? payload.data : [];

  return {
    items: data.map((i) => ({
      email: i?.email ?? "-",
      code: i?.pinHash ?? "-",
    })),
    totalPages: payload?.totalPages ?? 1,
    totalItems: payload?.totalItems ?? data.length,
  };
}

export async function addWhitelistEmail(email: string): Promise<WhitelistItem> {
  const res = await fetch("/api/commercial/whitelist", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  const data: any = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = String(data?.message || data?.error || "").toLowerCase();

    if (
      res.status === 409 ||
      msg.includes("usuário já cadastrado") ||
      msg.includes("usuario ja cadastrado") ||
      msg.includes("já cadastrado") ||
      msg.includes("ja cadastrado") ||
      msg.includes("duplicate")
    ) {
      const e: any = new Error("DUPLICATE_EMAIL");
      e.userMessage = "E-mail já está cadastrado.";
      throw e;
    }

    const e: any = new Error("GENERIC_ERROR");
    e.userMessage = "Não foi possível adicionar o e-mail.";
    e.raw = data;
    throw e;
  }

  return {
    email: data?.email ?? email,
    code: data?.code ?? data?.pinHash ?? "-",
  };
}

