"use client";

import React, { useState } from "react";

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
    <section className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-2 text-center">
        Reenvio de documentos recusados
      </h1>

      <p className="text-center text-sm mb-6">
        Envie os arquivos (JPG, PNG ou PDF). Eles serão enviados em <b>base64</b>{" "}
        dentro do campo <code>files</code>.
      </p>

      <form onSubmit={onSubmit} className="grid gap-4 max-w-xl mx-auto">
        
        <div>
          <label className="font-semibold">E-mail do usuário</label>
          <input
            type="email"
            required
            placeholder="usuario@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mt-1 p-2 border rounded"
          />
        </div>

        {DOCS.map(({ key, label }) => (
          <div key={key} className="grid gap-1">
            <label className="font-semibold">{label}</label>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={(e) => onPick(key, e.target.files?.[0])}
            />

            {files[key] && (
              <div className="text-xs text-gray-600">
                Selecionado: <b>{files[key]!.name}</b> (
                {Math.round(files[key]!.size / 1024)} KB)
              </div>
            )}

            {errors[key] && (
              <div className="text-xs text-red-600">{errors[key]}</div>
            )}
          </div>
        ))}

       {errorMsg && <div className="text-red-600">{errorMsg}</div>}

        <div className="flex gap-4 justify-center mt-2">
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 rounded bg-green-400 text-black font-bold disabled:opacity-60"
          >
            {busy ? "Reenviando..." : "Reenviar documentos"}
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2 rounded bg-gray-200 font-semibold"
          >
            Limpar
          </button>
        </div>
      </form>

      {result && (
        <div className="mt-6">
          <h2 className="text-xl font-bold mb-2 text-center">Resultado</h2>
          <pre className="bg-gray-100 p-4 rounded overflow-x-auto text-sm">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </section>
  );
}

