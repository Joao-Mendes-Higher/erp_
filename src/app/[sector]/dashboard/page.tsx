import { notFound } from 'next/navigation';
import DashboardHeader from '@/components/dashboard-header';
import FinanceDashboard from '@/components/finance-dashboard';
import OperationsDashboard from '@/components/operations-dashboard';

export default function DashboardPage({ params }: { params: { sector: string } }) {
  const { sector } = params;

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
