"use client";
import { UserCircle, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useCallback } from 'react';
import { Logo } from './logo';

interface DashboardHeaderProps {
  sectorName: string;
}

export default function DashboardHeader({ sectorName }: DashboardHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const sector = pathname?.startsWith('/financeiro') 
  ? 'financeiro' 
  : pathname?.startsWith('/comercial')
    ? 'comercial' 
    : 'operacional';

  const handleLogout = useCallback(async () => {
    try {
      await fetch('/api/auth', { method: 'DELETE' });
    } catch {}
    router.push(`/${sector}/login`);
  }, [router, sector]);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 border-b bg-card/80 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-4">
        <Link href="/" aria-label="Home">
            <Logo className="text-xl"/>
        </Link>
        <h1 className="text-xl font-semibold text-foreground">
          <span className="text-muted-foreground">/</span> {sectorName}
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <Link href="/admin/login">
          <Button variant="ghost" size="icon" className="rounded-full">
              <UserCircle className="h-6 w-6" />
              <span className="sr-only">Perfil do usuário</span>
          </Button>
        </Link>
        <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4"/>
            Sair
        </Button>
      </div>
    </header>
  );
}
