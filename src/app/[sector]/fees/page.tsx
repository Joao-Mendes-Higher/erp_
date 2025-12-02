import React from "react";
import { notFound } from "next/navigation";
import DashboardHeader from "@/components/dashboard-header";
import FeesDashboard from "@/components/commercial/fees-dashboard";

export const dynamic = "force-dynamic";

const sectorTitleMap: Record<string, string> = {
  financeiro: "Financeiro",
  operacional: "Operacional",
  comercial: "Comercial",
};

export default function FeesPage({ params }: { params: { sector: string } }) {
  const sector = sectorTitleMap[params.sector] ? params.sector : undefined;

  if (!sector) {
    notFound();
  }

  if (sector !== "comercial") {
    notFound();
  }

  const sectorName = sectorTitleMap[sector];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader sectorName={sectorName} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <FeesDashboard />
      </main>
    </div>
  );
}
