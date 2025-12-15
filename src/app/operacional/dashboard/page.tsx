import DashboardHeader from "@/components/dashboard-header";
import OperationsDashboard from "@/components/operation/operations-dashboard";
export default function Page() {
  const sectorName = "Operacional";
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader sectorName={sectorName} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <OperationsDashboard />
      </main>
    </div>
  );
}
