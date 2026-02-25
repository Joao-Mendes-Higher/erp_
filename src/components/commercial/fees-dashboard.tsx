"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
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
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Loader2, Pencil } from "lucide-react";
import { ArrowLeft } from "lucide-react";

type Empresa = {
  id?: number;
  userId?: number | string;
  email?: string;
  name?: string;
  amountQrCode?: number;
  taxCashIn?: number;
  taxCashInFix?: number;
  taxCashOut?: number;
  taxCashOutFix?: number;
  taxCashInTed?: number;
  taxCashOutTed?: number;
  taxCashInFixTed?: number;
  taxCashOutFixTed?: number;
  taxCashOutTicket?: number;
  taxCashOutFixTicket?: number;
  taxQrCodeQtt?: number;
  typeTax?: string;
  partner?: string;
  doc?: string;
  rejection?: string;
  companyType?: string;
  businessCity?: string;
  businessNeighborhood?: string;
  businessNumber?: string;
  businessPostalCode?: string;
  businessState?: string;
  businessStreet?: string;
  tradingName?: string;
  businessName?: string;
  businessEmail?: string;
  documentNumber?: string;
  contactNumber?: string;
};

const fetchTaxas = async (): Promise<Empresa[]> => {
  const res = await fetch("/api/commercial/fees", { cache: "no-store" });

  if (!res.ok) {
    throw new Error(`Erro ao buscar taxas: ${res.status}`);
  }

  return res.json();
};

const updateTaxas = async (taxData: any) => {
  const res = await fetch("/api/commercial/fees", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(taxData),
  });

  if (!res.ok) {
    throw new Error(`Erro ao atualizar taxas: ${res.status}`);
  }

  return res.json();
};

interface EditTaxModalProps {
  isOpen: boolean;
  onClose: () => void;
  empresa: Empresa | null;
  onSave: (
    empresa: Empresa,
    taxData: {
      amountQrCode: number;
      taxCashIn: number;
      taxCashInFix: number;
      taxCashOut: number;
      taxCashOutFix: number;
    }
  ) => Promise<void> | void;
  loading: boolean;
}

