"use client";
import { UserCircle, LogOut, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useCallback, useState, useEffect } from 'react';
import { Logo } from './logo';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DashboardHeaderProps {
  sectorName: string;
}

export default function DashboardHeader({ sectorName }: DashboardHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);
  
  const sector = pathname?.startsWith('/financeiro') 
  ? 'financeiro' 
  : pathname?.startsWith('/comercial')
    ? 'comercial' 
    : 'operacional';

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await fetch('/api/auth', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setUserRoles(data?.roles || []);
        }
      } catch (error) {
        // Erro ao buscar roles
      } finally {
        setIsLoadingRoles(false);
      }
    };
    fetchRoles();
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await fetch('/api/auth', { method: 'DELETE' });
    } catch {}
    router.push('/');
  }, [router]);

  const logoHref = userRoles.includes('admin') || userRoles.includes('viewer') ? '/select-sector' : '#';

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 border-b bg-card/80 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-4">
        {isLoadingRoles ? (
          <Logo className="text-xl" />
        ) : logoHref === '#' ? (
          <div className="cursor-default">
            <Logo className="text-xl"/>
          </div>
        ) : (
          <Link 
            href={logoHref} 
            aria-label="Home"
          >
            <Logo className="text-xl"/>
          </Link>
        )}
        <h1 className="text-xl font-semibold text-foreground">
          <span className="text-muted-foreground">/</span> {sectorName}
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <TooltipProvider>
          {sector === 'operacional' && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href="/operacional/wallets">
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Wallet className="h-6 w-6" />
                    <span className="sr-only">Carteiras e Redes</span>
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p>Carteiras e Redes</p>
              </TooltipContent>
            </Tooltip>
          )}

          {sector !== 'financeiro' && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={sector === 'comercial' ? '/comercial/carteira' : '/admin/spreads'}>
                  <Button variant="ghost" size="icon" className="rounded-full">
                      <UserCircle className="h-6 w-6" />
                      <span className="sr-only">{sector === 'comercial' ? 'Carteira' : 'Taxas Banco/Corretoras'}</span>
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p>{sector === 'comercial' ? 'Carteira' : 'Taxas Banco/Corretoras'}</p>
              </TooltipContent>
            </Tooltip>
          )}
        </TooltipProvider>

        <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4"/>
            Sair
        </Button>
      </div>
    </header>
  );
}
