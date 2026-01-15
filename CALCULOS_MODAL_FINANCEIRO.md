# Cálculos do Modal Financeiro - Documentação Completa

## Visão Geral

Este documento explica todos os cálculos realizados no modal financeiro e o fluxo completo dos valores das operações no sistema ERP.

---

## 1. Estrutura de Dados Base

### Valores Principais da Operação

- **`operationValue`** ou **`brlValue`**: Valor da operação em BRL (faturamento)
- **`receitaBruta`** ou **`spreadBRL`**: Lucro bruto (spread em BRL)
- **`repasse`**: Percentual de repasse para Higher (%)

---

## 2. Função Principal: `buildModalCalcData`

Localização: `src/components/finance/finance-dashboard.tsx` (linhas 277-333)

### 2.1. Cálculo do Valor da Operação

```typescript
const operationValue = op.operationValue ?? op.brlValue;
```

**Prioridade:**
1. `operationValue` (se existir)
2. `brlValue` (fallback)

---

### 2.2. Cálculo da Receita Bruta (Lucro Bruto)

```typescript
const lucroBruto = op.receitaBruta ?? 
  (op.spreadBRL !== undefined
    ? op.spreadBRL
    : (operationValue * (op.spreadPercent ?? 0)));
```

**Prioridade:**
1. `receitaBruta` (valor salvo)
2. `spreadBRL` (spread em BRL)
3. `operationValue * spreadPercent` (cálculo a partir do percentual)

---

### 2.3. Cálculo do Repasse Higher (%)

```typescript
const inferRepasseHigherPercent = (op: Operation): number => {
  if (op.modality === 'Câmbio') {
    const p = op.repasse ?? 0;
    return p <= 40 ? Math.max(0, 100 - p) : p;
  }
  return op.repasse ?? 0;
};
```

**Lógica:**
- **Câmbio**: Se `repasse <= 40%`, assume que é % da corretora antiga → converte para % Higher: `100 - repasse`
- **OTC**: Usa o valor exato salvo (OTC Nativa já salva 100% no formulário)

**Exemplo:**
- Se `repasse = 30%` (Câmbio) → `repasseHigher = 100 - 30 = 70%`
- Se `repasse = 75%` (Câmbio) → `repasseHigher = 75%` (já é % Higher)
- Se `repasse = 100%` (OTC Nativa) → `repasseHigher = 100%`

---

### 2.4. Cálculo do Repasse Higher (R$)

```typescript
const repasseValor = lucroBruto * (repassePercent / 100);
```

**Fórmula:**
```
Repasse Higher (R$) = Receita Bruta × (Repasse Higher (%) / 100)
```

---

### 2.5. Cálculo da Taxa da Corretora

```typescript
const configuredFeePercent = feesMap.get((op.bank || '').toLowerCase());
const corretoraPercent = configuredFeePercent !== undefined 
  ? configuredFeePercent 
  : Math.max(0, 100 - repassePercent);
const corretoraValor = lucroBruto * (corretoraPercent / 100);
```

**Lógica:**
1. Busca taxa configurada no mapa de taxas (Admin > Taxas)
2. Se não encontrar, calcula: `100% - Repasse Higher (%)`
3. Valor em R$: `Receita Bruta × (Taxa Corretora (%) / 100)`

**Fonte:**
- `'config'`: Taxa configurada manualmente
- `'fallback'`: Calculada automaticamente (100% - Repasse Higher)

---

### 2.6. Cálculo dos Impostos e Taxas

Todos os impostos são calculados **sobre o Repasse Higher (R$)**:

#### IOF (0,38%)
```typescript
const impostosIOF = repasseValor * 0.0038;
```
```
IOF = Repasse Higher (R$) × 0,0038
```

#### PIS/COFINS (4,65%)
```typescript
const pisCofins = repasseValor * 0.0465;
```
```
PIS/COFINS = Repasse Higher (R$) × 0,0465
```

#### Report BC (18%)
```typescript
const reportBc = repasseValor * 0.18;
```
```
Report BC = Repasse Higher (R$) × 0,18
```

---

### 2.7. Cálculo da Tarifa PIX Provedora

```typescript
const calcPixProviderFeeBRL = (op: Operation): number => {
  const type = op.pixProviderFeeType;
  const value = Number(op.pixProviderFeeValue ?? 0);

  if (!type || !value || value <= 0) return 0;

  if (type === "fixed") return value;

  const base = Number(op.faturamento ?? op.operationValue ?? op.brlValue ?? 0);
  return base * (value / 100);
};
```