const EditTaxModal: React.FC<EditTaxModalProps> = ({
  isOpen,
  onClose,
  empresa,
  onSave,
  loading,
}) => {
  const [amountQrCode, setAmountQrCode] = useState("");
  const [taxCashIn, setTaxCashIn] = useState("");
  const [taxCashInFix, setTaxCashInFix] = useState("");
  const [taxCashOut, setTaxCashOut] = useState("");
  const [taxCashOutFix, setTaxCashOutFix] = useState("");

  useEffect(() => {
    if (isOpen && empresa) {
      setAmountQrCode(
        empresa.amountQrCode !== undefined && empresa.amountQrCode !== null
          ? String(empresa.amountQrCode)
          : ""
      );
      setTaxCashIn(
        empresa.taxCashIn !== undefined && empresa.taxCashIn !== null
          ? String(empresa.taxCashIn)
          : ""
      );
      setTaxCashInFix(
        empresa.taxCashInFix !== undefined && empresa.taxCashInFix !== null
          ? String(empresa.taxCashInFix)
          : ""
      );
      setTaxCashOut(
        empresa.taxCashOut !== undefined && empresa.taxCashOut !== null
          ? String(empresa.taxCashOut)
          : ""
      );
      setTaxCashOutFix(
        empresa.taxCashOutFix !== undefined && empresa.taxCashOutFix !== null
          ? String(empresa.taxCashOutFix)
          : ""
      );
    }
  }, [isOpen, empresa]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empresa) return;

    const taxData = {
      amountQrCode: parseFloat(amountQrCode),
      taxCashIn: parseFloat(taxCashIn),
      taxCashInFix: parseFloat(taxCashInFix),
      taxCashOut: parseFloat(taxCashOut),
      taxCashOutFix: parseFloat(taxCashOutFix),
    };

    await onSave(empresa, taxData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Editar taxas
            {empresa?.name ? ` - ${empresa.name}` : ""}
          </DialogTitle>
          <DialogDescription>
            Atualize as taxas de spread, cash-in e cash-out para a empresa
            selecionada.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="amountQrCode">
              Taxa Spread Cripto
            </label>
            <Input
              id="amountQrCode"
              type="number"
              step="0.01"
              value={amountQrCode}
              onChange={(e) => setAmountQrCode(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="taxCashIn">
              Taxa em Porcentagem CashIn
            </label>
            <Input
              id="taxCashIn"
              type="number"
              step="0.01"
              value={taxCashIn}
              onChange={(e) => setTaxCashIn(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="taxCashInFix">
              Taxa Fixa de CashIn
            </label>
            <Input
              id="taxCashInFix"
              type="number"
              step="0.01"
              value={taxCashInFix}
              onChange={(e) => setTaxCashInFix(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="taxCashOut">
              Taxa em Porcentagem CashOut
            </label>
            <Input
              id="taxCashOut"
              type="number"
              step="0.01"
              value={taxCashOut}
              onChange={(e) => setTaxCashOut(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="taxCashOutFix">
              Taxa Fixa de CashOut
            </label>
            <Input
              id="taxCashOutFix"
              type="number"
              step="0.01"
              value={taxCashOutFix}
              onChange={(e) => setTaxCashOutFix(e.target.value)}
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                "Salvar"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const normalizeUserId = (rawId: unknown) => {
  if (rawId === undefined || rawId === null) return rawId;
  const onlyFirstPart = String(rawId).split(":")[0];
  return onlyFirstPart.trim();
};

export default function FeesDashboard() {
  const { toast } = useToast();
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmpresa, setSelectedEmpresa] = useState<Empresa | null>(null);
  const [isViewer, setIsViewer] = useState(false);

  const loadTaxas = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTaxas();
      setEmpresas(data);
    } catch (err) {
      console.error("Erro ao carregar taxas:", err);
      setError("Erro ao carregar dados das taxas");
      toast({
        variant: "destructive",
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar as taxas no momento.",
      });

      setEmpresas([
        {
          id: 1,
          name: "Higher Global Payments",
          amountQrCode: 100,
          taxCashIn: 10,
          taxCashInFix: 10,
          taxCashOut: 10,
          taxCashOutFix: 10,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTaxas();
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await fetch('/api/auth', { cache: 'no-store' });
        const data = await res.json();
        const roles: string[] = data?.roles || [];
        setIsViewer(roles.includes('viewer'));
      } catch { }
    };
    loadUser();
  }, []);

  const handleOpenModal = (empresa: Empresa) => {
    setSelectedEmpresa(empresa);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEmpresa(null);
  };

  const handleUpdateTaxas = async (
    empresa: Empresa,
    taxData: {
      amountQrCode: number;
      taxCashIn: number;
      taxCashInFix: number;
      taxCashOut: number;
      taxCashOutFix: number;
    }
  ) => {
    try {
      setLoading(true);

      const payload = {
        userId: empresa?.userId ? Number(normalizeUserId(empresa.userId)) : 0,
        email: empresa?.email || "",
        taxCashIn: taxData.taxCashIn,
        taxCashOut: taxData.taxCashOut,
        taxCashInFix: taxData.taxCashInFix,
        taxCashOutFix: taxData.taxCashOutFix,
        taxCashInTed: empresa?.taxCashInTed ?? 0,
        taxCashOutTed: empresa?.taxCashOutTed ?? 0,
        taxCashInFixTed: empresa?.taxCashInFixTed ?? 0,
        taxCashOutFixTed: empresa?.taxCashOutFixTed ?? 0,
        taxCashOutTicket: empresa?.taxCashOutTicket ?? 0,
        taxCashOutFixTicket: empresa?.taxCashOutFixTicket ?? 0,
        taxQrCodeQtt: empresa?.taxQrCodeQtt ?? 0,
        amountQrCode: taxData.amountQrCode,
        typeTax: empresa?.typeTax || "",
        name: empresa?.name || "",
        partner: empresa?.partner || "",
        doc: empresa?.doc || "",
        rejection: empresa?.rejection || "",
        companyType: empresa?.companyType || "",
        businessCity: empresa?.businessCity || "",
        businessNeighborhood: empresa?.businessNeighborhood || "",
        businessNumber: empresa?.businessNumber || "",
        businessPostalCode: empresa?.businessPostalCode || "",
        businessState: empresa?.businessState || "",
        businessStreet: empresa?.businessStreet || "",
        tradingName: empresa?.tradingName || "",
        businessName: empresa?.businessName || "",
        businessEmail: empresa?.businessEmail || "",
        documentNumber: empresa?.documentNumber || "",
        contactNumber: empresa?.contactNumber || "",
      };

      await updateTaxas(payload);

      toast({
        title: "Taxas atualizadas com sucesso!",
        description: "As taxas da empresa foram salvas corretamente.",
      });

      await loadTaxas();
      handleCloseModal();
    } catch (err) {
      console.error("Erro ao atualizar taxas:", err);
      toast({
        variant: "destructive",
        title: "Erro ao atualizar taxas",
        description: "Tente novamente em alguns instantes.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <Link href="/comercial/dashboard">
            <Button variant="outline" size="icon" className="h-9 w-9">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Dashboard de Taxas
            </h1>
            <p className="text-sm text-muted-foreground">
              Gerencie as taxas e limites das empresas.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-2">
          <Link href="/comercial/whitelist">
            <Button className="bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold">
              Liberar cadastro
            </Button>
          </Link>

          <Link href="/comercial/resubmissions">
            <Button className="bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold">
              Reenvio de documentos
            </Button>
          </Link>

          <Link href="/comercial/iugu-onboarding">
            <Button className="bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold">
              Enviar cadastro para Iugu
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Taxas e limites</CardTitle>
          <CardDescription>
            Visualize e edite as taxas configuradas para cada empresa/usuário.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-10 text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Carregando dados das taxas...
            </div>
          ) : error ? (
            <div className="py-6 text-center text-sm font-medium text-red-500">
              {error}
            </div>
          ) : empresas.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              Nenhuma empresa encontrada.
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[220px]">
                      Empresas/Usuários
                    </TableHead>
                    <TableHead>Taxa Spread Cripto</TableHead>
                    <TableHead>Taxa % CashIn</TableHead>
                    <TableHead>Taxa fixa CashIn</TableHead>
                    <TableHead>Taxa % CashOut</TableHead>
                    <TableHead>Taxa fixa CashOut</TableHead>
                    <TableHead className="w-20 text-right">Ação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {empresas.map((item, index) => (
                    <TableRow key={item.id ?? index}>
                      <TableCell className="font-medium">
                        {item.name ||
                          item.tradingName ||
                          item.businessName ||
                          "—"}
                      </TableCell>
                      <TableCell>{item.amountQrCode ?? 0}</TableCell>
                      <TableCell>{item.taxCashIn ?? 0}</TableCell>
                      <TableCell>{item.taxCashInFix ?? 0}</TableCell>
                      <TableCell>{item.taxCashOut ?? 0}</TableCell>
                      <TableCell>{item.taxCashOutFix ?? 0}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleOpenModal(item)}
                          disabled={isViewer}
                        >
                          <Pencil className="h-4 w-4" />
                          <span className="sr-only">Editar taxas</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <EditTaxModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        empresa={selectedEmpresa}
        onSave={handleUpdateTaxas}
        loading={loading}
      />
    </div>
  );
}
