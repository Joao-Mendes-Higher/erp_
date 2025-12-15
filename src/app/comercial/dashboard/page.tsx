import DashboardHeader from "@/components/dashboard-header";
import CommercialDashboard from "@/components/commercial/commercial-dashboard";
export default function Page() {
  const sectorName = "Comercial";
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader sectorName={sectorName} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <CommercialDashboard />
      </main>
    </div>
  );
}
