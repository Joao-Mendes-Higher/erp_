"use client";

import { useState, useEffect } from 'react';
import { Loader2, CheckCircle2, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

interface TwoFactorAuthFormProps {
  sessionId: string;
  email1?: string;
  email2?: string;
  walletAddress?: string;
  walletNetwork?: string;
  currency?: string;
  currencyValue?: number;
  brlValue?: number;
  onVerified: () => void;
  onCancel: () => void;
}

export function TwoFactorAuthForm({
  sessionId,
  walletAddress,
  walletNetwork,
  currency,
  currencyValue,
  brlValue,
  onVerified,
  onCancel,
}: TwoFactorAuthFormProps) {
  const [code, setCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const { toast } = useToast();

  // Verifica status da sessão periodicamente
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch(`/api/two-factor/check-session?sessionId=${sessionId}`);
        if (response.ok) {
          const data = await response.json();
          
          if (data.status === 'verified' || data.allVerified) {
            setIsVerified(true);
            onVerified();
          }
        }
      } catch (error) {
        console.error('Erro ao verificar sessão:', error);
      }
    };

    const interval = setInterval(checkSession, 2000); // Verifica a cada 2 segundos
    return () => clearInterval(interval);
  }, [sessionId, onVerified]);

  const verifyCode = async () => {
    if (!code || code.length !== 6) {
      toast({
        variant: 'destructive',
        title: 'Código inválido',
        description: 'O código deve ter 6 dígitos',
      });
      return;
    }

    setIsVerifying(true);
    try {
      const response = await fetch('/api/two-factor/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          code,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Código inválido');
      }

      const data = await response.json();
      
      setIsVerified(true);
      toast({
        title: 'Código verificado',
        description: '2FA confirmado com sucesso!',
      });

      if (data.allVerified) {
        // Aguarda um pouco e chama onVerified
        setTimeout(() => {
          onVerified();
        }, 500);
      }
    } catch (error) {
      console.error('Erro ao verificar código:', error);
      toast({
        variant: 'destructive',
        title: 'Código inválido',
        description: error instanceof Error ? error.message : 'O código informado está incorreto',
      });
      setCode('');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          <CardTitle>Confirmação 2FA - Operação Cripto</CardTitle>
        </div>
        <CardDescription>
          Códigos foram enviados por email para os endereços cadastrados. 
          Insira o código recebido para confirmar a operação.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">

        <div className="p-4 border-2 border-primary/30 rounded-lg bg-muted/30">
          <div className="text-sm font-semibold mb-3">Confirme destino e valor</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">Carteira</div>
              <div className="font-mono break-all">{walletAddress || '-'}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Rede</div>
              <div className="inline-flex items-center gap-2">
                <span className="px-2 py-1 rounded bg-accent text-accent-foreground text-xs">{walletNetwork || '-'}</span>
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Valor</div>
              <div className="font-semibold">
                {currency && typeof currencyValue === 'number' && currencyValue > 0
                  ? `${currencyValue.toLocaleString('pt-BR')} ${currency}`
                  : '-'}
                {typeof brlValue === 'number' && brlValue > 0 && (
                  <span className="text-muted-foreground ml-2">(R$ {brlValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Campo de código */}
        {!isVerified ? (
          <div className="space-y-4">
            <div>
              <Label className="text-base font-semibold mb-2 block">
                Código de Verificação
              </Label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder="000000"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && code.length === 6) {
                      verifyCode();
                    }
                  }}
                  className="text-center text-3xl font-mono tracking-widest h-16"
                  disabled={isVerifying}
                  autoFocus
                />
                <Button
                  onClick={verifyCode}
                  disabled={isVerifying || code.length !== 6}
                  size="lg"
                  className="h-16 px-8"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    'Verificar'
                  )}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-2 text-center">
                Insira o código recebido por email
              </p>
            </div>
          </div>
        ) : (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <AlertDescription className="text-green-800 text-lg font-semibold">
              ✅ 2FA Verificado com Sucesso!
            </AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2 pt-4">
          <Button variant="outline" onClick={onCancel} className="flex-1" disabled={isVerified}>
            Cancelar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
