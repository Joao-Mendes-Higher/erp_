import DashboardHeader from "@/components/dashboard-header";
import FinanceIndicators from "@/components/finance/finance-indicators";

export default function IndicadoresPage() {
    return (
        <div className="min-h-screen bg-background">
            <DashboardHeader sectorName="Financeiro" />
            <main className="p-4 sm:p-6 lg:p-8">
                <FinanceIndicators />
            </main>
        </div>
    );
}
