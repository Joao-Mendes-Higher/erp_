import { ERPClientRecord, ERPMonthlyVolumeRecord } from "@/types/omie.types";

export function groupBy<T, K extends keyof any>(arr: T[], keyGetter: (x: T) => K): Record<K, T[]> {
  return arr.reduce((acc, item) => {
    const key = keyGetter(item);
    (acc[key] = acc[key] || []).push(item);
    return acc;
  }, {} as Record<K, T[]>);
}

export function buildClients(operations: any[]): ERPClientRecord[] {
  const byCnpj = groupBy(operations, (op) => op.cnpj);

  return Object.entries(byCnpj).map(([cnpj, ops]) => {
    const sorted = ops.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const last = sorted[sorted.length - 1];
    const first = sorted[0];

    const timeBetweenOps =
      sorted.length > 1
        ? Math.floor(
            (new Date(last.date).getTime() - new Date(first.date).getTime()) /
              (1000 * 60 * 60 * 24)
          )
        : 0;

    const volumeTotal = ops.reduce((acc, o) => acc + (o.brlValue || 0), 0);
    const avgRate =
      ops.reduce((acc, o) => acc + (o.clientRate || 0), 0) / ops.length;

    let activity = "ativo";
    if (timeBetweenOps > 60) activity = "inativo";
    else if (timeBetweenOps > 30) activity = "pouco-ativo";

    return {
      integrationId: cnpj,
      legalName: ops[0].companyName,
      taxpayerId: cnpj,
      email: undefined,
      phone: undefined,
      tags: [activity],
      characteristics: {
        ultimo_movimento: last.date,
        primeiro_movimento: first.date,
        dias_entre_operacoes: timeBetweenOps,
        volumetria_reais: volumeTotal,
        media_taxa_cliente: avgRate,
      },
    };
  });
}

export function buildMonthlyVolumes(operations: any[]): ERPMonthlyVolumeRecord[] {
  const records: ERPMonthlyVolumeRecord[] = [];

  const byCnpj = groupBy(operations, (op) => op.cnpj);

  for (const [cnpj, ops] of Object.entries(byCnpj)) {
    const byMonth = groupBy(ops, (o) => {
      const d = new Date(o.date);
      return `${d.getFullYear()}-${d.getMonth() + 1}`;
    });

    for (const [ym, list] of Object.entries(byMonth)) {
      const [year, month] = ym.split("-").map(Number);

      const totalValue = list.reduce((acc, o) => acc + (o.brlValue || 0), 0);
      const totalCount = list.length;
      const avgTicket = totalValue / totalCount;

      records.push({
        clientIntegrationId: cnpj,
        year,
        month,
        totalValue,
        totalCount,
        avgTicket,
      });
    }
  }

  return records;
}
