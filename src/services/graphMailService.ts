import assert from 'node:assert';

type SendMailParams = {
  fromEmail: string;
  toEmail: string;
  subject: string;
  bodyText: string;
  attachmentBase64?: string;
  attachmentFilename?: string;
};

async function getGraphAccessToken(): Promise<string> {
  const tenantId = process.env.GRAPH_TENANT_ID;
  const clientId = process.env.GRAPH_CLIENT_ID;
  const clientSecret = process.env.GRAPH_CLIENT_SECRET;

  assert(tenantId, 'GRAPH_TENANT_ID ausente');
  assert(clientId, 'GRAPH_CLIENT_ID ausente');
  assert(clientSecret, 'GRAPH_CLIENT_SECRET ausente');

  const form = new URLSearchParams();
  form.set('client_id', clientId);
  form.set('client_secret', clientSecret);
  form.set('grant_type', 'client_credentials');
  form.set('scope', 'https://graph.microsoft.com/.default');

  const tokenRes = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`, {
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


