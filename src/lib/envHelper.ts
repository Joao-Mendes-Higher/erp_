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
      } else {
        console.log('[EnvHelper] Nenhuma variável appsettings encontrada. Usando process.env diretamente.');
      }
      appSettingsCache = {};
      return appSettingsCache;
    }

    // Tenta decodificar base64 primeiro
    let jsonString: string;
    try {
      jsonString = Buffer.from(appSettingsRaw, 'base64').toString('utf-8');
    } catch {
      // Se não for base64, assume que já é JSON string
      jsonString = appSettingsRaw;
    }

    appSettingsCache = JSON.parse(jsonString);
    return appSettingsCache || {};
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