**Tipos:**
- **Fixa (R$)**: Valor direto em reais
- **Percentual (%)**: `Faturamento × (Valor (%) / 100)`

**Base de cálculo:**
- Prioridade: `faturamento` → `operationValue` → `brlValue`

---

### 2.8. Cálculo da Receita Líquida

```typescript
const receitaLiquida = op.receitaLiquida ?? 
  (repasseValor - (impostosIOF + pisCofins + reportBc + pixProviderFeeBRL));
```

**Fórmula:**
```
Receita Líquida = Repasse Higher (R$) - (IOF + PIS/COFINS + Report BC + Tarifa PIX)
```

**Prioridade:**
1. `receitaLiquida` (valor salvo manualmente)
2. Cálculo automático: `Repasse - Impostos - Taxas`

---

## 3. Modal Calculator (`ModalCalculator`)

Localização: `src/components/finance/modal-calculator.tsx`

### 3.1. Campos do Formulário

1. **Faturamento**: Valor da operação em BRL
2. **Receita Bruta**: Spread em BRL (lucro bruto)
3. **% Repasse**: Percentual de repasse (readonly)
4. **Taxa PIX Provedora**:
   - Tipo: Fixa (R$) ou Percentual (%)
   - Valor: Conforme o tipo selecionado

---

### 3.2. Cálculo da Taxa PIX no Modal

```typescript
const computedPixFeeBRL = useMemo(() => {
  const v = Number(watchPixValue) || 0;
  if (v <= 0) return 0;

  if (watchPixType === "fixed") return v;

  const base = Number(watchFaturamento) || 0;
  return base * (v / 100);
}, [watchPixType, watchPixValue, watchFaturamento]);
```

**Lógica:**
- **Fixa**: Retorna o valor direto
- **Percentual**: `Faturamento × (Valor (%) / 100)`

---

### 3.3. Cálculo da Receita Líquida no Modal

```typescript
useEffect(() => {
  if (watchReceitaBruta >= 0 && watchRepasse >= 0) {
    const repasseValor = watchReceitaBruta * (watchRepasse / 100);
    const iof = repasseValor * 0.0038;
    const pisCofins = repasseValor * 0.0465;
    const reportBc = repasseValor * 0.18;

    const newReceitaLiquida = repasseValor - (iof + pisCofins + reportBc + computedPixFeeBRL);
    setReceitaLiquida(newReceitaLiquida);
  } else {
    setReceitaLiquida(null);
  }
}, [watchReceitaBruta, watchRepasse, computedPixFeeBRL]);
```

**Fórmula:**
```
1. Repasse Valor = Receita Bruta × (Repasse (%) / 100)
2. IOF = Repasse Valor × 0,0038
3. PIS/COFINS = Repasse Valor × 0,0465
4. Report BC = Repasse Valor × 0,18
5. Receita Líquida = Repasse Valor - (IOF + PIS/COFINS + Report BC + Tarifa PIX)
```

---

## 4. Fluxo Completo dos Valores

### 4.1. Entrada de Dados

```
Operação Registrada
├── Valor da Operação (BRL)
├── Receita Bruta (Spread BRL)
├── % Repasse
└── Taxa PIX (Tipo + Valor)
```

---

### 4.2. Processamento

```
1. Receita Bruta (já calculada ou calculada a partir do spread)
   ↓
2. Repasse Higher (%)
   ├── Câmbio: Converte se necessário (30% → 70%)
   └── OTC: Usa valor direto
   ↓
3. Repasse Higher (R$) = Receita Bruta × (Repasse Higher (%) / 100)
   ↓
4. Taxa Corretora (%)
   ├── Configurada: Usa valor do Admin > Taxas
   └── Fallback: 100% - Repasse Higher (%)
   ↓
5. Taxa Corretora (R$) = Receita Bruta × (Taxa Corretora (%) / 100)
   ↓
6. Impostos (calculados sobre Repasse Higher R$)
   ├── IOF = Repasse Higher × 0,0038
   ├── PIS/COFINS = Repasse Higher × 0,0465
   └── Report BC = Repasse Higher × 0,18
   ↓
7. Tarifa PIX
   ├── Fixa: Valor direto
   └── Percentual: Faturamento × (Valor (%) / 100)
   ↓
8. Receita Líquida = Repasse Higher (R$) - (IOF + PIS/COFINS + Report BC + Tarifa PIX)
```

