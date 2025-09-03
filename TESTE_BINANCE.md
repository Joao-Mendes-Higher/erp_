# Guia de Teste - Integração Binance

## 🔄 Processamento de Operações Pendentes

### Duas Formas de Processamento

#### **1. Processamento Automático (POST e PATCH)**
- ✅ **POST /api/operations**: Dispara saque para operações criadas com status "Concluída"
- ✅ **PATCH /api/operations/[id]**: Dispara saque para operações atualizadas para status "Concluída"
- ✅ **Processa em tempo real** durante criação e atualizações
- ✅ **Ideal para** operações novas ou alterações de status

#### **2. Processamento Manual (POST /api/operations/process-pending)**
- ✅ **Processa TODAS** as operações "Concluída" pendentes
- ✅ **Independente** de quando foram criadas
- ✅ **Ideal para** operações antigas ou reprocessamento

### Como Funciona o Processamento Automático

#### **Fluxo de Criação (POST):**
1. **Operação criada** com status "Concluída" via POST
2. **Sistema verifica** se é cripto (USDT, BTC, TRX) com endereço válido
3. **Saque Binance** é disparado automaticamente
4. **binanceWithdrawalId** é salvo na operação

#### **Fluxo de Atualização (PATCH):**
1. **Operação atualizada** via PATCH
2. **Sistema verifica** se status é "Concluída"
3. **Se for cripto** (USDT, BTC, TRX) com endereço válido
4. **Saque Binance** é disparado automaticamente

#### **Regras de Disparo (Ambas as rotas):**
- ✅ Status: "Concluída"
- ✅ Moeda: USDT, BTC ou TRX
- ✅ Endereço de carteira preenchido
- ✅ Sem `binanceWithdrawalId` (não processado)

#### **Exemplos de Comportamento:**

**✅ DISPARA saque:**
```
POST: Operação criada com status "Concluída" + cripto
PATCH: Status mudou para "Concluída" + cripto
```

**❌ NÃO dispara saque:**
```
Status: "Stand by" (aguardando confirmação)
Status: "Enviada" (não concluída)
Sem endereço de carteira
Já possui binanceWithdrawalId
```

### Como Usar o Processamento Manual

#### **Via Terminal/CMD:**
```bash
curl -X POST http://localhost:3000/api/operations/process-pending
```

#### **Via Postman/Insomnia:**
```
POST http://localhost:3000/api/operations/process-pending
```

#### **Resposta Esperada:**
```json
{
  "message": "Processamento de operações pendentes concluído",
  "summary": {
    "processed": 3,
    "success": 2,
    "errors": 1,
    "details": [
      {
        "operationId": "68b88f502a26943fa604ed6b",
        "status": "success",
        "binanceId": "7213fea8e94b4a5593d507237e5a555b",
        "coin": "USDT",
        "amount": "10"
      }
    ]
  }
}
```

### Logs do Processamento Manual
```
🔄 Encontradas 3 operações pendentes de saque Binance
🔄 Processando operação 68b88f502a26943fa604ed6b: {...}
✅ Saque Binance confirmado para operação 68b88f502a26943fa604ed6b. ID: 7213fea8e94b4a5593d507237e5a555b
✅ Processamento concluído: { processed: 3, success: 2, errors: 1, details: [...] }
```

## 🔒 Segurança e Validação Rigorosa

### Garantias de Segurança
- ✅ **NUNCA informa sucesso falso** - Se saque falhar, operação fica sem `binanceWithdrawalId`
- ✅ **Validação crítica** - Verifica se resposta da Binance contém ID válido
- ✅ **Transparência total** - Logs mostram exatamente o que aconteceu
- ✅ **Fallback seguro** - Timestamp local não compromete validação de saque

### Como Funciona a Validação
1. **Sistema tenta saque** via API Binance
2. **Valida resposta** - deve conter `id` válido e não vazio
3. **Se válido**: Salva `binanceWithdrawalId` na operação
4. **Se inválido**: Operação fica "Concluída" mas SEM confirmação de saque
5. **Usuário deve verificar** manualmente o status do saque

### Cenários de Segurança
- ❌ **Saque falha** → Operação sem `binanceWithdrawalId` (usuário fica sabendo)
- ❌ **Resposta inválida** → Operação sem `binanceWithdrawalId` (usuário fica sabendo)
- ❌ **Erro de rede** → Operação sem `binanceWithdrawalId` (usuário fica sabendo)
- ✅ **Saque sucesso** → Operação com `binanceWithdrawalId` confirmado

## ✅ Problemas Corrigidos

### Correções Implementadas
- ✅ **Erro Next.js**: `params` agora é aguardado corretamente
- ✅ **Timestamp Binance**: `recvWindow` aumentado para 60s para compensar diferenças de tempo
- ✅ **Logs melhorados**: Adicionados logs detalhados para debug
- ✅ **Tratamento de erro**: Melhor tratamento de erros da API Binance

## ⚠️ Configuração Temporária para Testes

