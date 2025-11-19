/**
 * Helper para ler variáveis de ambiente
 * Tenta ler de process.env primeiro, se não encontrar, tenta ler do appsettings.json
 */

let appSettingsCache: Record<string, string> | null = null;

/**
 * Carrega e faz cache do appsettings.json
 */
function loadAppSettings(): Record<string, string> {
  if (appSettingsCache) {
    return appSettingsCache;
  }

  try {
    // Tenta ler da variável de ambiente appsettings.json
    // Quando o Kubernetes usa envFrom com secretRef, chaves com pontos podem não ser expostas
    // Tentamos várias possibilidades de nomes
    const appSettingsRaw = 
      process.env['appsettings.json'] ||  // Tentativa direta (pode não funcionar)
      process.env.APPSETTINGS_JSON ||     // Versão uppercase
      process.env.appsettings_json ||     // Com underscore
      process.env.APPSETTINGS ||          // Sem sufixo
      (() => {
        // Procura por qualquer variável que comece com appsettings
        for (const key in process.env) {
          if (key.toLowerCase().includes('appsettings') || key.toLowerCase().includes('app_setting')) {
            const value = process.env[key];
            if (value && (value.startsWith('{') || value.length > 100)) {
              return value;
            }
          }
        }
        return undefined;
      })();
    
    if (!appSettingsRaw) {
      // Debug: lista todas as variáveis que contêm "app" ou "setting" para ajudar a identificar
      const debugKeys = Object.keys(process.env).filter(k => 
        k.toLowerCase().includes('app') || k.toLowerCase().includes('setting')
      );
      if (debugKeys.length > 0) {
        console.log('[EnvHelper] Variáveis relacionadas encontradas:', debugKeys);
        // Tenta pegar o valor da primeira variável encontrada para debug
        const firstKey = debugKeys[0];
        const firstValue = process.env[firstKey];
        if (firstValue) {
          console.log(`[EnvHelper] Valor de ${firstKey} (primeiros 100 chars):`, firstValue.substring(0, 100));
        }
      } else {
        console.log('[EnvHelper] Nenhuma variável appsettings encontrada. Usando process.env diretamente.');
      }
      appSettingsCache = {};
      return appSettingsCache;
    }
    
    console.log('[EnvHelper] Encontrou appsettings. Tamanho:', appSettingsRaw.length, 'Primeiros 50 chars:', appSettingsRaw.substring(0, 50));

    // Tenta decodificar base64 primeiro
    let jsonString: string;
    
    // Verifica se parece ser base64 (caracteres alfanuméricos, +, /, =)
    const base64Pattern = /^[A-Za-z0-9+/=]+$/;
    const looksLikeBase64 = base64Pattern.test(appSettingsRaw.trim()) && appSettingsRaw.length > 50;
    
    if (looksLikeBase64) {
      try {
        const decoded = Buffer.from(appSettingsRaw, 'base64').toString('utf-8');
        // Verifica se o resultado decodificado parece ser JSON
        if (decoded.trim().startsWith('{') && decoded.trim().endsWith('}')) {
          jsonString = decoded;
        } else {
          // Se decodificou mas não é JSON, tenta usar o original
          jsonString = appSettingsRaw;
        }
      } catch {
        // Se falhou ao decodificar base64, usa o original
        jsonString = appSettingsRaw;
      }
    } else {
      // Não parece base64, usa direto
      jsonString = appSettingsRaw;
    }

    // Valida se realmente é JSON antes de fazer parse
    const trimmed = jsonString.trim();
    if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) {
      console.error('[EnvHelper] Valor não parece ser JSON válido. Primeiros 100 chars:', trimmed.substring(0, 100));
      appSettingsCache = {};
      return {};
    }

    try {
      const parsed = JSON.parse(jsonString);
      appSettingsCache = parsed;
      console.log('[EnvHelper] appsettings.json carregado com sucesso. Chaves:', Object.keys(parsed));
      return parsed;
    } catch (parseError) {
      console.error('[EnvHelper] Erro ao fazer parse do JSON:', parseError);
      console.error('[EnvHelper] Primeiros 200 chars do valor:', jsonString.substring(0, 200));
      appSettingsCache = {};
      return {};
    }
  } catch (error) {
    console.error('[EnvHelper] Erro ao carregar appsettings.json:', error);
    appSettingsCache = {};
    return {};
  }
}

/**
 * Obtém uma variável de ambiente
 * Tenta process.env primeiro, depois appsettings.json
 */
export function getEnv(key: string): string | undefined {
  // Primeiro tenta process.env diretamente
  if (process.env[key]) {
    return process.env[key];
  }

  // Se não encontrou, tenta no appsettings.json
  const appSettings = loadAppSettings();
  return appSettings[key] || undefined;
}

/**
 * Obtém uma variável de ambiente ou lança erro se não encontrada
 */
export function getRequiredEnv(key: string): string {
  const value = getEnv(key);
  if (!value) {
    throw new Error(`Variável de ambiente ausente: ${key}`);
  }
  return value;
}

/**
 * Converte uma variável de ambiente em booleano, aceitando variações comuns.
 * Valores aceitos como verdadeiros: 'true', '1', 'yes', 'on' (case-insensitive).
 */
export function getBooleanEnv(key: string, defaultValue = false): boolean {
  const value = getEnv(key);
  if (value === undefined) {
    return defaultValue;
  }
  const normalized = value.trim().toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }
  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }
  return defaultValue;
}

