import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';

const snsClient = new SNSClient({
  region: process.env.AWS_REGION || 'sa-east-1',
});

/**
 * Envia SMS usando AWS SNS
 * @param phoneNumber Número de telefone no formato E.164 (ex: +5511999999999)
 * @param message Mensagem a ser enviada
 */
export async function sendSMS(phoneNumber: string, message: string): Promise<void> {
  try {
    // Formata telefone para E.164 (adiciona +55 se for número brasileiro)
    const formattedPhone = formatPhoneToE164(phoneNumber);

    const command = new PublishCommand({
      PhoneNumber: formattedPhone,
      Message: message,
      MessageAttributes: {
        'AWS.SNS.SMS.SMSType': {
          DataType: 'String',
          StringValue: 'Transactional', // Para mensagens transacionais (2FA)
        },
      },
    });

    const response = await snsClient.send(command);
    
    // Log apenas do sucesso (sem código ou telefone completo)
    console.log(`✅ SMS enviado com sucesso. MessageId: ${response.MessageId}`);
  } catch (error) {
    console.error('❌ Erro ao enviar SMS via AWS SNS:', error);
    throw new Error('Falha ao enviar SMS');
  }
}

/**
 * Formata número brasileiro para formato E.164
 * Ex: 11999999999 -> +5511999999999
 */
function formatPhoneToE164(phone: string): string {
  // Remove caracteres não numéricos
  const cleaned = phone.replace(/\D/g, '');
  
  // Se já começa com +, retorna como está
  if (phone.startsWith('+')) {
    return phone;
  }
  
  // Se começa com 55 (código do Brasil), adiciona +
  if (cleaned.startsWith('55')) {
    return `+${cleaned}`;
  }
  
  // Se tem 10 ou 11 dígitos (DDD + número), adiciona +55
  if (cleaned.length === 10 || cleaned.length === 11) {
    return `+55${cleaned}`;
  }
  
  // Retorna como está se não conseguir formatar
  return phone;
}

