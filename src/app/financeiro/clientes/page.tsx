import DashboardHeader from "@/components/dashboard-header";
import FinanceClients from "@/components/finance/finance-clients";

export default function Page() {
    const sectorName = "Financeiro";
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <DashboardHeader sectorName={sectorName} />
            <main className="flex-1 p-4 sm:p-6 lg:p-8">
                <FinanceClients />
            </main>
        </div>
    );
}
