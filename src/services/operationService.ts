import type { Operation } from '@/lib/types';

const BASE_URL = '/api/operations';

export const getOperations = async (): Promise<Operation[]> => {
  const res = await fetch(BASE_URL, { cache: 'no-store' });
  if (!res.ok) throw new Error('Falha ao buscar operações');
  const data = await res.json();
  return data.map((op: any) => ({ ...op, date: new Date(op.date) })) as Operation[];
};

export const addOperation = async (operationData: Omit<Operation, 'id'>): Promise<Operation> => {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(operationData),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const errorMessage = errorData.message || 'Falha ao criar operação';
    const error = new Error(errorMessage);
    (error as any).status = res.status;
    throw error;
  }
  const created = await res.json();
  return { ...created, date: new Date(created.date) } as Operation;
};

export const updateOperation = async (id: string, operationData: Partial<Omit<Operation, 'id'>>): Promise<void> => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(operationData),
  });
  if (!res.ok) throw new Error('Falha ao atualizar operação');
};

export const deleteOperation = async (id: string): Promise<void> => {
  const res = await fetch(`${BASE_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Falha ao excluir operação');
};

export const refreshOperationTxId = async (id: string): Promise<string | null> => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'refreshTxId' }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return (typeof data?.txId === 'string' && data.txId) ? data.txId : null;
};
