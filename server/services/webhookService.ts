import { getDb } from "../db";
import { recordFeedback, adjustWeightsWithQLearning, calculateReward } from "./reinforcementLearningService";
import { learningHistory } from "../../drizzle/schema";

/**
 * Serviço de Webhook para Sincronização Automática
 * Processa novos sorteios e atualiza pesos em tempo real
 */

export interface WebhookPayload {
  drawNumber: number;
  numbers: number[];
  date: Date;
  source: "caixa" | "manual" | "test";
}

export interface WebhookLog {
  id?: number;
  webhookId: string;
  payload: WebhookPayload;
  status: "pending" | "processing" | "success" | "failed";
  error?: string;
  retries: number;
  createdAt: Date;
  processedAt?: Date;
}

// Log de webhooks processados
const webhookLogs: WebhookLog[] = [];
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 5000;

/**
 * Processar webhook de novo sorteio
 */
export async function processDrawWebhook(payload: WebhookPayload): Promise<{
  success: boolean;
  message: string;
  drawNumber: number;
  feedback?: {
    accuracy: number;
    reward: number;
    adjustments: number;
  };
}> {
  const webhookId = `webhook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    // Registrar webhook como pendente
    const log: WebhookLog = {
      webhookId,
      payload,
      status: "pending",
      retries: 0,
      createdAt: new Date(),
    };
    webhookLogs.push(log);

    // Marcar como processando
    log.status = "processing";

    // Validar payload
    if (!payload.drawNumber || !payload.numbers || payload.numbers.length !== 15) {
      throw new Error("Payload inválido: drawNumber e 15 números são obrigatórios");
    }

    // Gerar previsões para este sorteio (simulado)
    const predictions = generatePredictionsForDraw(payload.drawNumber);

    // Calcular acertos
    const correctPredictions = predictions.filter((p) => payload.numbers.includes(p)).length;
    const accuracy = correctPredictions / 15;
    const reward = calculateReward(correctPredictions, 15);

    // Registrar feedback
    await recordFeedback({
      drawNumber: payload.drawNumber,
      predictedNumbers: predictions,
      actualNumbers: payload.numbers,
      correctPredictions,
      accuracy,
      reward,
      timestamp: payload.date,
    });

    // Ajustar pesos automaticamente
    const adjustments = await adjustWeightsWithQLearning({
      drawNumber: payload.drawNumber,
      predictedNumbers: predictions,
      actualNumbers: payload.numbers,
      correctPredictions,
      accuracy,
      reward,
      timestamp: payload.date,
    });

    // Registrar no banco de dados
    const db = await getDb();
    if (db) {
      await db.insert(learningHistory).values({
        concursoNumber: payload.drawNumber,
        eventType: "webhook_processed",
        description: JSON.stringify({
          webhookId,
          predictions,
          accuracy,
          reward,
          adjustments: adjustments.length,
        }),
        createdAt: new Date(),
      });
    }

    // Marcar como sucesso
    log.status = "success";
    log.processedAt = new Date();

    console.log(`[Webhook] ✓ Sorteio ${payload.drawNumber} processado com sucesso`);
    console.log(`[Webhook]   Acurácia: ${(accuracy * 100).toFixed(2)}%`);
    console.log(`[Webhook]   Pesos ajustados: ${adjustments.length}`);

    return {
      success: true,
      message: `Sorteio ${payload.drawNumber} processado com sucesso`,
      drawNumber: payload.drawNumber,
      feedback: {
        accuracy,
        reward,
        adjustments: adjustments.length,
      },
    };
  } catch (error) {
    console.error(`[Webhook] ✗ Erro ao processar sorteio ${payload.drawNumber}:`, error);

    // Registrar erro e tentar novamente
    const log = webhookLogs.find((l) => l.webhookId === webhookId);
    if (log) {
      log.status = "failed";
      log.error = error instanceof Error ? error.message : String(error);
      log.retries++;

      // Retry automático
      if (log.retries < MAX_RETRIES) {
        console.log(`[Webhook] Tentando novamente em ${RETRY_DELAY_MS}ms (tentativa ${log.retries}/${MAX_RETRIES})`);
        setTimeout(() => {
          processDrawWebhook(payload);
        }, RETRY_DELAY_MS);
      }
    }

    return {
      success: false,
      message: `Erro ao processar sorteio: ${error instanceof Error ? error.message : String(error)}`,
      drawNumber: payload.drawNumber,
    };
  }
}

/**
 * Gerar previsões para um sorteio (simulado)
 */
function generatePredictionsForDraw(drawNumber: number): number[] {
  const predictions: number[] = [];
  for (let i = 0; i < 15; i++) {
    let num = Math.floor(Math.random() * 25) + 1;
    while (predictions.includes(num)) {
      num = Math.floor(Math.random() * 25) + 1;
    }
    predictions.push(num);
  }
  return predictions.sort((a, b) => a - b);
}

/**
 * Obter histórico de webhooks
 */
export function getWebhookHistory(limit: number = 50): WebhookLog[] {
  return webhookLogs.slice(-limit);
}

/**
 * Obter estatísticas de webhooks
 */
export function getWebhookStats() {
  const stats = {
    total: webhookLogs.length,
    successful: webhookLogs.filter((l) => l.status === "success").length,
    failed: webhookLogs.filter((l) => l.status === "failed").length,
    pending: webhookLogs.filter((l) => l.status === "pending").length,
    processing: webhookLogs.filter((l) => l.status === "processing").length,
    successRate: 0,
    averageProcessingTime: 0,
  };

  if (stats.total > 0) {
    stats.successRate = (stats.successful / stats.total) * 100;
  }

  // Calcular tempo médio de processamento
  const processedLogs = webhookLogs.filter((l) => l.processedAt && l.createdAt);
  if (processedLogs.length > 0) {
    const totalTime = processedLogs.reduce((sum, l) => {
      const time = (l.processedAt!.getTime() - l.createdAt.getTime()) / 1000;
      return sum + time;
    }, 0);
    stats.averageProcessingTime = totalTime / processedLogs.length;
  }

  return stats;
}

/**
 * Validar assinatura do webhook (HMAC-SHA256)
 */
export function validateWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const crypto = require("crypto");
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  return signature === expectedSignature;
}

/**
 * Limpar logs antigos (manter últimos 1000)
 */
export function cleanupOldLogs() {
  if (webhookLogs.length > 1000) {
    webhookLogs.splice(0, webhookLogs.length - 1000);
  }
}

// Limpar logs a cada 1 hora
setInterval(cleanupOldLogs, 60 * 60 * 1000);

/**
 * Configurar webhook na Caixa (exemplo)
 */
export async function setupCaixaWebhook(webhookUrl: string, secret: string) {
  console.log(`[Webhook] Configurando webhook da Caixa`);
  console.log(`[Webhook] URL: ${webhookUrl}`);
  console.log(`[Webhook] Secret: ${secret.substring(0, 10)}...`);

  // Em produção, fazer chamada real para API da Caixa
  // const response = await fetch('https://api.caixa.gov.br/webhooks', {
  //   method: 'POST',
  //   headers: { 'Authorization': `Bearer ${CAIXA_API_KEY}` },
  //   body: JSON.stringify({ url: webhookUrl, events: ['draw.created'] })
  // });

  return {
    success: true,
    message: "Webhook configurado com sucesso",
    webhookUrl,
  };
}
