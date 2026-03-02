"use client";

import React, { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Trash2, Wallet, Pencil, Merge, UserPlus } from "lucide-react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type WalletType = {
  address: string;
  network: string;
};

type Client = {
  id?: number;
  userId?: number | string;
  name?: string;
  tradingName?: string;
  businessName?: string;
  doc?: string;
  wallets?: WalletType[];
  fromDb?: boolean; // true se veio da collection `clients`
};

function formatCPF(rawValue: string): string {
  const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 11);
  const len = digitsOnly.length;
  if (len === 0) return '';
  if (len <= 3) return digitsOnly;
  if (len <= 6) return `${digitsOnly.slice(0, 3)}.${digitsOnly.slice(3)}`;
  if (len <= 9) return `${digitsOnly.slice(0, 3)}.${digitsOnly.slice(3, 6)}.${digitsOnly.slice(6)}`;
  return `${digitsOnly.slice(0, 3)}.${digitsOnly.slice(3, 6)}.${digitsOnly.slice(6, 9)}-${digitsOnly.slice(9)}`;
}

function formatCNPJ(rawValue: string): string {
  const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 14);
  const len = digitsOnly.length;
  if (len === 0) return '';
  if (len <= 2) return digitsOnly;
  if (len <= 5) return `${digitsOnly.slice(0, 2)}.${digitsOnly.slice(2)}`;
  if (len <= 8) return `${digitsOnly.slice(0, 2)}.${digitsOnly.slice(2, 5)}.${digitsOnly.slice(5)}`;
  if (len <= 12) return `${digitsOnly.slice(0, 2)}.${digitsOnly.slice(2, 5)}.${digitsOnly.slice(5, 8)}/${digitsOnly.slice(8)}`;
  return `${digitsOnly.slice(0, 2)}.${digitsOnly.slice(2, 5)}.${digitsOnly.slice(5, 8)}/${digitsOnly.slice(8, 12)}-${digitsOnly.slice(12)}`;
}

function formatDocument(rawValue: string): string {
  const digitsOnly = rawValue.replace(/\D/g, '');
  if (digitsOnly.length <= 11) {
    return formatCPF(rawValue);
  }
  return formatCNPJ(rawValue);
}

const NETWORKS = ["TRX", "BSC", "ETH", "BTC", "MATIC", "SOL"];


import { getOperations } from "@/services/operationService";

