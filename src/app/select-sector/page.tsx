import Link from 'next/link';
import { Landmark, Briefcase, TrendingUp } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Logo } from '@/components/logo';

export default function SectorSelectionPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-8">
      <div className="text-center mb-12 animate-fade-in-down">
        <Logo className="text-4xl justify-center" />
        <p className="text-muted-foreground mt-2 text-lg">Escolha o setor para acessar o sistema.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
        <Link href="/financeiro/login" className="animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          <Card className="group hover:border-primary hover:shadow-2xl transition-all duration-300 ease-in-out cursor-pointer h-full">
            <CardHeader className="flex flex-col items-center justify-center p-8 text-center">
              <Landmark className="w-16 h-16 mb-4 text-primary group-hover:scale-110 transition-transform duration-300" />
              <CardTitle className="text-2xl font-semibold">Financeiro</CardTitle>
              <CardDescription className="mt-2">Acesse as ferramentas e métricas do setor financeiro.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/comercial/login" className="animate-fade-in-up" style={{ animationDelay: '400ms' }}>
          <Card className="group hover:border-primary hover:shadow-2xl transition-all duration-300 ease-in-out cursor-pointer h-full">
            <CardHeader className="flex flex-col items-center justify-center p-8 text-center">
              <TrendingUp className="w-16 h-16 mb-4 text-primary group-hover:scale-110 transition-transform duration-300" />
              <CardTitle className="text-2xl font-semibold">Comercial</CardTitle>
              <CardDescription className="mt-2">Acesse as ferramentas e métricas do setor comercial.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/operacional/login" className="animate-fade-in-up" style={{ animationDelay: '400ms' }}>
          <Card className="group hover:border-primary hover:shadow-2xl transition-all duration-300 ease-in-out cursor-pointer h-full">
            <CardHeader className="flex flex-col items-center justify-center p-8 text-center">
              <Briefcase className="w-16 h-16 mb-4 text-primary group-hover:scale-110 transition-transform duration-300" />
              <CardTitle className="text-2xl font-semibold">Operacional</CardTitle>
              <CardDescription className="mt-2">Acesse as ferramentas e métricas do setor operacional.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>
    </main>
  );
}

