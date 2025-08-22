"use client";

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type MinSpread = { currency: string; minSpread: number };

export default function AdminSpreadsPage() {
  const [items, setItems] = useState<MinSpread[]>([]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const res = await fetch('/api/admin/spreads', { cache: 'no-store' });
    const data = await res.json();
    setItems(data.spreads || []);
  };

  useEffect(() => { load(); }, []);

  const setValue = (idx: number, value: number) => {
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, minSpread: value } : it));
  };

  const save = async () => {
    setSaving(true);
    try {
      await fetch('/api/admin/spreads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ spreads: items }) });
      alert('Salvo com sucesso');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Spreads mínimos por moeda</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {items.map((it, idx) => (
              <div key={it.currency} className="flex items-center gap-2">
                <div className="w-16 font-medium">{it.currency}</div>
                <Input type="number" step="0.0001" value={isNaN(it.minSpread) ? '' : it.minSpread}
                  onChange={e => setValue(idx, parseFloat(e.target.value))} />
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={save} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


