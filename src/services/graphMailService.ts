import assert from 'node:assert';
import { getEnv } from '@/lib/envHelper';

type SendMailParams = {
  fromEmail: string;
  toEmail: string;
  subject: string;
  bodyText: string;
  attachmentBase64?: string;
  attachmentFilename?: string;
};

async function getGraphAccessToken(): Promise<string> {
  // Saneamento básico: remover espaços e aspas acidentais
  // Usa getEnv para ler de process.env ou appsettings.json
  const tenantIdRaw = getEnv('GRAPH_TENANT_ID');
  const clientIdRaw = getEnv('GRAPH_CLIENT_ID');
  const clientSecretRaw = getEnv('GRAPH_CLIENT_SECRET');

  // Debug: verificar se as variáveis estão sendo lidas corretamente
  if (!tenantIdRaw || tenantIdRaw.includes('~') || tenantIdRaw.length > 50) {
    console.error('[GraphMail] GRAPH_TENANT_ID inválido ou ausente:', {
      hasValue: !!tenantIdRaw,
      length: tenantIdRaw?.length,
      firstChars: tenantIdRaw?.substring(0, 20),
    });
  }

  assert(tenantIdRaw, 'GRAPH_TENANT_ID ausente');
  assert(clientIdRaw, 'GRAPH_CLIENT_ID ausente');
  assert(clientSecretRaw, 'GRAPH_CLIENT_SECRET ausente');

  const sanitize = (v: string) => v.trim().replace(/^['"]|['"]$/g, '');
  const tenantId = sanitize(tenantIdRaw);
  const clientId = sanitize(clientIdRaw);
  const clientSecret = sanitize(clientSecretRaw);

  // Validar formato do tenant: GUID (Directory ID) ou domínio verificado
  const tenantLooksGuid = /^[0-9a-fA-F-]{36}$/.test(tenantId);
  const tenantLooksDomain = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(tenantId);
  if (!tenantLooksGuid && !tenantLooksDomain) {
    throw new Error(
      `GRAPH_TENANT_ID inválido: "${tenantId}". Informe o Directory (GUID) ou domínio (ex.: contoso.onmicrosoft.com).`
    );
  }

  const form = new URLSearchParams();
  form.set('client_id', clientId);
  form.set('client_secret', clientSecret);
  form.set('grant_type', 'client_credentials');
  form.set('scope', 'https://graph.microsoft.com/.default');

  const tokenRes = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });

  if (!tokenRes.ok) {
    const err = await tokenRes.text();
    throw new Error(`Falha ao obter token Graph: ${tokenRes.status} ${err}`);
  }

  const data = (await tokenRes.json()) as { access_token: string };
  return data.access_token;
}

export async function sendMailViaGraph(params: SendMailParams): Promise<void> {
  const { fromEmail, toEmail, subject, bodyText, attachmentBase64, attachmentFilename } = params;

  const accessToken = await getGraphAccessToken();

  // Log não sensível para rastreamento
  console.log('[GraphMail] Preparando envio', {
    fromEmail,
    toEmail,
    subject,
    hasAttachment: Boolean(attachmentBase64 && attachmentFilename),
  });

  const message: any = {
    subject,
    body: {
      contentType: 'Text',
      content: bodyText,
    },
    toRecipients: [
      {
        emailAddress: { address: toEmail },
      },
    ],
  };

  if (attachmentBase64 && attachmentFilename) {
    message.attachments = [
      {
        '@odata.type': '#microsoft.graph.fileAttachment',
        name: attachmentFilename,
        contentBytes: attachmentBase64,
      },
    ];
  }

  const payload = {
    message,
    saveToSentItems: true,
  };

  const sendRes = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(fromEmail)}/sendMail`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!sendRes.ok) {
    const err = await sendRes.text();
    throw new Error(`Falha ao enviar e-mail via Graph: ${sendRes.status} ${err}`);
  }

  console.log('[GraphMail] Envio concluído com sucesso');
}


