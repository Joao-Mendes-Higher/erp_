"use client";
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useCallback, useState, useEffect } from 'react';
import { Logo } from './logo';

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
    } catch { }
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
            <Logo className="text-xl" />
          </div>
        ) : (
          <Link
            href={logoHref}
            aria-label="Home"
          >
            <Logo className="text-xl" />
          </Link>
        )}
        <h1 className="text-xl font-semibold text-foreground">
          <span className="text-muted-foreground">/</span> {sectorName}
        </h1>
      </div>
      <div className="flex items-center gap-2">
        {sector === 'operacional' && (
          <Link href="/operacional/wallets">
            <Button variant="ghost" size="sm" className="text-sm text-muted-foreground hover:text-foreground">
              Cadastro de Clientes
            </Button>
          </Link>
        )}

        {sector === 'financeiro' && (
          <>
            <Link href="/financeiro/clientes">
              <Button variant="ghost" size="sm" className="text-sm text-muted-foreground hover:text-foreground">
                Volumetria dos Clientes
              </Button>
            </Link>
            <Link href="/financeiro/indicadores">
              <Button variant="ghost" size="sm" className="text-sm text-muted-foreground hover:text-foreground">
                Indicadores
              </Button>
            </Link>
          </>
        )}

        {sector === 'comercial' && (
          <>
            <Link href="/comercial/carteira">
              <Button variant="ghost" size="sm" className="text-sm text-muted-foreground hover:text-foreground">
                Carteira
              </Button>
            </Link>
            <Link href="/comercial/fees">
              <Button variant="ghost" size="sm" className="text-sm text-muted-foreground hover:text-foreground">
                FeeS / Taxas
              </Button>
            </Link>
          </>
        )}

        {sector === 'operacional' && (
          <Link href="/admin/spreads">
            <Button variant="ghost" size="sm" className="text-sm text-muted-foreground hover:text-foreground">
              Taxas Banco/Corretoras
            </Button>
          </Link>
        )}

        <Button variant="outline" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Sair
        </Button>
      </div>
    </header>
  );
}
