import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  draws,
  InsertDraw,
  generatedGames,
  InsertGeneratedGame,
  numberFrequency,
  strategies,
  strategySimulations,
  InsertStrategySimulation,
  userPreferences,
  InsertUserPreference,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Obter ou criar análise de frequência de números
 */
export async function getOrCreateNumberFrequency() {
  const db = await getDb();
  if (!db) return [];

  const frequencies = await db.select().from(numberFrequency);
  
  // Se não existem frequências, criar para todos os 25 números
  if (frequencies.length === 0) {
    for (let i = 1; i <= 25; i++) {
      await db.insert(numberFrequency).values({
        number: i,
        totalOccurrences: 0,
        daysAbsent: 0,
      });
    }
    return await db.select().from(numberFrequency);
  }
  
  return frequencies;
}

/**
 * Atualizar frequência de números após novo sorteio
 */
export async function updateNumberFrequency(drawNumbers: number[], concursoNumber: number) {
  const db = await getDb();
  if (!db) return;

  // Atualizar números que saíram
  for (const num of drawNumbers) {
    await db.update(numberFrequency)
      .set({
        totalOccurrences: sql`totalOccurrences + 1`,
        lastDrawNumber: concursoNumber,
        daysAbsent: 0,
      })
      .where(eq(numberFrequency.number, num));
  }

  // Atualizar números que não saíram (aumentar daysAbsent)
  const allNumbers = Array.from({ length: 25 }, (_, i) => i + 1);
  const absentNumbers = allNumbers.filter(n => !drawNumbers.includes(n));
  
  for (const num of absentNumbers) {
    await db.update(numberFrequency)
      .set({
        daysAbsent: sql`daysAbsent + 1`,
      })
      .where(eq(numberFrequency.number, num));
  }
}

/**
 * Obter todas as estratégias
 */
export async function getAllStrategies() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(strategies);
}

/**
 * Obter estratégia por ID
 */
export async function getStrategyById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(strategies).where(eq(strategies.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

/**
 * Obter todos os sorteios
 */
export async function getAllDraws() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(draws).orderBy(draws.concursoNumber);
}

/**
 * Obter sorteio por número de concurso
 */
export async function getDrawByConcursoNumber(concursoNumber: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(draws).where(eq(draws.concursoNumber, concursoNumber)).limit(1);
  return result.length > 0 ? result[0] : null;
}

/**
 * Inserir novo sorteio
 */
export async function insertDraw(draw: InsertDraw) {
  const db = await getDb();
  if (!db) return null;
  await db.insert(draws).values(draw);
  return await getDrawByConcursoNumber(draw.concursoNumber);
}

/**
 * Obter jogos gerados por usuário
 */
export async function getUserGeneratedGames(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(generatedGames).where(eq(generatedGames.userId, userId));
}

/**
 * Inserir jogo gerado
 */
export async function insertGeneratedGame(game: InsertGeneratedGame) {
  const db = await getDb();
  if (!db) return null;
  await db.insert(generatedGames).values(game);
  return game;
}

/**
 * Obter simulações de estratégia
 */
export async function getStrategySimulations(strategyId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(strategySimulations).where(eq(strategySimulations.strategyId, strategyId));
}

/**
 * Inserir simulação de estratégia
 */
export async function insertStrategySimulation(simulation: InsertStrategySimulation) {
  const db = await getDb();
  if (!db) return null;
  await db.insert(strategySimulations).values(simulation);
  return simulation;
}

/**
 * Obter preferências do usuário
 */
export async function getUserPreferences(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

/**
 * Atualizar ou criar preferências do usuário
 */
export async function upsertUserPreferences(userId: number, prefs: Partial<InsertUserPreference>) {
  const db = await getDb();
  if (!db) return null;
  
  const existing = await getUserPreferences(userId);
  if (existing) {
    await db.update(userPreferences)
      .set(prefs)
      .where(eq(userPreferences.userId, userId));
  } else {
    await db.insert(userPreferences).values({
      userId,
      ...prefs,
    });
  }
  
  return await getUserPreferences(userId);
}
