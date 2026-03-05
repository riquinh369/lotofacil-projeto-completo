/**
 * Serviço de Redis em Produção
 * Substitui cache em memória por Redis externo para melhor escalabilidade
 */

import { createClient, RedisClientType } from "redis";

interface RedisConfig {
  url: string;
  password?: string;
  db?: number;
  maxRetries?: number;
  retryDelayMs?: number;
}

const defaultConfig: RedisConfig = {
  url: process.env.REDIS_URL || "redis://localhost:6379",
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DB || "0"),
  maxRetries: 3,
  retryDelayMs: 1000,
};

let redisClient: RedisClientType | null = null;
let isConnected = false;

/**
 * Conectar ao Redis
 */
export async function connectRedis(config: Partial<RedisConfig> = {}): Promise<boolean> {
  if (isConnected && redisClient) {
    console.log("[Redis] Já conectado");
    return true;
  }

  const finalConfig = { ...defaultConfig, ...config };

  try {
    console.log("[Redis] Conectando ao servidor Redis...");

    redisClient = createClient({
      url: finalConfig.url,
      password: finalConfig.password,
      socket: {
        reconnectStrategy: (retries: number) => {
          if (retries > (finalConfig.maxRetries || 3)) {
            console.error("[Redis] Máximo de tentativas de reconexão atingido");
            return new Error("Redis reconnection failed");
          }
          return (retries * (finalConfig.retryDelayMs || 1000));
        },
      },
    });

    redisClient.on("error", (err: any) => {
      console.error("[Redis] Erro:", err);
    });

    redisClient.on("connect", () => {
      console.log("[Redis] ✓ Conectado com sucesso");
      isConnected = true;
    });

    redisClient.on("disconnect", () => {
      console.log("[Redis] Desconectado");
      isConnected = false;
    });

    await redisClient.connect();
    isConnected = true;

    return true;
  } catch (error) {
    console.error("[Redis] Erro ao conectar:", error);
    console.log("[Redis] Usando fallback para cache em memória");
    return false;
  }
}

/**
 * Desconectar do Redis
 */
export async function disconnectRedis(): Promise<void> {
  if (redisClient && isConnected) {
    await redisClient.quit();
    isConnected = false;
    console.log("[Redis] ✓ Desconectado");
  }
}

/**
 * Armazenar valor no Redis
 */
export async function setRedisValue(
  key: string,
  value: any,
  ttlSeconds: number = 3600
): Promise<boolean> {
  if (!redisClient || !isConnected) {
    console.warn("[Redis] Não conectado, operação ignorada");
    return false;
  }

  try {
    const serialized = JSON.stringify(value);
    await redisClient.setEx(key, ttlSeconds, serialized);
    console.log(`[Redis] ✓ Valor armazenado: ${key} (TTL: ${ttlSeconds}s)`);
    return true;
  } catch (error) {
    console.error("[Redis] Erro ao armazenar valor:", error);
    return false;
  }
}

/**
 * Recuperar valor do Redis
 */
export async function getRedisValue<T>(key: string): Promise<T | null> {
  if (!redisClient || !isConnected) {
    console.warn("[Redis] Não conectado, retornando null");
    return null;
  }

  try {
    const value = await redisClient.get(key);

    if (value) {
      console.log(`[Redis] ✓ Cache hit: ${key}`);
      return JSON.parse(value) as T;
    }

    console.log(`[Redis] Cache miss: ${key}`);
    return null;
  } catch (error) {
    console.error("[Redis] Erro ao recuperar valor:", error);
    return null;
  }
}

/**
 * Deletar valor do Redis
 */
export async function deleteRedisValue(key: string): Promise<boolean> {
  if (!redisClient || !isConnected) {
    return false;
  }

  try {
    await redisClient.del(key);
    console.log(`[Redis] ✓ Cache deletado: ${key}`);
    return true;
  } catch (error) {
    console.error("[Redis] Erro ao deletar valor:", error);
    return false;
  }
}

/**
 * Limpar cache por padrão
 */
export async function clearRedisByPattern(pattern: string): Promise<number> {
  if (!redisClient || !isConnected) {
    return 0;
  }

  try {
    const keys = await redisClient.keys(pattern);

    if (keys.length > 0) {
      await redisClient.del(keys);
      console.log(`[Redis] ✓ ${keys.length} entradas deletadas com padrão: ${pattern}`);
      return keys.length;
    }

    return 0;
  } catch (error) {
    console.error("[Redis] Erro ao limpar cache:", error);
    return 0;
  }
}

/**
 * Obter informações do Redis
 */
export async function getRedisInfo(): Promise<{
  connected: boolean;
  memoryUsage: string;
  keysCount: number;
  uptime: string;
} | null> {
  if (!redisClient || !isConnected) {
    return null;
  }

  try {
    const info = await redisClient.info("memory");
    const dbSize = await redisClient.dbSize();

    // Parse memory info
    const memoryMatch = info.match(/used_memory_human:(\S+)/);
    const memoryUsage = memoryMatch ? memoryMatch[1] : "unknown";

    const uptimeMatch = info.match(/uptime_in_seconds:(\d+)/);
    const uptime = uptimeMatch ? `${Math.floor(parseInt(uptimeMatch[1]) / 3600)}h` : "unknown";

    return {
      connected: isConnected,
      memoryUsage,
      keysCount: dbSize,
      uptime,
    };
  } catch (error) {
    console.error("[Redis] Erro ao obter informações:", error);
    return null;
  }
}

/**
 * Wrapper para cache de previsões com Redis
 */
export async function getCachedPredictionRedis(
  drawNumber: number
): Promise<{ numbers: number[]; confidence: number } | null> {
  const key = `prediction:${drawNumber}`;
  return getRedisValue(key);
}

/**
 * Wrapper para cache de previsões com Redis
 */
export async function setCachedPredictionRedis(
  drawNumber: number,
  numbers: number[],
  confidence: number,
  ttl?: number
): Promise<boolean> {
  const key = `prediction:${drawNumber}`;
  return setRedisValue(key, { numbers, confidence }, ttl);
}

/**
 * Verificar saúde do Redis
 */
export async function healthCheckRedis(): Promise<boolean> {
  if (!redisClient || !isConnected) {
    return false;
  }

  try {
    await redisClient.ping();
    return true;
  } catch (error) {
    console.error("[Redis] Health check falhou:", error);
    return false;
  }
}

// Conectar ao Redis na inicialização (se disponível)
if (process.env.NODE_ENV === "production") {
  connectRedis().catch((err) => {
    console.warn("[Redis] Falha na inicialização:", err);
  });
}
