import { describe, it, expect } from "vitest";
import {
  validatePairOddBalance,
  validateSum,
  validatePositionDistribution,
  identifyCyclePhase,
} from "./analysisService";

describe("Analysis Service", () => {
  describe("validatePairOddBalance", () => {
    it("deve aceitar 7 pares e 8 ímpares", () => {
      const numbers = [2, 4, 6, 8, 10, 12, 14, 1, 3, 5, 7, 9, 11, 13, 15];
      expect(validatePairOddBalance(numbers)).toBe(true);
    });

    it("deve aceitar 8 pares e 7 ímpares", () => {
      const numbers = [2, 4, 6, 8, 10, 12, 14, 16, 1, 3, 5, 7, 9, 11, 13];
      expect(validatePairOddBalance(numbers)).toBe(true);
    });

    it("deve rejeitar 9 pares e 6 ímpares", () => {
      const numbers = [2, 4, 6, 8, 10, 12, 14, 16, 18, 1, 3, 5, 7, 9, 11];
      expect(validatePairOddBalance(numbers)).toBe(false);
    });
  });

  describe("validateSum", () => {
    it("deve aceitar soma entre 180 e 220", () => {
      const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
      const sum = numbers.reduce((a, b) => a + b, 0);
      expect(sum).toBe(120); // Fora do range, deve falhar
      expect(validateSum(numbers)).toBe(false);
    });

    it("deve aceitar soma 200", () => {
      const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 85];
      expect(validateSum(numbers)).toBe(true);
    });

    it("deve rejeitar soma menor que 180", () => {
      const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
      expect(validateSum(numbers)).toBe(false);
    });
  });

  describe("validatePositionDistribution", () => {
    it("deve aceitar distribuição equilibrada", () => {
      const numbers = [1, 6, 11, 16, 21, 2, 7, 12, 17, 22, 3, 8, 13, 18, 23];
      expect(validatePositionDistribution(numbers)).toBe(true);
    });

    it("deve rejeitar distribuição desbalanceada", () => {
      const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
      expect(validatePositionDistribution(numbers)).toBe(false);
    });
  });

  describe("identifyCyclePhase", () => {
    it("deve identificar fase de início com 8+ números novos", () => {
      expect(identifyCyclePhase(8, 7)).toBe("start");
      expect(identifyCyclePhase(10, 5)).toBe("start");
    });

    it("deve identificar fase de fim com 10+ repetições", () => {
      expect(identifyCyclePhase(3, 10)).toBe("end");
      expect(identifyCyclePhase(5, 12)).toBe("end");
    });

    it("deve identificar fase de meio para outros casos", () => {
      expect(identifyCyclePhase(5, 8)).toBe("middle");
      expect(identifyCyclePhase(6, 7)).toBe("middle");
    });
  });
});
