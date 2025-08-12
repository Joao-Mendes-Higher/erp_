# Como Usar as Integrações API Melhoradas

## 🚀 Visão Geral

Implementamos melhorias significativas nas integrações com APIs do Binance e BACEN. Este guia mostra como usar e monitorar essas melhorias.

## 📋 O que foi Melhorado

### ✅ Implementado:
- **Binance API Otimizada**: Busca múltiplos símbolos em 1 request
- **Rate Limit Inteligente**: Monitora headers e evita 429 automaticamente
- **Retry Automático**: Backoff exponencial em falhas
- **BACEN Weekend Fix**: Busca automaticamente dias anteriores
- **Logging Estruturado**: JSON logs para melhor debugging
- **Monitoramento Real-time**: Dashboard de métricas
- **Fallback Robusto**: CoinGecko + valores fixos
- **Script de Teste**: Validação via linha de comando

## 🛠️ Como Usar

### 1. **Uso Básico (como antes)**

```typescript
import { exchangeRateService } from '@/services/exchangeRateService';

// Buscar todas as cotações (agora otimizado)
const rates = await exchangeRateService.getAllRates();

// Buscar cotação específica
const btcRate = await exchangeRateService.getRate('BTC');
```

### 2. **Monitoramento de Performance**

O antigo componente visual de monitoramento foi removido. Você ainda pode obter métricas simples por código:

```typescript
// Obter métricas (placeholder)
const metrics = exchangeRateService.getMetrics();
console.log(metrics);
```

### 3. **Logs Estruturados**

Agora os logs são em formato JSON para melhor análise:

```json
{
  "timestamp": "2024-12-01T15:30:00.000Z",
  "level": "info",
  "service": "ExchangeRateService",
  "message": "Binance API optimized success",
  "totalSymbols": 2445,
  "relevantRates": 3
}
```

## 🧪 Como Testar

### 1. **Teste via Interface (React Component)**

O monitor visual foi descontinuado para simplificar o bundle. Use os scripts ou logs abaixo.

### 2. **Teste via Linha de Comando**

```bash
# Testar todas as APIs
node scripts/test-apis.js

# Testar apenas Binance
node scripts/test-apis.js --binance

# Testar apenas BACEN
node scripts/test-apis.js --bacen

# Teste detalhado
node scripts/test-apis.js --verbose

# Timeout customizado
node scripts/test-apis.js --timeout 30000

# Ver ajuda
node scripts/test-apis.js --help
```

### 3. **Exemplo de Output do Teste**

```
[INFO] 2024-12-01T15:30:00.000Z 🚀 Iniciando testes das APIs...
[INFO] 2024-12-01T15:30:00.000Z Timeout configurado: 15000ms
[INFO] 2024-12-01T15:30:00.000Z 🔄 Testando Binance API...
[SUCCESS] 2024-12-01T15:30:01.123Z ✅ Binance OK - 2445 símbolos encontrados
[SUCCESS] 2024-12-01T15:30:01.456Z ✅ CoinGecko OK - BTC: $95420.50
[INFO] 2024-12-01T15:30:01.789Z 🔄 Testando BACEN API...
[SUCCESS] 2024-12-01T15:30:02.123Z ✅ Dólar OK - Taxa: R$ 5.8234 (20241201)

============================================================
📊 RESUMO DOS TESTES
============================================================
✅ BINANCE    | Latência: 123ms   | Status: success
✅ COINGECKO  | Latência: 333ms   | Status: success  
✅ BACEN      | Latência: 334ms   | Status: success

============================================================
[INFO] 2024-12-01T15:30:02.500Z Taxa de Sucesso: 3/3 (100.0%)
[INFO] 2024-12-01T15:30:02.500Z Latência Média: 263ms
[SUCCESS] 2024-12-01T15:30:02.500Z 🎉 Todas as APIs estão funcionando!
```

## 📊 Interpretando Métricas

### **Taxa de Sucesso**
- **95%+**: ✅ Saudável
- **80-94%**: ⚠️ Atenção
- **<80%**: 🚨 Crítico