### Validações Desabilitadas
Para facilitar os testes com valores menores, as seguintes validações foram **temporariamente desabilitadas**:
- ❌ **Valor mínimo de USD 5.000** - Agora aceita qualquer valor
- ❌ **Spread mínimo por moeda** - Não valida spread mínimo
- ❌ **Validação de spread do admin** - Salva operação diretamente

**Para reativar**: Descomente as validações no código após os testes.

## Configuração para Testes Locais

### 1. Modo de Teste Automático
O sistema detecta automaticamente se está em desenvolvimento e se não há chaves Binance configuradas:
- **Sem chaves**: Ativa modo de simulação local
- **Com chaves**: Usa API real da Binance

### 2. Variáveis de Ambiente (opcional para teste)
```bash
# Para usar API real da Binance:
BINANCE_API_KEY=sua_api_key_aqui
BINANCE_API_SECRET=sua_api_secret_aqui
BINANCE_API_BASE_URL=https://api.binance.com

# Para teste local (deixe vazio):
BINANCE_API_KEY=
BINANCE_API_SECRET=
```

## Como Testar

### 1. Criar Operação com Cripto
1. Acesse o formulário de operação
2. Selecione moeda: USDT, BTC ou TRX
3. **Campo condicional aparece**: "Endereço da carteira do cliente" + "Rede da carteira"
4. Preencha endereço e selecione rede
5. **Agora aceita qualquer valor** (validação mínima desabilitada)
6. Complete a operação

### 2. Testar Saque Automático
1. Crie operação com status "Stand by"
2. Altere status para "Concluída" via PATCH
3. **Sistema automaticamente**:
   - Detecta moeda cripto
   - Valida endereço e rede
   - Dispara saque (simulado em teste)
   - Salva `binanceWithdrawalId`

### 3. Logs de Teste
No console do servidor, você verá:
```
🧪 TESTE LOCAL - Simulando saque Binance: {
  coin: 'USDT',
  amount: '10', // Agora aceita valores pequenos
  address: 'T...',
  network: 'TRX',
  name: 'Cliente'
}
✅ TESTE LOCAL - Saque simulado com sucesso. ID: test_1234567890_abc123
```

### 4. Logs de Produção (com chaves reais)
```
🚀 Executando saque Binance: {
  coin: 'USDT',
  amount: '10',
  address: 'T...',
  network: 'TRX',
  timestamp: 1234567890,
  recvWindow: 60000,
  serverTime: '2024-01-01T12:00:00.000Z'
}
✅ Saque Binance executado com sucesso: { id: "7213fea8e94b4a5593d507237e5a555b" }
```

### 5. Logs de Sincronização
```
⚠️  Não foi possível sincronizar com servidor Binance, usando tempo local
🚀 Executando saque Binance: { timestamp: 1234567890, serverTime: '2024-01-01T12:00:00.000Z' }
```

## Validações Implementadas

### Segurança
- ✅ Chaves Binance só no servidor
- ✅ Assinatura HMAC para API
- ✅ Saque só para operações "Concluídas"
- ✅ Validação de moedas suportadas
- ✅ Rede selecionada pelo usuário
- ✅ Timestamp sincronizado (recvWindow 60s)

### Campos Condicionais
- ✅ Endereço carteira: só para USDT/BTC/TRX
- ✅ Seleção de rede: específica por moeda
- ✅ Ocultação automática para outras moedas

### Redes Suportadas
- **USDT**: TRX (padrão), BSC, ETH
- **BTC**: BTC (mainnet)
- **TRX**: TRX (TRON)

## Próximos Passos para Produção

1. **Criar conta Binance** com verificação KYC
2. **Gerar API Key** com permissões de saque
3. **Configurar variáveis** no servidor
4. **Testar com valores pequenos** primeiro
5. **Monitorar logs** de saques reais
6. **Reativar validações** após testes bem-sucedidos

## Troubleshooting

### Erro: "Variável de ambiente ausente"
- Configure `BINANCE_API_KEY` e `BINANCE_API_SECRET`
- Ou deixe vazio para modo de teste

### Saque não dispara
- Verifique se moeda é USDT/BTC/TRX
- Confirme se status é "Concluída"
- Valide se endereço e rede estão preenchidos

### Logs de teste não aparecem
- Verifique se `NODE_ENV=development`
- Confirme se não há chaves Binance configuradas

### Erro de timestamp Binance
- ✅ **Corrigido**: recvWindow aumentado para 60s
- ✅ **Corrigido**: Melhor sincronização de tempo
- ✅ **Corrigido**: Logs detalhados para debug

## 🔄 Reativar Validações (Após Testes)

Para reativar as validações após os testes:

1. **Valor mínimo**: Descomente linhas 345-351
2. **Spread mínimo**: Descomente linhas 348-359  
3. **Validação admin**: Descomente linhas 462-483
4. **Remova**: Linhas 485-488 (salvamento direto)

**Localização**: `src/components/operation/add-operation-form.tsx`
