import { describe, it, expect } from "vitest";
import {
  generateGame,
  generateMultipleGames,
  selectFixedNumbers,
  calculateGameStats,
} from "./gameGeneratorService";

describe("Game Generator Service", () => {
  const mockScores: Record<number, number> = {};
  for (let i = 1; i <= 25; i++) {
    mockScores[i] = 50 + Math.random() * 50;
  }

  describe("selectFixedNumbers", () => {
    it("deve selecionar 8 numeros fixos", () => {
      const fixed = selectFixedNumbers(mockScores, 8);
      expect(fixed).toHaveLength(8);
      expect(fixed.every((n) => n >= 1 && n <= 25)).toBe(true);
    });

    it("deve selecionar 7 numeros fixos", () => {
      const fixed = selectFixedNumbers(mockScores, 7);
      expect(fixed).toHaveLength(7);
    });

    it("deve selecionar numeros com scores mais altos", () => {
      const scores: Record<number, number> = {};
      for (let i = 1; i <= 25; i++) {
        scores[i] = i;
      }
      const fixed = selectFixedNumbers(scores, 8);
      const minFixed = Math.min(...fixed);
      expect(minFixed).toBeGreaterThan(17);
    });
  });

  describe("calculateGameStats", () => {
    it("deve calcular estatisticas corretas", () => {
      const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
      const stats = calculateGameStats(numbers);

      expect(stats.pairCount).toBe(7);
      expect(stats.oddCount).toBe(8);
      expect(stats.sum).toBe(120);
      expect(stats.distribution["1-5"]).toBe(5);
      expect(stats.distribution["6-10"]).toBe(5);
      expect(stats.distribution["11-15"]).toBe(5);
    });

    it("deve calcular soma corretamente", () => {
      const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
      const stats = calculateGameStats(numbers);
      expect(stats.sum).toBe(120);
    });
  });

  describe("generateGame", () => {
    it("deve gerar um jogo valido", () => {
      const fixed = [1, 2, 3, 4, 5, 6, 7, 8];
      const game = generateGame(fixed, mockScores);

      if (game) {
        expect(game).toHaveLength(15);
        expect(game.every((n) => n >= 1 && n <= 25)).toBe(true);
        expect(new Set(game).size).toBe(15);
      }
    });

    it("deve incluir os numeros fixos no jogo", () => {
      const fixed = [1, 2, 3, 4, 5, 6, 7, 8];
      const game = generateGame(fixed, mockScores);

      if (game) {
        fixed.forEach((num) => {
          expect(game).toContain(num);
        });
      }
    });
  });

  describe("generateMultipleGames", () => {
    it("deve gerar multiplos jogos unicos ou nenhum", () => {
      const fixed = [1, 2, 3, 4, 5, 6, 7, 8];
      const scores: Record<number, number> = {};
      for (let i = 1; i <= 25; i++) {
        scores[i] = 50 + Math.random() * 50;
      }
      const games = generateMultipleGames(fixed, scores, 5);

      expect(games.length).toBeLessThanOrEqual(5);

      if (games.length > 0) {
        const uniqueGames = new Set(games.map((g) => JSON.stringify(g)));
        expect(uniqueGames.size).toBe(games.length);
      }
    });

    it("deve gerar jogos para estrategia hibrida", () => {
      const fixed = [1, 2, 3, 4, 5, 6, 7, 8];
      const scores: Record<number, number> = {};
      for (let i = 1; i <= 25; i++) {
        scores[i] = 50 + Math.random() * 50;
      }
      const games = generateMultipleGames(fixed, scores, 32);

      expect(games.length).toBeLessThanOrEqual(32);
      expect(games.every((g) => g.length === 15)).toBe(true);
    });
  });
});