---

### 4.3. Distribuição da Receita Bruta

```
Receita Bruta (100%)
├── Taxa Corretora (%)
│   └── Valor = Receita Bruta × (Taxa Corretora (%) / 100)
│
└── Repasse Higher (%)
    └── Valor = Receita Bruta × (Repasse Higher (%) / 100)
        ├── IOF (0,38%)
        ├── PIS/COFINS (4,65%)
        ├── Report BC (18%)
        ├── Tarifa PIX
        └── Receita Líquida (restante)
```

**Observação:** Taxa Corretora + Repasse Higher = 100% da Receita Bruta

---

## 5. Exemplo Prático

### Dados de Entrada:
- **Faturamento**: R$ 100.000,00
- **Receita Bruta**: R$ 2.000,00 (2% de spread)
- **Repasse**: 70% (Higher)
- **Taxa PIX**: Fixa R$ 5,00

### Cálculos:

1. **Repasse Higher (R$)**
   ```
   R$ 2.000,00 × 70% = R$ 1.400,00
   ```

2. **Taxa Corretora**
   ```
   Taxa Corretora = 100% - 70% = 30%
   Taxa Corretora (R$) = R$ 2.000,00 × 30% = R$ 600,00
   ```

3. **Impostos (sobre Repasse Higher R$ 1.400,00)**
   ```
   IOF = R$ 1.400,00 × 0,0038 = R$ 5,32
   PIS/COFINS = R$ 1.400,00 × 0,0465 = R$ 65,10
   Report BC = R$ 1.400,00 × 0,18 = R$ 252,00
   ```

4. **Tarifa PIX**
   ```
   R$ 5,00 (fixa)
   ```

5. **Receita Líquida**
   ```
   R$ 1.400,00 - (R$ 5,32 + R$ 65,10 + R$ 252,00 + R$ 5,00)
   = R$ 1.400,00 - R$ 327,42
   = R$ 1.072,58
   ```

### Resumo:
- **Receita Bruta**: R$ 2.000,00
- **Taxa Corretora**: R$ 600,00 (30%)
- **Repasse Higher**: R$ 1.400,00 (70%)
  - **Impostos e Taxas**: R$ 327,42
  - **Receita Líquida**: R$ 1.072,58

---

## 6. Funções Auxiliares

### 6.1. `inferRepasseHigherPercent`
Converte % da corretora antiga para % Higher (apenas Câmbio).

### 6.2. `calcPixProviderFeeBRL`
Calcula tarifa PIX em BRL conforme tipo (fixa ou percentual).

### 6.3. `round`
Arredonda valores para N casas decimais.

---

## 7. Métricas do Dashboard

### 7.1. Total de Receita Bruta
Soma de `receitaBruta` ou `spreadBRL` de todas as operações concluídas.

### 7.2. Total de Taxas Pagas
Soma de:
- IOF
- PIS/COFINS
- Report BC
- Tarifa PIX

### 7.3. Total de Receita Líquida
Soma de `receitaLiquida` calculada de todas as operações concluídas.

---

## 8. Observações Importantes

1. **Impostos calculados sobre Repasse Higher**: Todos os impostos (IOF, PIS/COFINS, Report BC) são calculados sobre o valor do Repasse Higher em R$, não sobre a Receita Bruta total.

2. **Taxa PIX calculada sobre Faturamento**: Quando percentual, a tarifa PIX é calculada sobre o faturamento (valor da operação), não sobre a Receita Bruta.

3. **Repasse Higher vs Taxa Corretora**: A soma sempre deve ser 100% da Receita Bruta.

4. **Prioridade de valores**: O sistema sempre prioriza valores salvos manualmente sobre cálculos automáticos.

5. **Modo Câmbio vs OTC**: O cálculo do Repasse Higher tem lógica diferente para Câmbio (conversão de % antigo) e OTC (usa valor direto).

---

## 9. Arquivos Relacionados

- `src/components/finance/finance-dashboard.tsx`: Dashboard principal e função `buildModalCalcData`
- `src/components/finance/modal-calculator.tsx`: Componente do modal de cálculo
- `src/services/operationService.ts`: Serviço de operações (salvamento)

---

## 10. Validações

- Faturamento: Não pode ser negativo
- Receita Bruta: Não pode ser negativa
- Repasse: Entre 0% e 100%
- Taxa PIX: Não pode ser negativa

---

**Última atualização:** Documentação gerada a partir do código atual do sistema.
