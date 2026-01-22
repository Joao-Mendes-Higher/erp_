"use client";

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import DashboardHeader from "@/components/dashboard-header";

type FeeItem = { name: string; feePercent: number };

export default function AdminSpreadsPage() {
  const [items, setItems] = useState<FeeItem[]>([]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const res = await fetch('/api/admin/spreads', { cache: 'no-store' });
    const data = await res.json();
    setItems(data.fees || []);
  };

  useEffect(() => { load(); }, []);

  const setName = (idx: number, value: string) => {
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, name: value } : it));
  };

  const setPercent = (idx: number, value: number) => {
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, feePercent: value } : it));
  };

  const addItem = () => {
    setItems(prev => [...prev, { name: '', feePercent: 0 }]);
  };

  const removeItem = (idx: number) => {
    setItems(prev => prev.filter((_, i) => i !== idx));
  };

  const save = async () => {
    setSaving(true);
    try {
      await fetch('/api/admin/spreads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fees: items }) });
      alert('Salvo com sucesso');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <DashboardHeader sectorName={"Admin"} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="max-w-3xl mx-auto space-y-4">
          <div>
            <Link href="/operacional/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Button>
            </Link>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Taxas por Banco/Corretora</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {items.map((it, idx) => (
                  <div key={`${it.name}-${idx}`} className="grid grid-cols-12 gap-3 items-center">
                    <div className="col-span-7">
                      <Input placeholder="Nome do Banco/Corretora" value={it.name} onChange={e => setName(idx, e.target.value)} />
                    </div>
                    <div className="col-span-3">
                      <Input type="number" step="0.01" placeholder="%" value={isNaN(it.feePercent) ? '' as any : it.feePercent}
                        onChange={e => setPercent(idx, parseFloat(e.target.value))} />
                    </div>
                    <div className="col-span-2 flex justify-end">
                      <Button variant="destructive" onClick={() => removeItem(idx)}>Remover</Button>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between mt-2">
                  <Button variant="outline" onClick={addItem}>Adicionar Banco/Corretora</Button>
                  <Button onClick={save} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}


