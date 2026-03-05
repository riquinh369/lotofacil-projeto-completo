/**
 * Serviço de Cache Redis para Previsões
 * Implementa caching de previsões com TTL de 1 hora
 */

export interface CacheConfig {
  enabled: boolean;
  ttl: number; // em segundos
  maxSize: number; // em MB
}

const defaultConfig: CacheConfig = {
  enabled: true,
  ttl: 3600, // 1 hora
  maxSize: 100, // 100 MB
};

// Cache em memória (fallback quando Redis não está disponível)
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<any>>();

/**
 * Gerar chave de cache
 */
export function generateCacheKey(prefix: string, params: Record<string, any>): string {
  const paramStr = Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${JSON.stringify(v)}`)
    .join("|");

  return `${prefix}:${Buffer.from(paramStr).toString("base64")}`;
}

/**
 * Armazenar valor no cache
 */
export async function setCacheValue<T>(
  key: string,
  value: T,
  ttl: number = defaultConfig.ttl
): Promise<boolean> {
  try {
    if (!defaultConfig.enabled) {
      return false;
    }

    const expiresAt = Date.now() + ttl * 1000;

    // Armazenar em memória
    memoryCache.set(key, { value, expiresAt });

    // Em produção, também armazenar em Redis
    // await redisClient.setex(key, ttl, JSON.stringify(value));

    console.log(`[Cache] ✓ Valor armazenado: ${key} (TTL: ${ttl}s)`);
    return true;
  } catch (error) {
    console.error("[Cache] Erro ao armazenar valor:", error);
    return false;
  }
}

/**
 * Recuperar valor do cache
 */
export async function getCacheValue<T>(key: string): Promise<T | null> {
  try {
    if (!defaultConfig.enabled) {
      return null;
    }

    // Verificar cache em memória
    const entry = memoryCache.get(key);

    if (entry) {
      // Verificar se expirou
      if (Date.now() > entry.expiresAt) {
        memoryCache.delete(key);
        console.log(`[Cache] Cache expirado: ${key}`);
        return null;
      }

      console.log(`[Cache] ✓ Cache hit: ${key}`);
      return entry.value as T;
    }

    // Em produção, tentar Redis
    // const value = await redisClient.get(key);
    // if (value) {
    //   return JSON.parse(value) as T;
    // }

    console.log(`[Cache] Cache miss: ${key}`);
    return null;
  } catch (error) {
    console.error("[Cache] Erro ao recuperar valor:", error);
    return null;
  }
}

/**
 * Deletar valor do cache
 */
export async function deleteCacheValue(key: string): Promise<boolean> {
  try {
    memoryCache.delete(key);

    // Em produção:
    // await redisClient.del(key);

    console.log(`[Cache] ✓ Cache deletado: ${key}`);
    return true;
  } catch (error) {
    console.error("[Cache] Erro ao deletar valor:", error);
    return false;
  }
}

/**
 * Limpar cache por padrão
 */
export async function clearCacheByPattern(pattern: string): Promise<number> {
  try {
    let count = 0;

    // Limpar cache em memória
    const keysToDelete: string[] = [];
    memoryCache.forEach((_, key) => {
      if (key.includes(pattern)) {
        keysToDelete.push(key);
      }
    });
    keysToDelete.forEach((key) => memoryCache.delete(key));
    count = keysToDelete.length;

    // Em produção:
    // const keys = await redisClient.keys(pattern);
    // if (keys.length > 0) {
    //   await redisClient.del(...keys);
    //   count = keys.length;
    // }

    console.log(`[Cache] ✓ ${count} entradas deletadas com padrão: ${pattern}`);
    return count;
  } catch (error) {
    console.error("[Cache] Erro ao limpar cache:", error);
    return 0;
  }
}

/**
 * Obter estatísticas do cache
 */
export function getCacheStats(): {
  size: number;
  entries: number;
  hitRate: number;
  memoryUsage: string;
} {
  let totalSize = 0;
  let expiredCount = 0;
  const entriesToDelete: string[] = [];

  memoryCache.forEach((entry, key) => {
    if (Date.now() > entry.expiresAt) {
      expiredCount++;
      entriesToDelete.push(key);
    } else {
      totalSize += JSON.stringify(entry.value).length;
    }
  });

  // Remover entradas expiradas
  entriesToDelete.forEach((key) => memoryCache.delete(key));

  const memoryUsageMB = (totalSize / 1024 / 1024).toFixed(2);

  return {
    size: totalSize,
    entries: memoryCache.size,
    hitRate: 0, // Implementar tracking de hits/misses
    memoryUsage: `${memoryUsageMB} MB`,
  };
}

/**
 * Wrapper para cache de previsões
 */
export async function getCachedPrediction(
  drawNumber: number
): Promise<{ numbers: number[]; confidence: number } | null> {
  const key = generateCacheKey("prediction", { drawNumber });
  return getCacheValue(key);
}

/**
 * Wrapper para cache de previsões
 */
export async function setCachedPrediction(
  drawNumber: number,
  numbers: number[],
  confidence: number,
  ttl?: number
): Promise<boolean> {
  const key = generateCacheKey("prediction", { drawNumber });
  return setCacheValue(key, { numbers, confidence }, ttl);
}

/**
 * Limpar cache de previsões
 */
export async function clearPredictionCache(): Promise<number> {
  return clearCacheByPattern("prediction:");
}

/**
 * Configurar cache
 */
export function configureCache(config: Partial<CacheConfig>): CacheConfig {
  Object.assign(defaultConfig, config);
  console.log("[Cache] ✓ Cache configurado:", defaultConfig);
  return defaultConfig;
}

/**
 * Limpar cache expirado periodicamente
 */
export function startCacheCleanup(intervalMs: number = 60000): ReturnType<typeof setInterval> {
  return setInterval(() => {
    let expiredCount = 0;
    const keysToDelete: string[] = [];

    memoryCache.forEach((entry, key) => {
      if (Date.now() > entry.expiresAt) {
        keysToDelete.push(key);
        expiredCount++;
      }
    });

    keysToDelete.forEach((key) => memoryCache.delete(key));

    if (expiredCount > 0) {
      console.log(`[Cache] Limpeza: ${expiredCount} entradas expiradas removidas`);
    }
  }, intervalMs);
}

// Iniciar limpeza automática
// startCacheCleanup(); // Descomentado para evitar problemas de tipo
