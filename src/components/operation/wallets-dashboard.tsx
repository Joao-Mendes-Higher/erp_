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
import { Loader2, Plus, Trash2, Wallet } from "lucide-react";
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
};

const NETWORKS = ["TRX", "BSC", "ETH", "BTC", "MATIC", "SOL"];
 

import { getOperations } from "@/services/operationService";

export default function WalletsDashboard() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWallets, setEditingWallets] = useState<WalletType[]>([]);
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
            wallets: []
          });
        }
      });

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
        <h1 className="text-2xl font-semibold tracking-tight">Carteiras e Redes</h1>
        <p className="text-sm text-muted-foreground">
          Gerencie as carteiras de criptomoedas dos clientes.
        </p>
      </div>

      <div className="flex items-center space-x-2">
        <Input
          placeholder="Buscar por nome ou documento..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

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
                  <TableRow key={client.userId}>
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
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenModal(client)}
                      >
                        <Wallet className="mr-2 h-4 w-4" />
                        Gerenciar
                      </Button>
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
    </div>
  );
}
