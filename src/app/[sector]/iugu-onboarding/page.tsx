"use client";

import React, { memo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

type FormState = {
  email: string;
  name: string;
  doc: string;
  companyType: string;
  city: string;
  neighborhood: string;
  number: string;
  postalCode: string;
  state: string;
  street: string;
  tradingName: string;
  businessName: string;
  contactNumber: string;
};

type FileState = {
  socialContract: File | null;
  proofAddress: File | null;
  documentRepresentative: File | null;
  selfieRepresentative: File | null;
};



export default function IuguOnboardingPage() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormState>({
    email: "",
    name: "",
    doc: "",
    companyType: "",
    city: "",
    neighborhood: "",
    number: "",
    postalCode: "",
    state: "",
    street: "",
    tradingName: "",
    businessName: "",
    contactNumber: "",
  });

  const [files, setFiles] = useState<FileState>({
    socialContract: null,
    proofAddress: null,
    documentRepresentative: null,
    selfieRepresentative: null,
  });

  const [errorMsg, setErrorMsg] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");

  const onChange = (k: keyof FormState, v: string) =>
    setForm((s) => ({ ...s, [k]: v }));

  const onFile = (k: keyof FileState, file: File | null) =>
    setFiles((s) => ({ ...s, [k]: file }));

  function resetAll() {
    setForm({
      email: "",
      name: "",
      doc: "",
      companyType: "",
      city: "",
      neighborhood: "",
      number: "",
      postalCode: "",
      state: "",
      street: "",
      tradingName: "",
      businessName: "",
      contactNumber: "",
    });
    setFiles({
      socialContract: null,
      proofAddress: null,
      documentRepresentative: null,
      selfieRepresentative: null,
    });
    setErrorMsg("");
    setSuccessMsg("");
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!form.email.trim() || !form.name.trim() || !form.doc.trim()) {
      setErrorMsg("Preencha pelo menos e-mail, nome e documento.");
      return;
    }

    try {
      setLoading(true);

      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v != null) fd.append(k, v);
      });

      if (files.socialContract) fd.append("socialContract", files.socialContract);
      if (files.proofAddress) fd.append("proofAddress", files.proofAddress);
      if (files.documentRepresentative)
        fd.append("documentRepresentative", files.documentRepresentative);
      if (files.selfieRepresentative)
        fd.append("selfieRepresentative", files.selfieRepresentative);

      const res = await fetch("/api/commercial/iugu-onboarding", {
        method: "POST",
        body: fd,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data?.ok === false) {
        console.error("Falha Iugu onboarding:", data);
        setErrorMsg(
          data?.message ||
          "Falha ao enviar cadastro para Iugu. Tente novamente."
        );
        return;
      }

      setSuccessMsg("Cadastro enviado com sucesso para Iugu!");
      resetAll();
    } catch (err) {
      console.error(err);
      setErrorMsg("Falha ao enviar cadastro. Tente novamente.");
    } finally {
      setLoading(false);
    }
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
            Enviar cadastro para Iugu
          </h2>
          <p className="text-sm text-muted-foreground">
            Preencha os dados da empresa e anexe os documentos necessários para o
            onboarding na Iugu.
          </p>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <form
          onSubmit={onSubmit}
          className="grid gap-6"
          encType="multipart/form-data"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Email</span>
              <Input
                type="email"
                required
                value={form.email}
                onChange={(ev) => onChange("email", ev.target.value)}
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Nome</span>
              <Input
                required
                value={form.name}
                onChange={(ev) => onChange("name", ev.target.value)}
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Documento (CPF/CNPJ)</span>
              <Input
                required
                value={form.doc}
                onChange={(ev) => onChange("doc", ev.target.value)}
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Tipo de empresa</span>
              <Input
                required
                value={form.companyType}
                onChange={(ev) => onChange("companyType", ev.target.value)}
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Telefone de contato</span>
              <Input
                value={form.contactNumber}
                onChange={(ev) => onChange("contactNumber", ev.target.value)}
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Nome fantasia</span>
              <Input
                value={form.tradingName}
                onChange={(ev) => onChange("tradingName", ev.target.value)}
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Razão social</span>
              <Input
                value={form.businessName}
                onChange={(ev) => onChange("businessName", ev.target.value)}
              />
            </div>
          </div>

          <hr className="border-slate-200" />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Estado</span>
              <Input
                value={form.state}
                onChange={(ev) => onChange("state", ev.target.value)}
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Cidade</span>
              <Input
                value={form.city}
                onChange={(ev) => onChange("city", ev.target.value)}
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Bairro</span>
              <Input
                value={form.neighborhood}
                onChange={(ev) => onChange("neighborhood", ev.target.value)}
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Rua</span>
              <Input
                value={form.street}
                onChange={(ev) => onChange("street", ev.target.value)}
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Número</span>
              <Input
                value={form.number}
                onChange={(ev) => onChange("number", ev.target.value)}
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">CEP</span>
              <Input
                value={form.postalCode}
                onChange={(ev) => onChange("postalCode", ev.target.value)}
              />
            </div>
          </div>

          <hr className="border-slate-200" />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Contrato social (PDF/IMG)</span>
              <Input
                type="file"
                accept=".pdf,image/*"
                onChange={(ev) => onFile("socialContract", ev.target.files?.[0] || null)}
                className="cursor-pointer"
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Comprovante de endereço (PDF/IMG)</span>
              <Input
                type="file"
                accept=".pdf,image/*"
                onChange={(ev) => onFile("proofAddress", ev.target.files?.[0] || null)}
                className="cursor-pointer"
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Documento representante (PDF/IMG)</span>
              <Input
                type="file"
                accept=".pdf,image/*"
                onChange={(ev) => onFile("documentRepresentative", ev.target.files?.[0] || null)}
                className="cursor-pointer"
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Selfie representante (IMG)</span>
              <Input
                type="file"
                accept="image/*"
                onChange={(ev) => onFile("selfieRepresentative", ev.target.files?.[0] || null)}
                className="cursor-pointer"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="text-sm font-medium text-red-600">{errorMsg}</p>
          )}
          {successMsg && (
            <p className="text-sm font-medium text-emerald-600">
              {successMsg}
            </p>
          )}

          <div className="mt-2 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={resetAll}
              disabled={loading}
            >
              Limpar
            </Button>
            <Button
              type="submit"
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold"
              disabled={loading}
            >
              {loading ? "Enviando…" : "Enviar cadastro para Iugu"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
