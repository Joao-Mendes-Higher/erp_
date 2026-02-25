"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import {
  addWhitelistEmail,
  fetchWhitelist,
  WhitelistItem,
} from "@/services/whitelistService";

const PAGE_SIZE = 10;

export default function WhitelistPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [list, setList] = useState<WhitelistItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load(p = page) {
    setLoading(true);
    setError("");
    try {
      const result = await fetchWhitelist(p, PAGE_SIZE);
      setList(result.items);
      setTotalPages(result.totalPages);
    } catch (e) {
      console.error(e);
      setError("Não foi possível obter a lista.");
      toast({
        variant: "destructive",
        title: "Falha ao carregar lista",
        description: "Não foi possível obter a whitelist.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!value) return;

    if (list.some((x) => (x.email || "").toLowerCase() === value.toLowerCase())) {
      setError("E-mail já está cadastrado.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const created = await addWhitelistEmail(value);
      setList((prev) => [
        { email: created.email, code: created.code || "-" },
        ...prev,
      ]);
      setEmail("");
      await load(1);
      toast({
        title: "E-mail liberado",
        description: "O e-mail foi liberado para cadastro.",
      });
    } catch (err: any) {
      console.error("Erro ao adicionar e-mail:", err);
      setError(err?.userMessage || "Não foi possível adicionar o e-mail.");
      toast({
        variant: "destructive",
        title: "Erro ao adicionar e-mail",
        description: err?.userMessage || "Tente novamente mais tarde.",
      });
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    load(page);

  }, [page]);

  function renderCodeCell(code?: string) {
    if (!code || code === "-") return <i>-</i>;
    const text = String(code);
    const short = text.length > 30 ? text.slice(0, 30) + "…" : text;
    return <span title={text}>{short}</span>;
  }

  const nextPage = () => {
    if (page < totalPages) setPage((prev) => prev + 1);
  };

  const prevPage = () => {
    if (page > 1) setPage((prev) => prev - 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/comercial/dashboard">
          <Button variant="outline" size="icon" className="h-9 w-9">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Liberar e-mails para cadastro
          </h2>
          <p className="text-sm text-muted-foreground">
            Gerencie a whitelist de e-mails autorizados a criar cadastro.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Adicionar e-mail</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={onAdd}
            className="flex flex-col gap-3 md:flex-row md:items-center"
          >
            <Input
              type="email"
              required
              placeholder="email@dominio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="md:flex-1"
            />
            <Button type="submit" disabled={saving}>
              {saving ? "Enviando..." : "Liberar"}
            </Button>
          </form>
          {error && (
            <p className="mt-3 text-sm font-medium text-red-600">{error}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lista de e-mails liberados</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Carregando...
            </div>
          ) : (
            <>
              <div className="w-full overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>E-mail</TableHead>
                      <TableHead>Código</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {list.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={2}>
                          Nenhum e-mail liberado.
                        </TableCell>
                      </TableRow>
                    ) : (
                      list.map((row, i) => (
                        <TableRow key={row.email || i}>
                          <TableCell className="font-medium">
                            {row.email}
                          </TableCell>
                          <TableCell>{renderCodeCell(row.code)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="mt-4 flex items-center justify-center gap-3 text-sm">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={prevPage}
                  disabled={page === 1}
                >
                  Anterior
                </Button>
                <span>
                  Página {page} de {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={nextPage}
                  disabled={page === totalPages}
                >
                  Próxima
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
