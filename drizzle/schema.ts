import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Tabela de sorteios históricos da Lotofácil
 * Armazena os resultados oficiais de cada concurso
 */
export const draws = mysqlTable("draws", {
  id: int("id").autoincrement().primaryKey(),
  concursoNumber: int("concursoNumber").notNull().unique(),
  drawDate: timestamp("drawDate").notNull(),
  numbers: json("numbers").$type<number[]>().notNull(), // Array de 15 números sorteados
  prizePool: decimal("prizePool", { precision: 15, scale: 2 }),
  accumulatedPrize: decimal("accumulatedPrize", { precision: 15, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Draw = typeof draws.$inferSelect;
export type InsertDraw = typeof draws.$inferInsert;

/**
 * Tabela de análise de frequência de números
 * Atualizada após cada novo sorteio
 */
export const numberFrequency = mysqlTable("numberFrequency", {
  id: int("id").autoincrement().primaryKey(),
  number: int("number").notNull().unique(), // 1-25
  totalOccurrences: int("totalOccurrences").default(0),
  lastDrawNumber: int("lastDrawNumber"), // Último concurso onde saiu
  daysAbsent: int("daysAbsent").default(0), // Quantos concursos sem sair
  frequencyLast7: int("frequencyLast7").default(0),
  frequencyLast15: int("frequencyLast15").default(0),
  frequencyLast30: int("frequencyLast30").default(0),
  combinedScore: decimal("combinedScore", { precision: 10, scale: 4 }).default("0"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NumberFrequency = typeof numberFrequency.$inferSelect;
export type InsertNumberFrequency = typeof numberFrequency.$inferInsert;

/**
 * Tabela de estratégias disponíveis
 * Define as 4 estratégias principais
 */
export const strategies = mysqlTable("strategies", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(), // "Híbrida", "Intermediária", "Completa", "Extra (7 Fixas)"
  description: text("description"),
  // Novos campos para transparência e integração com IA
  mainFocus: varchar("mainFocus", { length: 255 }), // Ex: "Foca em números de alta frequência"
  mainParameters: json("mainParameters").$type<string[]>(), // Ex: ["Últimos 20 sorteios", "X números da moldura"]
  objective: varchar("objective", { length: 255 }), // Ex: "Aumentar chance de acerto de 11 pontos"
  aiStrategyMapping: varchar("aiStrategyMapping", { length: 100 }), // Mapeamento com estratégia interna da IA
  aiConfidence: decimal("aiConfidence", { precision: 5, scale: 2 }).default("0"), // Confiança da IA nesta estratégia (0-100)
  // Campos originais
  fixedNumbers: int("fixedNumbers").notNull(), // 8 ou 7
  variableNumbers: int("variableNumbers").notNull(), // 13
  totalGames: int("totalGames").notNull(), // 32, 56, 112
  cost: decimal("cost", { precision: 10, scale: 2 }).notNull(),
  profile: varchar("profile", { length: 100 }), // "Custo-benefício", "Equilíbrio", "Máxima garantia"
  guarantees: json("guarantees").$type<Record<string, string>>().notNull(), // Garantias por cenário
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Strategy = typeof strategies.$inferSelect;
export type InsertStrategy = typeof strategies.$inferInsert;

/**
 * Tabela de simulações de estratégias
 * Armazena resultados de simulações contra dados históricos
 */
export const strategySimulations = mysqlTable("strategySimulations", {
  id: int("id").autoincrement().primaryKey(),
  strategyId: int("strategyId").notNull(),
  simulationDate: timestamp("simulationDate").defaultNow(),
  totalDrawsTested: int("totalDrawsTested").notNull(),
  totalMatches15: int("totalMatches15").default(0),
  totalMatches14: int("totalMatches14").default(0),
  totalMatches13: int("totalMatches13").default(0),
  totalMatches12: int("totalMatches12").default(0),
  hitRate: decimal("hitRate", { precision: 5, scale: 2 }), // Percentual de acertos
  averageReturn: decimal("averageReturn", { precision: 10, scale: 2 }), // ROI médio
  bestResult: int("bestResult"), // Melhor acerto (15, 14, 13, 12)
  worstResult: int("worstResult"), // Pior acerto
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StrategySimulation = typeof strategySimulations.$inferSelect;
export type InsertStrategySimulation = typeof strategySimulations.$inferInsert;

/**
 * Tabela de jogos gerados pelo usuário
 * Armazena cada jogo criado pelo aplicativo
 */
export const generatedGames = mysqlTable("generatedGames", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  strategyId: int("strategyId").notNull(),
  gameNumber: int("gameNumber").notNull(), // Qual jogo da sequência (1, 2, 3, etc)
  numbers: json("numbers").$type<number[]>().notNull(), // Array de 15 números
  fixedNumbers: json("fixedNumbers").$type<number[]>().notNull(), // Números fixos utilizados
  variableNumbers: json("variableNumbers").$type<number[]>().notNull(), // Números variáveis
  pairCount: int("pairCount").notNull(), // Quantidade de pares
  oddCount: int("oddCount").notNull(), // Quantidade de ímpares
  sum: int("sum").notNull(), // Soma total das dezenas
  positionDistribution: json("positionDistribution").$type<Record<string, number>>(), // Distribuição por faixa
  generatedAt: timestamp("generatedAt").defaultNow().notNull(),
  result: mysqlEnum("result", ["pending", "won", "lost"]).default("pending"),
  matchedNumbers: int("matchedNumbers"), // Quantos números acertou (quando result != pending)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type GeneratedGame = typeof generatedGames.$inferSelect;
export type InsertGeneratedGame = typeof generatedGames.$inferInsert;

/**
 * Tabela de análise de ciclos
 * Identifica padrões de início e fim de ciclos
 */
export const cycleAnalysis = mysqlTable("cycleAnalysis", {
  id: int("id").autoincrement().primaryKey(),
  concursoNumber: int("concursoNumber").notNull().unique(),
  newNumbers: int("newNumbers").notNull(), // Números que não saíram no concurso anterior
  repeatedNumbers: int("repeatedNumbers").notNull(), // Números que repetiram
  cyclePhase: mysqlEnum("cyclePhase", ["start", "middle", "end"]).notNull(),
  recommendation: text("recommendation"), // Recomendação de estratégia
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CycleAnalysis = typeof cycleAnalysis.$inferSelect;
export type InsertCycleAnalysis = typeof cycleAnalysis.$inferInsert;

/**
 * Tabela de histórico de recalibrações
 * Rastreia quando as estratégias foram recalibradas
 */
export const recalibrationHistory = mysqlTable("recalibrationHistory", {
  id: int("id").autoincrement().primaryKey(),
  concursoNumber: int("concursoNumber").notNull(),
  recalibrationDate: timestamp("recalibrationDate").defaultNow(),
  scoreWeights: json("scoreWeights").$type<Record<string, number>>().notNull(), // Pesos do score
  topNumbers: json("topNumbers").$type<number[]>().notNull(), // Top 5 números
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RecalibrationHistory = typeof recalibrationHistory.$inferSelect;
export type InsertRecalibrationHistory = typeof recalibrationHistory.$inferInsert;

/**
 * Tabela de configurações do usuário
 * Preferências e histórico de escolhas
 */
export const userPreferences = mysqlTable("userPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  preferredStrategy: int("preferredStrategy"), // ID da estratégia preferida
  autoMode: boolean("autoMode").default(true), // Modo automático ou manual
  notifyNewDraw: boolean("notifyNewDraw").default(true),
  lastUpdatedAt: timestamp("lastUpdatedAt").defaultNow().onUpdateNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserPreference = typeof userPreferences.$inferSelect;
export type InsertUserPreference = typeof userPreferences.$inferInsert;

/**
 * ========== TABELAS DE APRENDIZAGEM INFINITA ("CÉREBRO") ==========
 * Base de dados secundária que armazena padrões, insights e evolução do sistema
 * Permite que o aplicativo aprenda continuamente com cada simulação e sorteio real
 */

/**
 * Tabela de padrões descobertos
 * Armazena padrões recorrentes identificados pelo motor de ML
 */
export const discoveredPatterns = mysqlTable("discoveredPatterns", {
  id: int("id").autoincrement().primaryKey(),
  patternType: varchar("patternType", { length: 100 }).notNull(), // "número_repetição", "ciclo_início", "anomalia", etc
  description: text("description"),
  numbers: json("numbers").$type<number[]>(), // Números envolvidos no padrão
  frequency: int("frequency").default(0), // Quantas vezes foi observado
  confidence: decimal("confidence", { precision: 5, scale: 4 }).notNull(), // 0.0 a 1.0
  lastObserved: int("lastObserved"), // Número do último concurso onde foi observado
  predictiveValue: decimal("predictiveValue", { precision: 5, scale: 4 }).default("0"), // Valor preditivo (0-1)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DiscoveredPattern = typeof discoveredPatterns.$inferSelect;
export type InsertDiscoveredPattern = typeof discoveredPatterns.$inferInsert;

/**
 * Tabela de ajustes de estratégias por simulação
 * Rastreia como as estratégias evoluem com base em simulações
 */
export const strategyAdjustments = mysqlTable("strategyAdjustments", {
  id: int("id").autoincrement().primaryKey(),
  strategyId: int("strategyId").notNull(),
  adjustmentDate: timestamp("adjustmentDate").defaultNow(),
  concursoNumber: int("concursoNumber"),
  previousPerformance: decimal("previousPerformance", { precision: 5, scale: 2 }), // ROI anterior
  newPerformance: decimal("newPerformance", { precision: 5, scale: 2 }), // ROI novo
  adjustmentType: varchar("adjustmentType", { length: 100 }).notNull(), // "score_weight", "fixed_selection", "variable_selection"
  adjustmentDetails: json("adjustmentDetails").$type<Record<string, unknown>>().notNull(),
  improvement: decimal("improvement", { precision: 5, scale: 2 }), // Melhoria percentual
  appliedToGames: int("appliedToGames").default(0), // Quantos jogos foram gerados com este ajuste
  successRate: decimal("successRate", { precision: 5, scale: 2 }).default("0"), // Taxa de sucesso
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StrategyAdjustment = typeof strategyAdjustments.$inferSelect;
export type InsertStrategyAdjustment = typeof strategyAdjustments.$inferInsert;

/**
 * Tabela de métricas de desempenho temporal
 * Rastreia como o desempenho evolui ao longo do tempo
 */
export const performanceMetrics = mysqlTable("performanceMetrics", {
  id: int("id").autoincrement().primaryKey(),
  metricsDate: timestamp("metricsDate").defaultNow(),
  concursoNumber: int("concursoNumber"),
  strategyId: int("strategyId"),
  avgHitRate: decimal("avgHitRate", { precision: 5, scale: 2 }), // Taxa média de acerto
  avgROI: decimal("avgROI", { precision: 10, scale: 2 }), // ROI médio
  volatility: decimal("volatility", { precision: 5, scale: 2 }), // Volatilidade (desvio padrão)
  bestPerformingNumbers: json("bestPerformingNumbers").$type<number[]>(), // Top 5 números
  worstPerformingNumbers: json("worstPerformingNumbers").$type<number[]>(), // Bottom 5 números
  trendDirection: mysqlEnum("trendDirection", ["up", "down", "stable"]).notNull(),
  predictionAccuracy: decimal("predictionAccuracy", { precision: 5, scale: 2 }).default("0"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PerformanceMetric = typeof performanceMetrics.$inferSelect;
export type InsertPerformanceMetric = typeof performanceMetrics.$inferInsert;

/**
 * Tabela de correlações entre números
 * Identifica quais números tendem a sair juntos
 */
export const numberCorrelations = mysqlTable("numberCorrelations", {
  id: int("id").autoincrement().primaryKey(),
  number1: int("number1").notNull(), // 1-25
  number2: int("number2").notNull(), // 1-25
  cooccurrenceCount: int("cooccurrenceCount").default(0), // Quantas vezes saíram juntos
  correlationStrength: decimal("correlationStrength", { precision: 5, scale: 4 }).notNull(), // 0.0 a 1.0
  lastCooccurrence: int("lastCooccurrence"), // Número do último concurso
  predictiveValue: decimal("predictiveValue", { precision: 5, scale: 4 }).default("0"), // Valor preditivo
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type NumberCorrelation = typeof numberCorrelations.$inferSelect;
export type InsertNumberCorrelation = typeof numberCorrelations.$inferInsert;

/**
 * Tabela de insights de ciclos e tendências
 * Armazena insights sobre ciclos e tendências descobertos
 */
export const cycleInsights = mysqlTable("cycleInsights", {
  id: int("id").autoincrement().primaryKey(),
  cycleType: varchar("cycleType", { length: 100 }).notNull(), // "expansion", "contraction", "repetition", "anomaly"
  description: text("description"),
  startConcurso: int("startConcurso"),
  endConcurso: int("endConcurso"),
  duration: int("duration"), // Duração em concursos
  affectedNumbers: json("affectedNumbers").$type<number[]>(), // Números afetados
  confidence: decimal("confidence", { precision: 5, scale: 4 }).notNull(),
  predictedNextPhase: varchar("predictedNextPhase", { length: 100 }),
  accuracy: decimal("accuracy", { precision: 5, scale: 2 }).default("0"), // Precisão da previsão
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CycleInsight = typeof cycleInsights.$inferSelect;
export type InsertCycleInsight = typeof cycleInsights.$inferInsert;

/**
 * Tabela de histórico de aprendizagem
 * Rastreia cada evento de aprendizagem do sistema
 */
export const learningHistory = mysqlTable("learningHistory", {
  id: int("id").autoincrement().primaryKey(),
  learningDate: timestamp("learningDate").defaultNow(),
  concursoNumber: int("concursoNumber"),
  eventType: varchar("eventType", { length: 100 }).notNull(), // "pattern_discovered", "adjustment_applied", "prediction_validated", "anomaly_detected"
  description: text("description"),
  impact: decimal("impact", { precision: 5, scale: 2 }), // Impacto na performance (%)
  dataUsed: int("dataUsed"), // Quantidade de dados usados
  resultValidated: boolean("resultValidated").default(false), // Se o resultado foi validado
  validationDate: timestamp("validationDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LearningHistory = typeof learningHistory.$inferSelect;
export type InsertLearningHistory = typeof learningHistory.$inferInsert;

/**
 * Tabela de modelo de previsão
 * Armazena versões do modelo de ML para rastreamento de evolução
 */
export const predictionModels = mysqlTable("predictionModels", {
  id: int("id").autoincrement().primaryKey(),
  modelVersion: int("modelVersion").notNull().unique(),
  createdDate: timestamp("createdDate").defaultNow(),
  trainingDataPoints: int("trainingDataPoints"), // Quantidade de dados usados no treinamento
  accuracy: decimal("accuracy", { precision: 5, scale: 2 }).notNull(), // Precisão do modelo
  precision: decimal("precision", { precision: 5, scale: 2 }), // Precisão (TP / TP+FP)
  recall: decimal("recall", { precision: 5, scale: 2 }), // Recall (TP / TP+FN)
  f1Score: decimal("f1Score", { precision: 5, scale: 2 }), // F1 Score
  modelParameters: json("modelParameters").$type<Record<string, unknown>>().notNull(),
  isActive: boolean("isActive").default(false),
  performanceOnTestSet: decimal("performanceOnTestSet", { precision: 5, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PredictionModel = typeof predictionModels.$inferSelect;
export type InsertPredictionModel = typeof predictionModels.$inferInsert;

/**
 * Tabela de feedback de usuário
 * Armazena feedback sobre previsões e recomendações
 */
export const userFeedback = mysqlTable("userFeedback", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  predictionId: int("predictionId"),
  feedbackType: varchar("feedbackType", { length: 100 }).notNull(), // "correct", "incorrect", "partial", "useful", "not_useful"
  rating: int("rating"), // 1-5
  notes: text("notes"),
  resultValidated: boolean("resultValidated").default(false),
  concursoNumber: int("concursoNumber"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserFeedback = typeof userFeedback.$inferSelect;
export type InsertUserFeedback = typeof userFeedback.$inferInsert;


/**
 * Tabela de preferências de usuário (atualizada)
 * Armazena estratégia preferida, notificações e configurações
 */
export const userPreferencesExtended = mysqlTable("user_preferences_extended", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  enableNotifications: boolean("enableNotifications").default(true),
  notificationFrequency: mysqlEnum("notificationFrequency", ["immediate", "daily", "weekly"]).default("daily"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPreferenceExtended = typeof userPreferencesExtended.$inferSelect;
export type InsertUserPreferenceExtended = typeof userPreferencesExtended.$inferInsert;

/**
 * Tabela de histórico de jogos gerados
 * Armazena todos os jogos gerados por cada usuário
 */
export const generatedGamesHistoryTable = mysqlTable("generated_games_history", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  strategy: mysqlEnum("strategy", ["hybrid", "intermediate", "complete", "extra"]).notNull(),
  numbers: json("numbers").$type<number[][]>().notNull(), // Array de jogos (cada jogo é um array de 15 números)
  gameCount: int("gameCount").notNull(),
  totalCost: decimal("totalCost", { precision: 10, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type GeneratedGameHistory = typeof generatedGamesHistoryTable.$inferSelect;
export type InsertGeneratedGameHistory = typeof generatedGamesHistoryTable.$inferInsert;

/**
 * Tabela de notificações
 * Armazena notificações de novos sorteios e mudanças nas recomendações
 */
export const notificationsTable = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: mysqlEnum("type", ["new_draw", "strategy_change", "pattern_discovered", "confidence_update"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  data: json("data").$type<Record<string, unknown>>(),
  isRead: boolean("isRead").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notificationsTable.$inferSelect;
export type InsertNotification = typeof notificationsTable.$inferInsert;

/**
 * Tabela de histórico de sincronizações
 * Rastreia quando e quantos sorteios foram sincronizados
 */
export const syncHistoryTable = mysqlTable("sync_history", {
  id: int("id").autoincrement().primaryKey(),
  syncType: mysqlEnum("syncType", ["full", "incremental", "manual"]).notNull(),
  startDraw: int("startDraw"),
  endDraw: int("endDraw"),
  drawsFetched: int("drawsFetched").notNull(),
  drawsSaved: int("drawsSaved").notNull(),
  successRate: decimal("successRate", { precision: 5, scale: 2 }),
  duration: int("duration"), // em segundos
  status: mysqlEnum("status", ["success", "partial", "failed"]).notNull(),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SyncHistory = typeof syncHistoryTable.$inferSelect;
export type InsertSyncHistory = typeof syncHistoryTable.$inferInsert;


/**
 * Tabela de conversas do Cérebro IA
 * Armazena histórico de conversas entre usuário e IA
 */
export const brainConversations = mysqlTable("brainConversations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  conversationId: varchar("conversationId", { length: 100 }).notNull().unique(),
  title: varchar("title", { length: 200 }),
  messageCount: int("messageCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BrainConversation = typeof brainConversations.$inferSelect;
export type InsertBrainConversation = typeof brainConversations.$inferInsert;

/**
 * Tabela de mensagens do Cérebro IA
 * Armazena cada mensagem da conversa (usuário e IA)
 */
export const brainMessages = mysqlTable("brainMessages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: varchar("conversationId", { length: 100 }).notNull(),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  content: text("content").notNull(),
  confidence: decimal("confidence", { precision: 5, scale: 4 }),
  modelVersion: varchar("modelVersion", { length: 50 }).default("1.0"),
  chainOfThought: json("chainOfThought").$type<Record<string, unknown>>(), // Raciocínio da IA
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BrainMessage = typeof brainMessages.$inferSelect;
export type InsertBrainMessage = typeof brainMessages.$inferInsert;

/**
 * Tabela de análises de pensamento da IA
 * Armazena etapas de raciocínio, cálculos e confiança
 */
export const brainThoughtAnalysis = mysqlTable("brainThoughtAnalysis", {
  id: int("id").autoincrement().primaryKey(),
  messageId: int("messageId").notNull(),
  conversationId: varchar("conversationId", { length: 100 }).notNull(),
  step: int("step").notNull(), // Etapa do raciocínio (1, 2, 3...)
  description: varchar("description", { length: 500 }).notNull(),
  calculation: json("calculation").$type<Record<string, unknown>>(), // Cálculos realizados
  confidence: decimal("confidence", { precision: 5, scale: 4 }),
  reasoning: text("reasoning"), // Explicação do raciocínio
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BrainThoughtAnalysis = typeof brainThoughtAnalysis.$inferSelect;
export type InsertBrainThoughtAnalysis = typeof brainThoughtAnalysis.$inferInsert;


/**
 * Tabela de preferências de UI do usuário
 * Armazena tema, layout e preferências de personalização
 */
export const userUIPreferences = mysqlTable("userUIPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  currentTheme: varchar("currentTheme", { length: 100 }).default("dark").notNull(), // dark, light, custom
  customThemeName: varchar("customThemeName", { length: 100 }),
  customThemeData: json("customThemeData").$type<Record<string, unknown>>(), // Dados do tema customizado
  sidebarPosition: mysqlEnum("sidebarPosition", ["left", "right", "hidden"]).default("left"),
  sidebarWidth: varchar("sidebarWidth", { length: 50 }).default("250px"),
  headerHeight: varchar("headerHeight", { length: 50 }).default("60px"),
  footerVisible: boolean("footerVisible").default(true),
  compactMode: boolean("compactMode").default(false),
  animationsEnabled: boolean("animationsEnabled").default(true),
  fontSize: varchar("fontSize", { length: 50 }).default("16px"),
  fontFamily: varchar("fontFamily", { length: 100 }).default("Inter"),
  contrast: varchar("contrast", { length: 50 }).default("normal"), // normal, high, low
  colorBlindMode: varchar("colorBlindMode", { length: 50 }).default("none"), // none, deuteranopia, protanopia, tritanopia
  appliedBy: varchar("appliedBy", { length: 100 }).default("user"), // user, ai
  aiSuggestedThemes: json("aiSuggestedThemes").$type<Array<Record<string, unknown>>>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserUIPreferences = typeof userUIPreferences.$inferSelect;
export type InsertUserUIPreferences = typeof userUIPreferences.$inferInsert;

/**
 * Tabela de histórico de mudanças de tema
 * Rastreia todas as mudanças de tema feitas pelo usuário ou IA
 */
export const uiChangeHistory = mysqlTable("uiChangeHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  changeType: varchar("changeType", { length: 100 }).notNull(), // theme, colors, layout, fonts
  oldValue: json("oldValue").$type<Record<string, unknown>>(),
  newValue: json("newValue").$type<Record<string, unknown>>().notNull(),
  appliedBy: varchar("appliedBy", { length: 100 }).notNull(), // user, ai
  reason: text("reason"), // Por que a mudança foi feita
  reversible: boolean("reversible").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UIChangeHistory = typeof uiChangeHistory.$inferSelect;
export type InsertUIChangeHistory = typeof uiChangeHistory.$inferInsert;
