export const MAX_MB = 6;
export const ACCEPTED = ["image/jpeg", "image/png", "application/pdf"] as const;

export type AcceptedMimeType = (typeof ACCEPTED)[number];

export type ResubmissionKey =
  | "identification"
  | "selfie"
  | "address_proof"
  | "balance_sheet"
  | "social_contract"
  | "additional_document_one"
  | "additional_document_two";

export type ResubmissionFilesMap = Partial<Record<ResubmissionKey, string>>;

function stripBase64Prefix(str: string = ""): string {
  if (!str) return "";
  const i = str.indexOf("base64,");
  return i !== -1 ? str.slice(i + 7) : str;
}

function prepareFiles(
  filesMap: ResubmissionFilesMap = {},
  sendEmptyKeys = false
): Record<ResubmissionKey, string> {
  const possibleKeys: ResubmissionKey[] = [
    "identification",
    "selfie",
    "address_proof",
    "balance_sheet",
    "social_contract",
    "additional_document_one",
    "additional_document_two",
  ];

  const out = {} as Record<ResubmissionKey, string>;

  for (const k of possibleKeys) {
    const v = filesMap[k];
    if (!v) continue;

    const pure = stripBase64Prefix(v);
    if (pure) {
      out[k] = pure;
    }
  }

  if (sendEmptyKeys) {
    for (const k of possibleKeys) {
      if (!(k in out)) {
        out[k] = "";
      }
    }
  }

  return out;
}

interface ResendOptions {
  sendEmptyKeys?: boolean;
}

export async function resendDocuments(
  email: string,
  filesMap: ResubmissionFilesMap = {},
  options: ResendOptions = {}
): Promise<any> {
  if (!email) {
    throw new Error("Falta o e-mail.");
  }

  const files = prepareFiles(filesMap, options.sendEmptyKeys ?? false);

  const res = await fetch("/api/commercial/resubmissions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, files }),
  });

  const text = await res.text();

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${text || "Server Error"}`);
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
