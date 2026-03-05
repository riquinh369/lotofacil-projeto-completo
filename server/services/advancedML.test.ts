import { describe, it, expect, beforeAll } from "vitest";
import {
  calculateBayesianProbabilities,
  calculateMarkovChains,
  detectAnomalies,
  clusterCycles,
  ensembleVoting,
  detectSeasonality,
  predictMultiStep,
  calculateAdvancedCombinedScore,
} from "./advancedMLService";

describe("Advanced ML Service", () => {
  describe("Bayesian Probabilities", () => {
    it("should calculate Bayesian probabilities for numbers", async () => {
      const probs = await calculateBayesianProbabilities(50);
      expect(probs).toBeDefined();
      expect(Array.isArray(probs)).toBe(true);
      if (probs.length > 0) {
        expect(probs[0]).toHaveProperty("number");
        expect(probs[0]).toHaveProperty("posteriorProbability");
        expect(probs[0]).toHaveProperty("confidence");
      }
    });

    it("should return probabilities sorted by posterior probability", async () => {
      const probs = await calculateBayesianProbabilities(50);
      if (probs.length > 1) {
        expect(probs[0].posteriorProbability).toBeGreaterThanOrEqual(probs[1].posteriorProbability);
      }
    });
  });

  describe("Markov Chains", () => {
    it("should calculate Markov transitions", async () => {
      const transitions = await calculateMarkovChains(50);
      expect(transitions).toBeDefined();
      expect(Array.isArray(transitions)).toBe(true);
      if (transitions.length > 0) {
        expect(transitions[0]).toHaveProperty("fromNumber");
        expect(transitions[0]).toHaveProperty("toNumber");
        expect(transitions[0]).toHaveProperty("probability");
      }
    });

    it("should have valid transition probabilities", async () => {
      const transitions = await calculateMarkovChains(50);
      transitions.forEach((t) => {
        expect(t.probability).toBeGreaterThanOrEqual(0);
        expect(t.probability).toBeLessThanOrEqual(1);
      });
    });
  });

  describe("Anomaly Detection", () => {
    it("should detect anomalies in draws", async () => {
      const anomalies = await detectAnomalies(50);
      expect(anomalies).toBeDefined();
      expect(Array.isArray(anomalies)).toBe(true);
      if (anomalies.length > 0) {
        expect(anomalies[0]).toHaveProperty("anomalyScore");
        expect(anomalies[0]).toHaveProperty("isAnomaly");
        expect(anomalies[0]).toHaveProperty("reason");
      }
    });

    it("should have valid anomaly scores", async () => {
      const anomalies = await detectAnomalies(50);
      anomalies.forEach((a) => {
        expect(a.anomalyScore).toBeGreaterThanOrEqual(0);
        expect(a.anomalyScore).toBeLessThanOrEqual(1);
        expect(typeof a.isAnomaly).toBe("boolean");
      });
    });
  });

  describe("Cycle Clustering", () => {
    it("should cluster cycles", async () => {
      const cycles = await clusterCycles(100);
      expect(cycles).toBeDefined();
      expect(Array.isArray(cycles)).toBe(true);
      if (cycles.length > 0) {
        expect(cycles[0]).toHaveProperty("cycleType");
        expect(cycles[0]).toHaveProperty("duration");
        expect(cycles[0]).toHaveProperty("confidence");
      }
    });

    it("should identify valid cycle types", async () => {
      const cycles = await clusterCycles(100);
      const validTypes = ["quente", "frio", "neutro"];
      cycles.forEach((c) => {
        expect(validTypes).toContain(c.cycleType);
      });
    });
  });

  describe("Ensemble Voting", () => {
    it("should perform ensemble voting", async () => {
      const votes = await ensembleVoting(50);
      expect(votes).toBeDefined();
      expect(Array.isArray(votes)).toBe(true);
      if (votes.length > 0) {
        expect(votes[0]).toHaveProperty("number");
        expect(votes[0]).toHaveProperty("votes");
        expect(votes[0]).toHaveProperty("confidence");
      }
    });

    it("should have valid ensemble metrics", async () => {
      const votes = await ensembleVoting(50);
      votes.forEach((v) => {
        expect(v.votes).toBeGreaterThanOrEqual(0);
        expect(v.votes).toBeLessThanOrEqual(3); // 3 modelos
        expect(v.confidence).toBeGreaterThanOrEqual(0);
        expect(v.confidence).toBeLessThanOrEqual(1);
      });
    });
  });

  describe("Seasonality Detection", () => {
    it("should detect seasonality patterns", async () => {
      const patterns = await detectSeasonality(200);
      expect(patterns).toBeDefined();
      expect(Array.isArray(patterns)).toBe(true);
      if (patterns.length > 0) {
        expect(patterns[0]).toHaveProperty("month");
        expect(patterns[0]).toHaveProperty("dayOfWeek");
        expect(patterns[0]).toHaveProperty("confidence");
      }
    });

    it("should have valid month and day values", async () => {
      const patterns = await detectSeasonality(200);
      patterns.forEach((p) => {
        expect(p.month).toBeGreaterThanOrEqual(1);
        expect(p.month).toBeLessThanOrEqual(12);
        expect(p.dayOfWeek).toBeGreaterThanOrEqual(0);
        expect(p.dayOfWeek).toBeLessThanOrEqual(6);
      });
    });
  });

  describe("Multi-Step Prediction", () => {
    it("should predict multiple steps ahead", async () => {
      const predictions = await predictMultiStep(5, 50);
      expect(predictions).toBeDefined();
      expect(Array.isArray(predictions)).toBe(true);
      expect(predictions.length).toBe(5);
    });

    it("should have valid prediction structure", async () => {
      const predictions = await predictMultiStep(5, 50);
      predictions.forEach((p, idx) => {
        expect(p.step).toBe(idx + 1);
        expect(Array.isArray(p.predictedNumbers)).toBe(true);
        expect(p.confidence).toBeGreaterThanOrEqual(0);
        expect(p.confidence).toBeLessThanOrEqual(1);
      });
    });

    it("should have decreasing confidence with steps", async () => {
      const predictions = await predictMultiStep(5, 50);
      for (let i = 1; i < predictions.length; i++) {
        expect(predictions[i].confidence).toBeLessThanOrEqual(predictions[i - 1].confidence);
      }
    });
  });

  describe("Advanced Combined Score", () => {
    it("should calculate advanced combined scores", async () => {
      const scores = await calculateAdvancedCombinedScore(50);
      expect(scores).toBeDefined();
      expect(Array.isArray(scores)).toBe(true);
      if (scores.length > 0) {
        expect(scores[0]).toHaveProperty("number");
        expect(scores[0]).toHaveProperty("finalScore");
        expect(scores[0]).toHaveProperty("confidence");
      }
    });

    it("should have valid score components", async () => {
      const scores = await calculateAdvancedCombinedScore(50);
      scores.forEach((s) => {
        expect(s.bayesianScore).toBeGreaterThanOrEqual(0);
        expect(s.markovScore).toBeGreaterThanOrEqual(0);
        expect(s.ensembleScore).toBeGreaterThanOrEqual(0);
        expect(s.seasonalityScore).toBeGreaterThanOrEqual(0);
        expect(s.finalScore).toBeGreaterThanOrEqual(0);
      });
    });

    it("should be sorted by final score", async () => {
      const scores = await calculateAdvancedCombinedScore(50);
      if (scores.length > 1) {
        expect(scores[0].finalScore).toBeGreaterThanOrEqual(scores[1].finalScore);
      }
    });
  });

  describe("Integration Tests", () => {
    it("should handle empty results gracefully", async () => {
      const probs = await calculateBayesianProbabilities(0);
      expect(Array.isArray(probs)).toBe(true);

      const transitions = await calculateMarkovChains(0);
      expect(Array.isArray(transitions)).toBe(true);

      const anomalies = await detectAnomalies(0);
      expect(Array.isArray(anomalies)).toBe(true);
    });

    it("should all return consistent number ranges", async () => {
      const scores = await calculateAdvancedCombinedScore(50);
      scores.forEach((s) => {
        expect(s.number).toBeGreaterThanOrEqual(1);
        expect(s.number).toBeLessThanOrEqual(25);
      });
    });
  });
});
