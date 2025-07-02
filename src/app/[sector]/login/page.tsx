"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Landmark, Briefcase, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const router = useRouter();
  const params = useParams();
  const sector = Array.isArray(params.sector) ? params.sector[0] : params.sector;
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const sectorName = sector === 'financeiro' ? 'Financeiro' : 'Operacional';
  const SectorIcon = sector === 'financeiro' ? Landmark : Briefcase;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Mock authentication
    setTimeout(() => {
      if (email === 'admin@sectorwise.com' && password === 'password') {
        toast({
          title: "Login bem-sucedido!",
          description: `Redirecionando para o dashboard ${sectorName}.`,
        });
        router.push(`/${sector}/dashboard`);
      } else {
        toast({
          variant: "destructive",
          title: "Erro de autenticação",
          description: "Credenciais inválidas. Por favor, tente novamente.",
        });
        setIsLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl animate-fade-in-scale">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center mb-4">
             <SectorIcon className="w-10 h-10 mr-2 text-primary"/>
             <CardTitle className="text-3xl font-bold">Setor {sectorName}</CardTitle>
          </div>
          <CardDescription>Use 'admin@sectorwise.com' e 'password' para entrar.</CardDescription>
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
          <div className="mt-6 text-center">
             <Button variant="link" asChild>
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar para a seleção de setor
                </Link>
             </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
