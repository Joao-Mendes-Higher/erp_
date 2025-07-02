import { Landmark, Briefcase, UserCircle, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface DashboardHeaderProps {
  sectorName: string;
}

export default function DashboardHeader({ sectorName }: DashboardHeaderProps) {
  const SectorIcon = sectorName === 'Financeiro' ? Landmark : Briefcase;
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 border-b bg-card/80 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-4">
        <Link href="/" aria-label="Home">
            <SectorIcon className="h-8 w-8 text-primary" />
        </Link>
        <h1 className="text-xl font-semibold text-foreground">
          <span className="text-primary font-bold">SectorWise</span> / {sectorName}
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="rounded-full">
            <UserCircle className="h-6 w-6" />
            <span className="sr-only">Perfil do usuário</span>
        </Button>
        <Button variant="outline" asChild>
            <Link href="/">
                <LogOut className="mr-2 h-4 w-4"/>
                Sair
            </Link>
        </Button>
      </div>
    </header>
  );
}
