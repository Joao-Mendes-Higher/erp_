"use client";

import React, { memo, useState } from "react";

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

const Input = memo(function Input(props: {
  label: string;
  name: keyof FormState;
  type?: string;
  value: string;
  onChange: (name: keyof FormState, value: string) => void;
  required?: boolean;
}) {
  const { label, name, type = "text", value, onChange, required } = props;
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-xs font-medium text-slate-600">{label}</span>
      <input
        name={name}
        type={type}
        value={value ?? ""}
        required={required}
        onChange={(ev) => onChange(name, ev.target.value)}
        className="h-9 rounded-md border border-slate-300 px-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
      />
    </label>
  );
});

const FileInput = memo(function FileInput(props: {
  label: string;
  name: keyof FileState;
  accept: string;
  onFile: (name: keyof FileState, file: File | null) => void;
}) {
  const { label, name, accept, onFile } = props;
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-xs font-medium text-slate-600">{label}</span>
      <input
        name={name}
        type="file"
        accept={accept}
        onChange={(ev) => onFile(name, ev.target.files?.[0] || null)}
        className="text-sm"
      />
    </label>
  );
});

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
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Enviar cadastro para Iugu
        </h2>
        <p className="text-sm text-muted-foreground">
          Preencha os dados da empresa e anexe os documentos necessários para o
          onboarding na Iugu.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <form
          onSubmit={onSubmit}
          className="grid gap-6"
          encType="multipart/form-data"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              label="Email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={onChange}
            />
            <Input
              label="Nome"
              name="name"
              required
              value={form.name}
              onChange={onChange}
            />
            <Input
              label="Documento (CPF/CNPJ)"
              name="doc"
              required
              value={form.doc}
              onChange={onChange}
            />
            <Input
              label="Tipo de empresa"
              name="companyType"
              required
              value={form.companyType}
              onChange={onChange}
            />
            <Input
              label="Telefone de contato"
              name="contactNumber"
              value={form.contactNumber}
              onChange={onChange}
            />
            <Input
              label="Nome fantasia"
              name="tradingName"
              value={form.tradingName}
              onChange={onChange}
            />
            <Input
              label="Razão social"
              name="businessName"
              value={form.businessName}
              onChange={onChange}
            />
          </div>

          <hr className="border-slate-200" />

          <div className="grid gap-4 md:grid-cols-2">
            <Input
              label="Estado"
              name="state"
              value={form.state}
              onChange={onChange}
            />
            <Input
              label="Cidade"
              name="city"
              value={form.city}
              onChange={onChange}
            />
            <Input
              label="Bairro"
              name="neighborhood"
              value={form.neighborhood}
              onChange={onChange}
            />
            <Input
              label="Rua"
              name="street"
              value={form.street}
              onChange={onChange}
            />
            <Input
              label="Número"
              name="number"
              value={form.number}
              onChange={onChange}
            />
            <Input
              label="CEP"
              name="postalCode"
              value={form.postalCode}
              onChange={onChange}
            />
          </div>

          <hr className="border-slate-200" />

          <div className="grid gap-4 md:grid-cols-2">
            <FileInput
              label="Contrato social (PDF/IMG)"
              name="socialContract"
              accept=".pdf,image/*"
              onFile={onFile}
            />
            <FileInput
              label="Comprovante de endereço (PDF/IMG)"
              name="proofAddress"
              accept=".pdf,image/*"
              onFile={onFile}
            />
            <FileInput
              label="Documento representante (PDF/IMG)"
              name="documentRepresentative"
              accept=".pdf,image/*"
              onFile={onFile}
            />
            <FileInput
              label="Selfie representante (IMG)"
              name="selfieRepresentative"
              accept="image/*"
              onFile={onFile}
            />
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
            <button
              type="button"
              onClick={resetAll}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              disabled={loading}
            >
              Limpar
            </button>
            <button
              type="submit"
              className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-950 hover:bg-emerald-400 disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "Enviando…" : "Enviar cadastro para Iugu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
