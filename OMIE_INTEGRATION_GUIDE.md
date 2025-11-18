# Guia de Integração Omie - Configuração e Testes

## 📋 Configuração das Variáveis de Ambiente

### 1. Variáveis no Servidor (Next.js)

As credenciais do Omie **devem estar configuradas no servidor**, não no Postman. Crie um arquivo `.env.local` na raiz do projeto:

```env
# Credenciais Omie
OMIE_APP_KEY=sua_app_key_aqui
OMIE_APP_SECRET=sua_app_secret_aqui

# Opcional: URL base (padrão: https://app.omie.com.br/api/v1)
OMIE_BASE_URL=https://app.omie.com.br/api/v1
```

**Importante:**
- O arquivo `.env.local` não deve ser commitado no Git (já deve estar no `.gitignore`)
- Após adicionar as variáveis, **reinicie o servidor** (`npm run dev`)

### 2. Variáveis no Postman (Opcional - para facilitar testes)

No Postman, você pode criar variáveis de **ambiente** para facilitar os testes, mas elas são apenas para URLs e dados de teste, **não para credenciais do servidor**.

#### Como criar variáveis no Postman:

1. Clique no ícone de **engrenagem** (⚙️) no canto superior direito
2. Selecione **"Add"** para criar um novo ambiente
3. Nomeie como `ERP Local` ou `ERP Production`
4. Adicione as seguintes variáveis:

| Variável | Valor Inicial | Descrição |
|----------|---------------|-----------|
| `base_url` | `http://localhost:3000` | URL base da API local |
| `omie_sync_endpoint` | `/api/integrations/omie/sync` | Endpoint de sincronização |

**Nota:** As credenciais (`OMIE_APP_KEY` e `OMIE_APP_SECRET`) **NÃO** devem estar no Postman, pois são lidas pelo servidor Next.js.

## 🧪 Testando no Postman

### Passo 1: Criar Nova Requisição

1. Abra o Postman
2. Clique em **"New"** → **"HTTP Request"**
3. Configure:
   - **Method:** `POST`
   - **URL:** `{{base_url}}{{omie_sync_endpoint}}`
     - Ou diretamente: `http://localhost:3000/api/integrations/omie/sync`

### Passo 2: Configurar Headers

Na aba **Headers**, adicione:

| Key | Value |
|-----|-------|
| `Content-Type` | `application/json` |

### Passo 3: Configurar Body

Na aba **Body**, selecione **"raw"** e **"JSON"**, e cole um dos exemplos abaixo:

#### Exemplo 1: Sincronizar Cliente

```json
{
  "clients": [
    {
      "integrationId": "CLI-001",
      "legalName": "Empresa Teste Ltda",
      "email": "contato@empresateste.com.br",
      "taxpayerId": "12.345.678/0001-99",
      "phone": "(11) 98765-4321",
      "address": {
        "street": "Rua Exemplo, 123",
        "neighborhood": "Centro",
        "city": "São Paulo",
        "state": "SP",
        "zipCode": "01234-567"
      }
    }
  ]
}
```

#### Exemplo 2: Sincronizar Oportunidade

```json
{
  "opportunities": [
    {
      "integrationId": "OPP-001",
      "clientIntegrationId": "CLI-001",
      "name": "Fechamento Março 2025",
      "value": 50000.00,
      "openedAt": "2025-03-15T10:00:00Z",
      "closedAt": "2025-03-20T15:30:00Z",
      "stage": "Fechado",
      "probability": 100,
      "items": [
        {
          "description": "Serviço de consultoria",
          "quantity": 1,
          "unitValue": 50000.00,
          "totalValue": 50000.00
        }
      ]
    }
  ]
}
```

#### Exemplo 3: Sincronizar Volumetria Mensal

```json
{
  "monthlyVolumes": [
    {
      "clientIntegrationId": "CLI-001",
      "year": 2025,
      "month": 3,
      "totalOperations": 15,
      "totalValue": 150000.00,
      "averageTicket": 10000.00
    }
  ]
}
```

#### Exemplo 4: Sincronização Completa (Múltiplos Módulos)