### **Latência**
- **<1000ms**: ✅ Boa
- **1000-5000ms**: ⚠️ Aceitável
- **>5000ms**: 🚨 Problema

### **Status Codes**
- `success`: ✅ Request OK
- `rate_limit`: ⚠️ 429 - aguardando retry
- `timeout`: 🚨 Timeout (>15s)
- `error`: 🚨 Erro de rede/parsing

## 🔧 Troubleshooting

### **Problema: Rate Limit (429)**
```json
{
  "level": "warn",
  "message": "Rate limit hit, retrying...",
  "retryCount": 1,
  "delayMs": 2000
}
```
**Solução**: Sistema faz retry automático. Se persistir, verifique se não há múltiplas instâncias rodando.

### **Problema: BACEN Weekend**
```json
{
  "level": "info", 
  "message": "Trying BACEN for date: 20241130",
  "currency": "USD"
}
```
**Solução**: Normal aos weekends. Sistema busca automaticamente o último dia útil.

### **Problema: Timeout**
```json
{
  "level": "error",
  "message": "API request failed",
  "status": "timeout",
  "latency": 15000
}
```
**Solução**: Verificar conexão de internet. Sistema usa fallback automaticamente.

### **Problema: Parsing Error**
```json
{
  "level": "error",
  "message": "API request failed", 
  "parseError": "Unexpected token < in JSON"
}
```
**Solução**: API retornou HTML (provavelmente erro 500). Sistema tenta retry.

## 🔍 Monitoramento Contínuo

### **Logs para Alertas**
Monitore estes logs para alertas:

```bash
# Taxa de erro alta
grep '"level":"error"' logs/app.log | wc -l

# Rate limits frequentes  
grep '"status":"rate_limit"' logs/app.log

# Latência alta
grep '"latency":[5-9][0-9][0-9][0-9]' logs/app.log
```

### **Métricas Recomendadas**
- **Taxa de Sucesso > 95%**
- **Latência Média < 2000ms**
- **Rate Limits < 5% das requests**
- **Timeouts < 1% das requests**

## 🎯 Melhores Práticas

### **1. Cache Inteligente**
```typescript
// Sistema usa cache de 5 minutos automaticamente
// Não fazer requests muito frequentes
const rates = await exchangeRateService.getAllRates();
```

### **2. Error Handling**
```typescript
try {
  const rate = await exchangeRateService.getRate('BTC');
  if (!rate) {
    // Use fallback rates
    const fallbackRates = exchangeRateService.getFallbackRates();
    rate = fallbackRates.get('BTC');
  }
} catch (error) {
  console.error('Falha completa nas APIs:', error);
  // Use valores fixos ou cache antigo
}
```

### **3. Monitoramento Proativo**
```typescript
// Verificar saúde das APIs periodicamente
setInterval(async () => {
  const metrics = exchangeRateService.getMetrics();
  
  Object.entries(metrics.summary).forEach(([api, stats]) => {
    if (stats.successRate < 90) {
      console.warn(`🚨 ${api} API com problemas: ${stats.successRate}%`);
    }
  });
}, 60000); // A cada minuto
```

## 📈 Performance Esperada

### **Binance API**
- **Latência**: 100-500ms
- **Rate Limit**: 6000/min (usando ~10/min)
- **Uptime**: 99.9%

### **BACEN API**
- **Latência**: 200-1000ms
- **Rate Limit**: Ilimitado (usando conservadoramente)
- **Uptime**: 99.5% (weekends = 0%)

### **CoinGecko API**
- **Latência**: 300-800ms
- **Rate Limit**: Generoso para uso gratuito
- **Uptime**: 99.8%

---

## 🆘 Suporte

Se encontrar problemas:

1. **Verificar logs** estruturados
2. **Rodar teste** via `scripts/test-apis.js --verbose`
3. **Consultar métricas** via `exchangeRateService.getMetrics()`
4. **Verificar guia** em `docs/api-integration-guide.md`

---

*Última atualização: dezembro 2024* 