export default function WalletsDashboard() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWallets, setEditingWallets] = useState<WalletType[]>([]);

  // Modal para adicionar cliente
  const [isAddClientOpen, setIsAddClientOpen] = useState(false);
  const [newClientName, setNewClientName] = useState("");
  const [newClientDoc, setNewClientDoc] = useState("");
  const [isAddingSaving, setIsAddingSaving] = useState(false);

  // Modal para editar cliente
  const [isEditClientOpen, setIsEditClientOpen] = useState(false);
  const [editClientId, setEditClientId] = useState("");
  const [editClientName, setEditClientName] = useState("");
  const [editClientDoc, setEditClientDoc] = useState("");
  const [isEditSaving, setIsEditSaving] = useState(false);

  // Modal de confirmação de merge
  const [isMergeOpen, setIsMergeOpen] = useState(false);
  const [mergeSource, setMergeSource] = useState<Client | null>(null);
  const [mergeTarget, setMergeTarget] = useState<Client | null>(null);
  const [isMerging, setIsMerging] = useState(false);

  // Modal para seleção manual de merge
  const [isManualMergeOpen, setIsManualMergeOpen] = useState(false);
  const [manualMergeSource, setManualMergeSource] = useState<Client | null>(null);

  const { toast } = useToast();

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch operations to extract clients
      const operations = await getOperations();

      const clientMap = new Map<string, Client>();

      operations.forEach(op => {
        const name = (op.companyName || op.customer || "").trim();
        const doc = (op.cnpj || "").trim();
        const clientId = op.clientId || (doc ? `CLI-${doc.replace(/\D/g, '')}` : "");

        if (!name) return;

        // Use clientId as key if available, otherwise name
        const key = clientId || name;

        if (!clientMap.has(key)) {
          clientMap.set(key, {
            userId: key, // Using clientId/name as userId for matching
            name: name,
            doc: doc,
            tradingName: name, // Fallback
            businessName: name, // Fallback
            wallets: [],
            fromDb: false,
            hasOperations: true,
          });
        }
      });

      // Fetch clients from the clients collection
      try {
        const clientsRes = await fetch("/api/operacional/clients");
        const clientsData = await clientsRes.json();
        if (Array.isArray(clientsData)) {
          clientsData.forEach((c: any) => {
            const key = c.clientId || c.name;
            if (!clientMap.has(key)) {
              clientMap.set(key, {
                userId: c.clientId,
                name: c.name,
                doc: c.doc || "",
                tradingName: c.name,
                businessName: c.name,
                wallets: [],
                fromDb: true,
              });
            } else {
              // Merge: prefer DB data for name/doc
              const existing = clientMap.get(key)!;
              existing.fromDb = true;
              if (c.name) existing.name = c.name;
              if (c.doc) existing.doc = c.doc;
            }
          });
        }
      } catch {
        // Silently fail – clients collection may not exist yet
      }

      const clientList = Array.from(clientMap.values());

      // Fetch wallets
      const walletsRes = await fetch("/api/operacional/wallets");
      const walletsData = await walletsRes.json();
      const walletsMap = new Map<string, WalletType[]>();

      if (Array.isArray(walletsData)) {
        walletsData.forEach((item: any) => {
          walletsMap.set(String(item.clientId), item.wallets);
        });
      }

      // Merge
      const merged = clientList.map((c) => ({
        ...c,
        wallets: walletsMap.get(String(c.userId)) || [],
      }));

      setClients(merged);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar a lista de clientes.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // === Wallet management ===
  const handleOpenModal = (client: Client) => {
    setSelectedClient(client);
    setEditingWallets(client.wallets ? [...client.wallets] : []);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedClient(null);
    setEditingWallets([]);
  };

  const handleAddWallet = () => {
    setEditingWallets([...editingWallets, { address: "", network: "" }]);
  };

  const handleRemoveWallet = (index: number) => {
    const newWallets = [...editingWallets];
    newWallets.splice(index, 1);
    setEditingWallets(newWallets);
  };

  const handleWalletChange = (index: number, field: keyof WalletType, value: string) => {
    const newWallets = [...editingWallets];
    newWallets[index] = { ...newWallets[index], [field]: value };
    setEditingWallets(newWallets);
  };

  const handleSave = async () => {
    if (!selectedClient) return;

    // Validate
    const isValid = editingWallets.every(w => w.address.trim() && w.network);
    if (!isValid) {
      toast({
        variant: "destructive",
        title: "Dados inválidos",
        description: "Preencha todos os campos de endereço e rede.",
      });
      return;
    }

    try {
      const res = await fetch("/api/operacional/wallets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: String(selectedClient.userId),
          wallets: editingWallets,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      toast({
        title: "Sucesso",
        description: "Carteiras atualizadas com sucesso.",
      });

      handleCloseModal();
      fetchData();
    } catch (error) {
      console.error("Error saving wallets:", error);
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description: "Não foi possível atualizar as carteiras.",
      });
    }
  };

  // === Add client ===
  const handleAddClient = async () => {
    if (!newClientName.trim()) {
      toast({ variant: "destructive", title: "Nome é obrigatório" });
      return;
    }
    setIsAddingSaving(true);
    try {
      const res = await fetch("/api/operacional/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newClientName.trim(), doc: newClientDoc.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ variant: "destructive", title: "Erro", description: data.message || "Erro ao criar cliente." });
        return;
      }
      toast({ title: "Sucesso", description: "Cliente adicionado com sucesso." });
      setIsAddClientOpen(false);
      setNewClientName("");
      setNewClientDoc("");
      fetchData();
    } catch {
      toast({ variant: "destructive", title: "Erro ao criar cliente" });
    } finally {
      setIsAddingSaving(false);
    }
  };

  // === Edit client ===
  const openEditClient = (client: Client) => {
    setEditClientId(String(client.userId));
    setEditClientName(client.name || "");
    setEditClientDoc(client.doc || "");
    setIsEditClientOpen(true);
  };

  const handleEditClient = async () => {
    if (!editClientName.trim()) {
      toast({ variant: "destructive", title: "Nome é obrigatório" });
      return;
    }
    setIsEditSaving(true);
    try {
      const res = await fetch("/api/operacional/clients", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: editClientId, name: editClientName.trim(), doc: editClientDoc.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ variant: "destructive", title: "Erro", description: data.message || "Erro ao editar cliente." });
        return;
      }
      toast({ title: "Sucesso", description: "Cliente atualizado com sucesso." });
      setIsEditClientOpen(false);
      fetchData();
    } catch {
      toast({ variant: "destructive", title: "Erro ao editar cliente" });
    } finally {
      setIsEditSaving(false);
    }
  };

  // === Manual merge ===
  const startManualMerge = (client: Client) => {
    setManualMergeSource(client);
    setIsManualMergeOpen(true);
  };

  const confirmManualMerge = (target: Client) => {
    setIsManualMergeOpen(false);
    openMergeDialog(manualMergeSource!, target);
  };

  // === Merge/unify ===
  const detectDuplicates = (): [Client, Client][] => {
    const pairs: [Client, Client][] = [];
    for (let i = 0; i < clients.length; i++) {
      for (let j = i + 1; j < clients.length; j++) {
        const a = clients[i];
        const b = clients[j];
        const nameA = (a.name || "").trim().toLowerCase();
        const nameB = (b.name || "").trim().toLowerCase();
        const docA = (a.doc || "").replace(/\D/g, "");
        const docB = (b.doc || "").replace(/\D/g, "");
        if (nameA && nameB && docA && docB && nameA === nameB && docA === docB && a.userId !== b.userId) {
          pairs.push([a, b]);
        }
      }
    }
    return pairs;
  };

  const openMergeDialog = (source: Client, target: Client) => {
    setMergeSource(source);
    setMergeTarget(target);
    setIsMergeOpen(true);
  };

  const handleMerge = async () => {
    if (!mergeSource || !mergeTarget) return;
    setIsMerging(true);
    try {
      const res = await fetch("/api/operacional/clients/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceClientId: String(mergeSource.userId),
          targetClientId: String(mergeTarget.userId),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ variant: "destructive", title: "Erro", description: data.message || "Erro ao unificar." });
        return;
      }
      toast({ title: "Sucesso", description: `Clientes unificados. ${data.operationsUpdated} operações atualizadas.` });
      setIsMergeOpen(false);
      setMergeSource(null);
      setMergeTarget(null);
      fetchData();
    } catch {
      toast({ variant: "destructive", title: "Erro ao unificar clientes" });
    } finally {
      setIsMerging(false);
    }
  };

  // === Delete client ===
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDelete = (client: Client) => {
    setClientToDelete(client);
    setIsDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!clientToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/operacional/clients?clientId=${clientToDelete.userId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ variant: "destructive", title: "Erro", description: data.message || "Erro ao excluir cliente." });
        return;
      }
      toast({ title: "Sucesso", description: "Cliente excluído com sucesso." });
      setIsDeleteOpen(false);
      setClientToDelete(null);
      fetchData();
    } catch {
      toast({ variant: "destructive", title: "Erro ao excluir cliente" });
    } finally {
      setIsDeleting(false);
    }
  };

  const duplicates = detectDuplicates();

  const filteredClients = clients.filter((c) => {
    const term = searchTerm.toLowerCase();
    return (
      c.name?.toLowerCase().includes(term) ||
      c.tradingName?.toLowerCase().includes(term) ||
      c.businessName?.toLowerCase().includes(term) ||
      c.doc?.includes(term)
    );
  });


  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link href="/operacional/dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        </Link>
      </div>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Cadastro de Clientes</h1>
        <p className="text-sm text-muted-foreground">
          Gerencie clientes, suas carteiras e redes de criptomoedas.
        </p>
      </div>

      <div className="flex items-center space-x-2">
        <Input
          placeholder="Buscar por nome ou documento..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <Button onClick={() => setIsAddClientOpen(true)}>
          <UserPlus className="mr-2 h-4 w-4" />
          Adicionar Cliente
        </Button>
      </div>

      {/* Alerta de duplicatas */}
      {duplicates.length > 0 && (
        <Card className="border-amber-300 bg-amber-50">
          <CardHeader className="py-3">
            <CardTitle className="text-sm text-amber-800 flex items-center gap-2">
              <Merge className="h-4 w-4" />
              Clientes duplicados detectados
            </CardTitle>
            <CardDescription className="text-amber-700">
              Os seguintes clientes possuem mesmo nome e documento. Você pode unificá-los.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 pb-3">
            {duplicates.map(([a, b], idx) => (
              <div key={idx} className="flex items-center gap-4 text-sm py-1">
                <span className="font-medium">{a.name}</span>
                <span className="text-muted-foreground">({a.doc})</span>
                <span className="text-muted-foreground">—</span>
                <span className="font-mono text-xs">{String(a.userId)}</span>
                <span className="text-muted-foreground">↔</span>
                <span className="font-mono text-xs">{String(b.userId)}</span>
                <Button variant="outline" size="sm" onClick={() => openMergeDialog(a, b)}>
                  <Merge className="mr-1 h-3 w-3" />
                  Unificar
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Clientes</CardTitle>
          <CardDescription>
            Lista de clientes e suas carteiras cadastradas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Documento</TableHead>
                  <TableHead>Carteiras Cadastradas</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.map((client) => (
                  <TableRow key={String(client.userId)}>
                    <TableCell className="font-medium">
                      {client.name || client.tradingName || client.businessName || "—"}
                    </TableCell>
                    <TableCell>{client.doc || "—"}</TableCell>
                    <TableCell>
                      {client.wallets && client.wallets.length > 0 ? (
                        <div className="flex flex-col gap-1">
                          {client.wallets.map((w, idx) => (
                            <div key={idx} className="text-xs">
                              <span className="font-semibold">{w.network}:</span> {w.address}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-xs">Nenhuma carteira</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditClient(client)}
                        >
                          <Pencil className="mr-1 h-3 w-3" />
                          Editar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => startManualMerge(client)}
                        >
                          <Merge className="mr-1 h-3 w-3" />
                          Unificar
                        </Button>
                        {client.fromDb && !client.hasOperations && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            onClick={() => confirmDelete(client)}
                          >
                            <Trash2 className="mr-1 h-3 w-3" />
                            Excluir
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenModal(client)}
                        >
                          <Wallet className="mr-2 h-4 w-4" />
                          Gerenciar
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredClients.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center h-24">
                      Nenhum cliente encontrado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Modal: Gerenciar Carteiras */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Gerenciar Carteiras</DialogTitle>
            <DialogDescription>
              Adicione ou remova carteiras para {selectedClient?.name || selectedClient?.tradingName}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto px-1">
            {editingWallets.map((wallet, index) => (
              <div key={index} className="flex gap-4 items-start p-4 border rounded-lg bg-muted/20">
                <div className="flex-1 space-y-2">
                  <div className="flex gap-4">
                    <div className="w-1/3">
                      <label className="text-xs font-medium">Rede</label>
                      <Select
                        value={wallet.network}
                        onValueChange={(val) => handleWalletChange(index, "network", val)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {NETWORKS.map((net) => (
                            <SelectItem key={net} value={net}>
                              {net}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex-1">
                      <label className="text-xs font-medium">Endereço</label>
                      <Input
                        value={wallet.address}
                        onChange={(e) => handleWalletChange(index, "address", e.target.value)}
                        placeholder="Endereço da carteira"
                      />
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="mt-6 text-destructive hover:text-destructive/90"
                  onClick={() => handleRemoveWallet(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            {editingWallets.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                Nenhuma carteira adicionada.
              </div>
            )}

            <Button variant="outline" onClick={handleAddWallet} className="w-full border-dashed">
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Nova Carteira
            </Button>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button onClick={handleSave}>Salvar Alterações</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Adicionar Cliente */}
      <Dialog open={isAddClientOpen} onOpenChange={setIsAddClientOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Adicionar Cliente</DialogTitle>
            <DialogDescription>
              Cadastre um novo cliente informando nome e documento.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Nome</label>
              <Input
                value={newClientName}
                onChange={(e) => setNewClientName(e.target.value)}
                placeholder="Nome do cliente"
              />
            </div>
            <div>
              <label className="text-sm font-medium">CNPJ / CPF</label>
              <Input
                value={newClientDoc}
                onChange={(e) => setNewClientDoc(formatDocument(e.target.value))}
                placeholder="000.000.000-00 ou 00.000.000/0000-00"
                maxLength={18}
                inputMode="numeric"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddClientOpen(false)}>Cancelar</Button>
            <Button onClick={handleAddClient} disabled={isAddingSaving}>
              {isAddingSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Editar Cliente */}
      <Dialog open={isEditClientOpen} onOpenChange={setIsEditClientOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Cliente</DialogTitle>
            <DialogDescription>
              Altere o nome ou documento. Todas as operações vinculadas serão atualizadas.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Nome</label>
              <Input
                value={editClientName}
                onChange={(e) => setEditClientName(e.target.value)}
                placeholder="Nome do cliente"
              />
            </div>
            <div>
              <label className="text-sm font-medium">CNPJ / CPF</label>
              <Input
                value={editClientDoc}
                onChange={(e) => setEditClientDoc(formatDocument(e.target.value))}
                placeholder="000.000.000-00 ou 00.000.000/0000-00"
                maxLength={18}
                inputMode="numeric"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditClientOpen(false)}>Cancelar</Button>
            <Button onClick={handleEditClient} disabled={isEditSaving}>
              {isEditSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Unificar Clientes */}
      <Dialog open={isMergeOpen} onOpenChange={setIsMergeOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Unificar Clientes</DialogTitle>
            <DialogDescription>
              Todas as operações e carteiras de <strong>{mergeSource?.name}</strong> ({String(mergeSource?.userId)}) serão movidas para <strong>{mergeTarget?.name}</strong> ({String(mergeTarget?.userId)}).
              Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-900">
              <p className="font-semibold mb-1">⚠️ Atenção</p>
              <p>O cliente <strong>{mergeSource?.name}</strong> será removido e todas as suas operações e carteiras serão transferidas para <strong>{mergeTarget?.name}</strong>.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMergeOpen(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleMerge} disabled={isMerging}>
              {isMerging && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirmar Unificação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Selecionar cliente destino para unificação manual */}
      <Dialog open={isManualMergeOpen} onOpenChange={setIsManualMergeOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Unificar com qual cliente?</DialogTitle>
            <DialogDescription>
              Selecione o cliente que receberá todas as operações e carteiras de <strong>{manualMergeSource?.name}</strong> ({manualMergeSource?.doc || "sem doc"}).
              O cliente <strong>{manualMergeSource?.name}</strong> será removido após a unificação.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 max-h-[40vh] overflow-y-auto space-y-2">
            {clients
              .filter((c) => String(c.userId) !== String(manualMergeSource?.userId))
              .map((c) => (
                <button
                  key={String(c.userId)}
                  className="w-full flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors text-left"
                  onClick={() => confirmManualMerge(c)}
                >
                  <div>
                    <span className="font-medium text-sm">{c.name || c.tradingName || "—"}</span>
                    {c.doc && <span className="ml-2 text-xs text-muted-foreground">{c.doc}</span>}
                  </div>
                  <Merge className="h-4 w-4 text-muted-foreground" />
                </button>
              ))}
            {clients.filter((c) => String(c.userId) !== String(manualMergeSource?.userId)).length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-4">Nenhum outro cliente disponível.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal: Excluir Cliente */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir Cliente</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir <strong>{clientToDelete?.name}</strong>?
              Isso removerá o cadastro e as carteiras associadas. As operações históricas serão mantidas.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
