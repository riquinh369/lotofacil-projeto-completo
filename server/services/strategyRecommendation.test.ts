import { describe, it, expect } from "vitest";

interface StrategyMetrics {
  strategyId: number;
  name: string;
  coverage: number;
  cost: number;
  confidence: number;
  roi: number;
}

/**
 * Lógica de recomendação de estratégia baseada em análise de últimos 10 sorteios
 */
function recommendStrategy(
  patterns: number,
  correlations: number,
  cyclePhase: string,
  volatility: number
): StrategyMetrics {
  // Calcular score de confiança
  const patternScore = Math.min(patterns / 50, 1) * 30; // Máx 30 pontos
  const correlationScore = Math.min(correlations / 150, 1) * 30; // Máx 30 pontos
  const cycleScore = cyclePhase === "expansão" ? 20 : cyclePhase === "contração" ? 15 : 10; // 10-20 pontos
  const volatilityScore = Math.max(20 - volatility * 2, 0); // Menos volatilidade = mais pontos

  const totalConfidence = Math.min(
    (patternScore + correlationScore + cycleScore + volatilityScore) / 100,
    1
  );

  // Lógica de recomendação
  let recommendedStrategy: StrategyMetrics;

  if (volatility > 0.4 && cyclePhase === "expansão") {
    // Alta volatilidade em expansão = Estratégia Completa (máxima cobertura)
    recommendedStrategy = {
      strategyId: 3,
      name: "Estratégia Completa",
      coverage: 1.0,
      cost: 392,
      confidence: totalConfidence,
      roi: 0.85,
    };
  } else if (volatility > 0.3 || patterns > 40) {
    // Volatilidade moderada ou muitos padrões = Estratégia Intermediária
    recommendedStrategy = {
      strategyId: 2,
      name: "Estratégia Intermediária",
      coverage: 0.75,
      cost: 196,
      confidence: totalConfidence,
      roi: 0.65,
    };
  } else if (cyclePhase === "contração" && correlations > 100) {
    // Contração com muitas correlações = Estratégia Extra (perspectiva diferente)
    recommendedStrategy = {
      strategyId: 4,
      name: "Estratégia Extra (7 Fixas)",
      coverage: 0.8,
      cost: 392,
      confidence: totalConfidence,
      roi: 0.6,
    };
  } else {
    // Caso padrão = Estratégia Híbrida (custo-benefício)
    recommendedStrategy = {
      strategyId: 1,
      name: "Estratégia Híbrida",
      coverage: 0.4,
      cost: 112,
      confidence: totalConfidence,
      roi: 0.45,
    };
  }

  return recommendedStrategy;
}

describe("Strategy Recommendation Engine", () => {
  it("recomenda Estratégia Híbrida para condições estáveis", () => {
    const result = recommendStrategy(
      20, // poucos padrões
      80, // poucas correlações
      "estável", // fase estável
      0.2 // baixa volatilidade
    );

    expect(result.strategyId).toBe(1);
    expect(result.name).toBe("Estratégia Híbrida");
    expect(result.cost).toBe(112);
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(1);
  });

  it("recomenda Estratégia Intermediária para volatilidade moderada", () => {
    const result = recommendStrategy(
      35, // padrões moderados
      110, // correlações moderadas
      "expansão",
      0.35 // volatilidade moderada
    );

    expect(result.strategyId).toBe(2);
    expect(result.name).toBe("Estratégia Intermediária");
    expect(result.cost).toBe(196);
    expect(result.coverage).toBe(0.75);
  });

  it("recomenda Estratégia Completa para alta volatilidade em expansão", () => {
    const result = recommendStrategy(
      45, // muitos padrões
      140, // muitas correlações
      "expansão",
      0.45 // alta volatilidade
    );

    expect(result.strategyId).toBe(3);
    expect(result.name).toBe("Estratégia Completa");
    expect(result.cost).toBe(392);
    expect(result.coverage).toBe(1.0);
    expect(result.roi).toBe(0.85);
  });

  it("recomenda Estratégia Extra para contração com muitas correlações", () => {
    const result = recommendStrategy(
      25,
      120, // muitas correlações
      "contração",
      0.25
    );

    expect(result.strategyId).toBe(4);
    expect(result.name).toBe("Estratégia Extra (7 Fixas)");
    expect(result.cost).toBe(392);
  });

  it("calcula confiança baseada em padrões e correlações", () => {
    const lowConfidence = recommendStrategy(5, 20, "estável", 0.1);
    const highConfidence = recommendStrategy(50, 150, "expansão", 0.3);

    expect(highConfidence.confidence).toBeGreaterThan(lowConfidence.confidence);
  });

  it("nunca retorna confiança maior que 1", () => {
    const result = recommendStrategy(100, 200, "expansão", 0.5);
    expect(result.confidence).toBeLessThanOrEqual(1);
  });

  it("retorna ROI apropriado para cada estratégia", () => {
    const hybrid = recommendStrategy(10, 50, "estável", 0.15);
    const intermediate = recommendStrategy(35, 110, "expansão", 0.35);
    const complete = recommendStrategy(45, 140, "expansão", 0.45);

    expect(hybrid.roi).toBeLessThan(intermediate.roi);
    expect(intermediate.roi).toBeLessThan(complete.roi);
  });
});
