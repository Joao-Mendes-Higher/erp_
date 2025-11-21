# ERP de operações de mesa

Essa aplicação tem a ideia de facilitar e manter as informações de forma mais concisa.

## Dependências

```bash
npm install
```

## Integração com Omie

### Configuração Rápida

1. **Configure as variáveis de ambiente** no arquivo `.env.local`:
   ```env
   OMIE_APP_KEY=sua_app_key_aqui
   OMIE_APP_SECRET=sua_app_secret_aqui
   OMIE_BASE_URL=https://app.omie.com.br/api/v1  # opcional
   ```

2. **Reinicie o servidor** após configurar as variáveis.

3. **Envie dados** para o endpoint `POST /api/integrations/omie/sync`:

```json
{
  "clients": [{ "integrationId": "...", "legalName": "...", ... }],
  "opportunities": [{ "integrationId": "...", "clientIntegrationId": "...", ... }],
  "monthlyVolumes": [{ "clientIntegrationId": "...", "year": 2025, "month": 3, ... }]
}
```

### 📖 Guia Completo

Para instruções detalhadas sobre como testar no Postman, exemplos de payloads e troubleshooting, consulte o arquivo **[OMIE_INTEGRATION_GUIDE.md](./OMIE_INTEGRATION_GUIDE.md)**.

O serviço valida os payloads, realiza o `Upsert` nos endpoints Omie correspondentes e retorna um relatório de sucesso/erros para cada lote.

## Melhorias

### Visão operação

- Consumir API Binance e BACEN

### Visão financeiro

- Repasse é do indicador

- Calculo do IOF e Imposto (Câmbio e Crypto tem diferença)

- Exportação PDF para cliente e declaração. JSON