import { Request, Response, NextFunction } from "express";

/**
 * Rate Limiter para API de Previsão
 * Implementa limite de 100 requisições/hora por IP
 */

interface RateLimitStore {
  [ip: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

// Configurações
const REQUESTS_PER_HOUR = 100;
const HOUR_IN_MS = 60 * 60 * 1000;

/**
 * Middleware de rate limiting
 */
export function rateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();

  // Inicializar ou resetar contador se necessário
  if (!store[ip]) {
    store[ip] = {
      count: 0,
      resetTime: now + HOUR_IN_MS,
    };
  }

  const record = store[ip];

  // Resetar se passou a hora
  if (now > record.resetTime) {
    record.count = 0;
    record.resetTime = now + HOUR_IN_MS;
  }

  // Incrementar contador
  record.count++;

  // Calcular tempo restante até reset
  const timeUntilReset = Math.ceil((record.resetTime - now) / 1000);
  const remainingRequests = Math.max(0, REQUESTS_PER_HOUR - record.count);

  // Adicionar headers de rate limit
  res.setHeader("X-RateLimit-Limit", REQUESTS_PER_HOUR.toString());
  res.setHeader("X-RateLimit-Remaining", remainingRequests.toString());
  res.setHeader("X-RateLimit-Reset", record.resetTime.toString());
  res.setHeader("X-RateLimit-Reset-After", timeUntilReset.toString());

  // Verificar se limite foi excedido
  if (record.count > REQUESTS_PER_HOUR) {
    res.status(429).json({
      error: "Too Many Requests",
      message: `Limite de ${REQUESTS_PER_HOUR} requisições por hora excedido`,
      retryAfter: timeUntilReset,
      resetTime: new Date(record.resetTime).toISOString(),
    });
    return;
  }

  next();
}

/**
 * Rate limiter com quotas por usuário (para usuários autenticados)
 */
export function userRateLimiter(req: Request, res: Response, next: NextFunction) {
  const userId = (req as any).user?.id || (req.ip || "anonymous");
  const now = Date.now();

  // Quotas diferentes por tipo de usuário
  const quotas: Record<string, { limit: number; window: number }> = {
    admin: { limit: 1000, window: HOUR_IN_MS },
    premium: { limit: 500, window: HOUR_IN_MS },
    user: { limit: 100, window: HOUR_IN_MS },
    anonymous: { limit: 20, window: HOUR_IN_MS },
  };

  const userType = (req as any).user?.role === "admin" ? "admin" : "user";
  const quota = quotas[userType];

  // Inicializar ou resetar contador
  if (!store[userId]) {
    store[userId] = {
      count: 0,
      resetTime: now + quota.window,
    };
  }

  const record = store[userId];

  // Resetar se passou a janela
  if (now > record.resetTime) {
    record.count = 0;
    record.resetTime = now + quota.window;
  }

  // Incrementar contador
  record.count++;

  // Calcular tempo restante
  const timeUntilReset = Math.ceil((record.resetTime - now) / 1000);
  const remainingRequests = Math.max(0, quota.limit - record.count);

  // Adicionar headers
  res.setHeader("X-RateLimit-Limit", quota.limit.toString());
  res.setHeader("X-RateLimit-Remaining", remainingRequests.toString());
  res.setHeader("X-RateLimit-Reset", record.resetTime.toString());
  res.setHeader("X-RateLimit-Reset-After", timeUntilReset.toString());
  res.setHeader("X-RateLimit-User-Type", userType);

  // Verificar limite
  if (record.count > quota.limit) {
    res.status(429).json({
      error: "Too Many Requests",
      message: `Limite de ${quota.limit} requisições por hora excedido para usuários ${userType}`,
      retryAfter: timeUntilReset,
      resetTime: new Date(record.resetTime).toISOString(),
      userType,
    });
    return;
  }

  next();
}

/**
 * Limpar registros antigos do store (executar periodicamente)
 */
export function cleanupOldRecords() {
  const now = Date.now();
  const maxAge = 2 * HOUR_IN_MS; // Manter registros de até 2 horas

  Object.keys(store).forEach((key) => {
    if (now - store[key].resetTime > maxAge) {
      delete store[key];
    }
  });
}

// Limpar registros a cada 30 minutos
setInterval(cleanupOldRecords, 30 * 60 * 1000);

/**
 * Obter estatísticas de uso
 */
export function getUsageStats() {
  const stats = {
    totalIPs: Object.keys(store).length,
    totalRequests: 0,
    averageRequestsPerIP: 0,
    topUsers: [] as Array<{ ip: string; count: number; remaining: number }>,
  };

  Object.entries(store).forEach(([ip, record]) => {
    stats.totalRequests += record.count;
    stats.topUsers.push({
      ip,
      count: record.count,
      remaining: Math.max(0, REQUESTS_PER_HOUR - record.count),
    });
  });

  stats.averageRequestsPerIP = stats.totalRequests / stats.totalIPs || 0;
  stats.topUsers.sort((a, b) => b.count - a.count).slice(0, 10);

  return stats;
}

/**
 * Reset manual de limite para um IP (admin only)
 */
export function resetIPLimit(ip: string) {
  if (store[ip]) {
    store[ip].count = 0;
    store[ip].resetTime = Date.now() + HOUR_IN_MS;
    return true;
  }
  return false;
}
