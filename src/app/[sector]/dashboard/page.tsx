import React from "react";
import { notFound } from "next/navigation";
import DashboardHeader from "@/components/dashboard-header";
import FinanceDashboard from "@/components/finance/finance-dashboard";
import OperationsDashboard from "@/components/operation/operations-dashboard";
import CommercialDashboard from "@/components/commercial/commercial-dashboard";

export const dynamic = 'force-dynamic';

const sectorTitleMap: Record<string, string> = {
  financeiro: 'Financeiro',
  operacional: 'Operacional',
  comercial: 'Comercial',
};

export default function DashboardPage({ params }: { params: { sector: string } }) {
  const sector = sectorTitleMap[params.sector] ? params.sector : undefined;

  if (!sector) {
    notFound();
  }

  const sectorName = sectorTitleMap[sector];

  const dashboard = (() => {
    if (sector === 'financeiro') return <FinanceDashboard />;
    if (sector === 'operacional') return <OperationsDashboard />;
    return <CommercialDashboard />;
  })();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader sectorName={sectorName} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        {dashboard}
      </main>
    </div>
  );
}
