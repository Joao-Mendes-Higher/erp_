# Guia Completo: Integrações API Binance e BACEN

## 📋 Índice

1. [Status Atual das Integrações](#status-atual)
2. [Como Estudar as APIs](#estudando-apis)
3. [Problemas Identificados](#problemas-identificados)
4. [Melhorias Implementadas](#melhorias)
5. [Boas Práticas](#boas-praticas)
6. [Monitoramento e Debugging](#monitoramento)

## 🔍 Status Atual das Integrações {#status-atual}

### ✅ O que já está funcionando:
- **Binance API**: Integração básica com ticker/price endpoint
- **BACEN API**: Integração com PTAX para cotações de moedas tradicionais
- **Fallback Sistema**: CoinGecko como alternativa + valores fixos
- **Cache**: Sistema de cache de 5 minutos
- **Timeout**: Controle de timeout de 10 segundos

### ⚠️ Pontos de Atenção Identificados:
- Rate limits não otimizados
- Tratamento de erro pode ser melhorado
- Falta de retry automático
- Logging limitado para debugging

## 📚 Como Estudar as APIs {#estudando-apis}

### 1. **Binance API**

#### **Documentação Oficial:**
- 🔗 [Binance API Docs](https://developers.binance.com/docs/binance-spot-api-docs/rest-api)
- 🔗 [Rate Limits](https://developers.binance.com/docs/binance-spot-api-docs/rest-api/limits)

#### **Rate Limits Atuais (2024):**
```
Base Endpoint: https://api.binance.com
Rate Limit: 6000/min por IP
Weight por endpoint:
- /api/v3/ticker/price: 2 (por símbolo)
- /api/v3/ticker/24hr: 40 (todos os símbolos)
```

#### **Headers Importantes:**
```
X-MBX-USED-WEIGHT-1M: peso usado no minuto atual
X-MBX-ORDER-COUNT-1M: orders no minuto (não aplicável para ticker)
```

#### **Estratégias de Estudo:**

**Passo 1: Teste Manual**
```bash
# Teste simples
curl "https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT"

# Teste múltiplos símbolos (mais eficiente)
curl "https://api.binance.com/api/v3/ticker/price"
```

**Passo 2: Entender Rate Limits**
```bash
# Observar headers de resposta
curl -v "https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT" 2>&1 | grep -i x-mbx
```

### 2. **BACEN API**

#### **Documentação Oficial:**
- 🔗 [Portal Dados Abertos BCB](https://dadosabertos.bcb.gov.br/)
- 🔗 [PTAX API](https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/aplicacao/swagger-ui/index.html)

#### **Endpoints Principais:**
```
Base: https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/

Cotação do Dia:
CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)
?@moeda='1'&@dataCotacao='20241201'&$top=1&$format=json

Códigos de Moeda:
USD: 1
EUR: 978
GBP: 826
JPY: 392
```

#### **Estratégias de Estudo:**

**Passo 1: Teste Manual**
```bash
# USD hoje
TODAY=$(date +%Y%m%d)
curl "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)?@moeda='1'&@dataCotacao='$TODAY'&\$top=1&\$format=json"

# EUR hoje  
curl "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)?@moeda='978'&@dataCotacao='$TODAY'&\$top=1&\$format=json"
```

**Passo 2: Entender Limitações**
- ❌ Não funciona em fins de semana/feriados
- ⏰ Dados disponíveis geralmente após 13h (horário de Brasília)
- 🔄 Rate limits não documentados, mas são generosos

## 🐛 Problemas Identificados {#problemas-identificados}

### **1. Binance API Issues:**
- **Endpoint único**: Usando 1 request por símbolo (ineficiente)
- **Headers**: Não monitora rate limits nos headers
- **Erro 429**: Sem retry automático

### **2. BACEN API Issues:**  
- **Weekend/Holiday**: Não trata dias sem dados
- **Timing**: Pode falhar antes das 13h
- **Erro handling**: Resposta vazia interpretada como erro

### **3. Geral:**
- **Logs**: Debugging limitado
- **Monitoring**: Sem métricas de performance
- **Testing**: Falta de testes automatizados

## 🔧 Melhorias Implementadas {#melhorias}

### ✅ **CONCLUÍDO - 30/01/2025**

#### **1. AwesomeAPI Integrada**
- ✅ **Fonte primária** para USD/BRL, EUR/BRL, GBP/BRL em tempo real
- ✅ **Latência**: ~366ms (muito rápida)
- ✅ **Dados atuais**: USD/BRL: R$ 5.60, EUR/BRL: R$ 6.43
- ✅ **Timestamp**: Dados com timestamp real das negociações

#### **2. Fallback Dinâmico**
- ✅ **APIs externas**: ExchangeRate-API como backup
- ✅ **Cache inteligente**: 2 minutos vs 5 minutos anteriores
- ✅ **Múltiplas fontes**: Binance + CoinGecko + AwesomeAPI + External
- ✅ **Zero valores estáticos**: Todos os fallbacks são dinâmicos

#### **3. Binance Otimizada**
- ✅ **Endpoint otimizado**: Busca todos os símbolos em 1 requisição
- ✅ **Rate limiting**: Monitoramento automático de headers
- ✅ **Retry inteligente**: Backoff exponencial em erros 429
- ✅ **Performance**: ~568ms para 3194 símbolos

#### **4. Sistema Resiliente**
- ✅ **Taxa de sucesso**: 80% (4/5 APIs funcionando)
- ✅ **Latência média**: 581ms
- ✅ **Tolerância a falhas**: Sistema funciona mesmo com BACEN offline
- ✅ **Auto-recovery**: Retry automático e fallbacks multicamadas

### 📊 **Resultados dos Testes:**

```
✅ BINANCE      | 568ms    | Criptomoedas em tempo real
✅ AWESOMEAPI   | 366ms    | Moedas fiduciárias tempo real  
❌ BACEN        | N/A      | Problemas (mas temos fallbacks)
✅ COINGECKO    | 556ms    | Backup criptomoedas
✅ EXTERNAL     | 834ms    | Fallback dinâmico
```

### 🎯 **Objetivos Alcançados:**
- ❌ **Valores estáticos removidos**: Não há mais preços hardcoded
- ✅ **Cotações tempo real**: USD/BRL R$ 5.60 (vs anterior R$ 5.20)
- ✅ **Sistema robusto**: 4 fontes independentes de dados
- ✅ **Performance melhorada**: Cache de 2min + debounce
- ✅ **Monitoramento**: Logs estruturados e métricas detalhadas

### **1. Otimização Binance**
- Buscar múltiplos símbolos em 1 request
- Monitorar rate limits via headers
- Retry automático em 429

### **2. Melhoria BACEN**
- Fallback para dia anterior em weekends
- Retry inteligente
- Melhor parsing de datas

### **3. Sistema de Monitoramento**
- Logs estruturados
- Métricas de performance
- Alertas de falha

## 📊 Boas Práticas {#boas-praticas}

### **Rate Limiting:**
```typescript
// Binance: Máximo 6000/min = 100/segundo
// Usar debounce de 2-5 segundos entre requests

// BACEN: Sem limite oficial, mas usar 1 request/segundo
```

### **Error Handling:**
```typescript
// Sempre implementar:
1. Timeout (10-30 segundos)
2. Retry com backoff exponencial
3. Fallback para dados anteriores
4. Cache local
```

### **Monitoring:**
```typescript
// Métricas importantes:
- Success rate por API
- Latência média
- Rate limit proximity
- Cache hit rate
```

## 🔍 Monitoramento e Debugging {#monitoramento}

### **Headers Binance para Monitorar:**
```
X-MBX-USED-WEIGHT-1M: Current weight used
Retry-After: Tempo para retry em 429
```

### **Logs Estruturados:**
```typescript
console.log({
  timestamp: new Date().toISOString(),
  api: 'binance',
  endpoint: '/api/v3/ticker/price',
  symbol: 'BTCUSDT',
  status: 'success',
  latency: '145ms',
  rateLimit: {
    used: 15,
    limit: 6000,
    remaining: 5985
  }
});
```

### **Métricas de Alerta:**
- 🚨 Rate limit > 80%
- 🚨 Error rate > 10%
- 🚨 Latência > 5 segundos
- 🚨 Cache miss rate > 50%

---

## 🚀 Próximos Passos

1. **Implementar melhorias no código atual**
2. **Criar testes automatizados**
3. **Configurar monitoramento**
4. **Documentar troubleshooting**
5. **Criar dashboard de métricas**

---

*Guia criado em: dezembro 2024*
*Última atualização: API Binance v3, BACEN PTAX v1* 