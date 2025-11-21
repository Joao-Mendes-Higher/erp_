import { NextResponse } from "next/server";
import { loadOperations } from "@/lib/loadOperations";
import { buildClients, buildMonthlyVolumes } from "@/lib/metricsBuilder";

export async function POST() {
  try {
    const operations = await loadOperations();

    if (!operations.length) {
      return NextResponse.json(
        { error: "Não há operações no Mongo" },
        { status: 400 }
      );
    }

    const clients = buildClients(operations);
    const monthlyVolumes = buildMonthlyVolumes(operations);

    const syncResponse = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/integrations/omie/sync`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clients, monthlyVolumes }),
      }
    );

    const result = await syncResponse.json();

    return NextResponse.json({
      message: "Processamento ERP -> Omie concluído",
      operations_count: operations.length,
      clients_count: clients.length,
      monthlyVolumes_count: monthlyVolumes.length,
      omie_response: result,
    });
  } catch (e) {
    console.error("[ERP-PROCESS] Error:", e);
    return NextResponse.json(
      { error: "Falha geral", details: String(e) },
      { status: 500 }
    );
  }
}

