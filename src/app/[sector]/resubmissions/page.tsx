"use client";

import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const DOCS = [
  { key: "identification", label: "Documento de identificação" },
  { key: "selfie", label: "Selfie" },
  { key: "address_proof", label: "Comprovante de endereço" },
  { key: "balance_sheet", label: "Balanço" },
  { key: "social_contract", label: "Contrato social" },
  { key: "additional_document_one", label: "Documento adicional 1" },
  { key: "additional_document_two", label: "Documento adicional 2" },
];

const MAX_MB = 10;
const ACCEPTED = ["image/jpeg", "image/png", "application/pdf"];

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = (e: ProgressEvent<FileReader>) => {
      const result = e.target?.result ?? "";
      const str = String(result);
      const parts = str.split("base64,");
      resolve(parts.length > 1 ? parts[1] : str);
    };
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export default function ResubmissionsPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [files, setFiles] = useState<Record<string, File | undefined>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState("");

  function onPick(key: string, file?: File) {
    const nextErr: Record<string, string> = { ...errors };

    if (file) {
      if (!ACCEPTED.includes(file.type)) {
        nextErr[key] = "Formato não permitido (JPG/PNG/PDF).";
      } else if (file.size > MAX_MB * 1024 * 1024) {
        nextErr[key] = `Arquivo muito grande (máx. ${MAX_MB}MB).`;
      } else {
        delete nextErr[key];
      }

      setFiles((prev) => ({ ...prev, [key]: file }));
    } else {
      delete nextErr[key];
      const { [key]: _, ...rest } = files;
      setFiles(rest);
    }

    setErrors(nextErr);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setResult(null);

    if (!email.trim()) {
      setErrorMsg("Informe o e-mail.");
      return;
    }

    if (Object.values(errors).length) {
      setErrorMsg("Há erros nos arquivos selecionados.");
      return;
    }

    const selected = Object.entries(files).filter(([, f]) => !!f);
    if (selected.length === 0) {
      setErrorMsg("Envie pelo menos um documento.");
      return;
    }

    try {
      setBusy(true);

      const base64Files: Record<string, string> = {};
      for (const [k, file] of selected) {
        base64Files[k] = await toBase64(file as File);
      }

      const res = await fetch("/api/commercial/resubmissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          files: base64Files,
        }),
      });

      if (!res.ok) {
        throw new Error("Erro no servidor.");
      }

      const json = await res.json();
      setResult(json);
      toast({
        title: "Sucesso!",
        description: "Documentos reenviados com sucesso.",
      });
    } catch (err) {
      console.error(err);
      setErrorMsg(
        "Não foi possível reenviar. Verifique os arquivos e tente novamente."
      );
    } finally {
      setBusy(false);
    }
  }

  function handleClear() {
    setFiles({});
    setErrors({});
    setEmail("");
    setErrorMsg("");
    setResult(null);
  }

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
            Reenvio de documentos recusados
          </h2>
          <p className="text-sm text-muted-foreground">
            Envie os arquivos (JPG, PNG ou PDF) solicitados.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Identificação e Arquivos</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid gap-2">
              <label className="text-sm font-medium">E-mail do usuário</label>
              <Input
                type="email"
                required
                placeholder="usuario@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {DOCS.map(({ key, label }) => (
                <div key={key} className="space-y-2">
                  <label className="text-sm font-medium">{label}</label>
                  <Input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={(e) => onPick(key, e.target.files?.[0])}
                    className="cursor-pointer"
                  />

                  {files[key] && (
                    <div className="text-[10px] text-muted-foreground">
                      Selecionado: <b>{files[key]!.name}</b> (
                      {Math.round(files[key]!.size / 1024)} KB)
                    </div>
                  )}

                  {errors[key] && (
                    <div className="text-xs text-destructive">{errors[key]}</div>
                  )}
                </div>
              ))}
            </div>

            {errorMsg && <div className="text-sm font-medium text-destructive">{errorMsg}</div>}

            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleClear}
                disabled={busy}
              >
                Limpar
              </Button>
              <Button type="submit" disabled={busy} className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold">
                {busy ? "Reenviando..." : "Reenviar documentos"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Resultado</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs">
              {JSON.stringify(result, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