```json
{
  "clients": [
    {
      "integrationId": "CLI-001",
      "legalName": "Empresa Teste Ltda",
      "email": "contato@empresateste.com.br",
      "taxpayerId": "12.345.678/0001-99"
    }
  ],
  "opportunities": [
    {
      "integrationId": "OPP-001",
      "clientIntegrationId": "CLI-001",
      "name": "Fechamento Março 2025",
      "value": 50000.00,
      "openedAt": "2025-03-15T10:00:00Z",
      "closedAt": "2025-03-20T15:30:00Z"
    }
  ],
  "monthlyVolumes": [
    {
      "clientIntegrationId": "CLI-001",
      "year": 2025,
      "month": 3,
      "totalOperations": 15,
      "totalValue": 150000.00
    }
  ]
}
```

### Passo 4: Enviar Requisição

1. Clique em **"Send"**
2. Verifique a resposta no painel inferior

### Resposta de Sucesso

```json
{
  "message": "Sincronização com Omie concluída",
  "reports": [
    {
      "type": "clients",
      "report": {
        "total": 1,
        "success": 1,
        "errors": [],
        "results": [
          {
            "integrationId": "CLI-001",
            "omieId": "123456",
            "status": "success"
          }
        ]
      }
    }
  ]
}
```

### Resposta de Erro (Validação)

```json
{
  "message": "Payload inválido",
  "issues": [
    {
      "path": ["clients", 0, "legalName"],
      "message": "Required"
    }
  ]
}
```

### Resposta de Erro (Servidor)

```json
{
  "message": "Erro ao sincronizar dados com Omie"
}
```

## 🔍 Verificando Logs

Após enviar a requisição, verifique os logs do servidor Next.js no terminal onde está rodando `npm run dev`. Você verá mensagens como:

```
s
```

## ⚠️ Troubleshooting

### Erro: "Variável de ambiente ausente: OMIE_APP_KEY"

**Solução:** Verifique se o arquivo `.env.local` existe e contém as variáveis corretas. Reinicie o servidor após adicionar.

### Erro: "Falha ao autenticar com Omie"

**Solução:** Verifique se `OMIE_APP_KEY` e `OMIE_APP_SECRET` estão corretos no painel do Omie.

### Erro: "Payload inválido"

**Solução:** Verifique se todos os campos obrigatórios estão presentes no JSON. Consulte `src/types/omie.types.ts` para ver os schemas completos.

### Erro: "Network Error" ou "Connection Refused"

**Solução:** Certifique-se de que o servidor Next.js está rodando (`npm run dev`) e acessível na porta configurada (padrão: 3000).

### Erro: "API retornou HTML em vez de JSON"

Este erro indica que a API do Omie está retornando uma página HTML em vez de uma resposta JSON. Isso geralmente acontece por:

1. **Credenciais inválidas**: As `OMIE_APP_KEY` e `OMIE_APP_SECRET` podem estar incorretas ou expiradas.
   - **Solução**: Verifique no painel do Omie (https://app.omie.com.br) → Configurações → API → Aplicativos
   - Gere novas credenciais se necessário
   - Certifique-se de copiar sem espaços extras

2. **URL incorreta**: A URL base pode estar incorreta.
   - **Solução**: Verifique se `OMIE_BASE_URL` está como `https://app.omie.com.br/api/v1` (sem barra no final)

3. **Conta sem permissão**: A conta pode não ter permissão para usar a API.
   - **Solução**: Verifique no painel do Omie se a conta tem acesso à API habilitado

4. **Formato do payload**: O formato da requisição pode estar incorreto.
   - **Solução**: Verifique os logs no terminal - eles mostrarão a URL chamada e o payload enviado

**Como verificar:**
- Veja os logs no terminal após fazer a requisição
- Procure por `[Omie] Chamando API:` para ver a URL exata
- Procure por `[Omie] Payload (sem secrets):` para ver o formato enviado
- Compare com a documentação oficial: https://developer.omie.com.br/service-list/

## 📚 Referências

- [Documentação Omie API](https://developer.omie.com.br/service-list/)
- Código do serviço: `src/services/omieService.ts`
- Tipos e schemas: `src/types/omie.types.ts`
- Endpoint: `src/app/api/integrations/omie/sync/route.ts`

