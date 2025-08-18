import React from "react";
import DashboardHeader from "@/components/dashboard-header";
import FinanceDashboard from "@/components/finance/finance-dashboard";
import OperationsDashboard from "@/components/operation/operations-dashboard";
import { notFound } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function DashboardPage({ params }: { params: Promise<{ sector: string }> }) {
  const { sector } = await params;

  if (sector !== 'financeiro' && sector !== 'operacional') {
    notFound();
  }

  const sectorName = sector === 'financeiro' ? 'Financeiro' : 'Operacional';

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader sectorName={sectorName} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        {sector === 'financeiro' ? <FinanceDashboard /> : <OperationsDashboard />}
      </main>
    </div>
  );
}
