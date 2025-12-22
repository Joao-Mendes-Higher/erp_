"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from "@/hooks/use-toast";
import { Logo } from '@/components/logo';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Verificar se já está autenticado ao carregar
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          const roles: string[] = data?.roles || [];
          
          // Se for admin ou viewer, redireciona para seleção de setores
          if (roles.includes('admin') || roles.includes('viewer')) {
            router.push('/select-sector');
            return;
          }
          
          // Se tiver role de setor específico, redireciona para o dashboard do setor
          if (roles.includes('financeiro')) {
            router.push('/financeiro/dashboard');
            return;
          }
          if (roles.includes('comercial')) {
            router.push('/comercial/dashboard');
            return;
          }
          if (roles.includes('operacional')) {
            router.push('/operacional/dashboard');
            return;
          }
        }
      } catch (error) {
        // Não autenticado, continuar na página de login
      } finally {
        setIsCheckingAuth(false);
      }
    };
    checkAuth();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Falha no login');
      }
      const data = await res.json();
      const roles: string[] = data?.roles || [];
      
      // Se for admin ou viewer, redireciona para seleção de setores
      if (roles.includes('admin') || roles.includes('viewer')) {
        toast({ title: 'Login bem-sucedido!', description: 'Redirecionando para seleção de setores.' });
        router.push('/select-sector');
        return;
      }
      
      // Se tiver role de setor específico, redireciona para o dashboard do setor
      if (roles.includes('financeiro')) {
        toast({ title: 'Login bem-sucedido!', description: 'Redirecionando para o dashboard Financeiro.' });
        router.push('/financeiro/dashboard');
        return;
      }
      if (roles.includes('comercial')) {
        toast({ title: 'Login bem-sucedido!', description: 'Redirecionando para o dashboard Comercial.' });
        router.push('/comercial/dashboard');
        return;
      }
      if (roles.includes('operacional')) {
        toast({ title: 'Login bem-sucedido!', description: 'Redirecionando para o dashboard Operacional.' });
        router.push('/operacional/dashboard');
        return;
      }
      
      // Se não tiver nenhuma role conhecida, redireciona para seleção de setores
      toast({ title: 'Login bem-sucedido!', description: 'Redirecionando para seleção de setores.' });
      router.push('/select-sector');
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Erro de autenticação', description: err.message || 'Credenciais inválidas.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl animate-fade-in-scale">
        <CardHeader className="text-center">
          <Logo className="justify-center mb-4" />
          <CardTitle className="text-2xl font-bold text-muted-foreground -mt-4">ERP Higher</CardTitle>
          <CardDescription className="pt-2">Acesse com seu email e senha.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="********"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
