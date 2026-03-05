import { describe, it, expect } from "vitest";

/**
 * Testes para validação de geração de jogos
 */

interface Game {
  id: number;
  numbers: number[];
  sum: number;
  evenCount: number;
  oddCount: number;
  lowNumbers: number;
  highNumbers: number;
}

function generateValidGame(): Game {
  const numbers = new Set<number>();

  // Gerar 15 números únicos entre 1 e 25
  while (numbers.size < 15) {
    numbers.add(Math.floor(Math.random() * 25) + 1);
  }

  const nums = Array.from(numbers).sort((a, b) => a - b);
  const sum = nums.reduce((a, b) => a + b, 0);
  const evenCount = nums.filter((n) => n % 2 === 0).length;
  const oddCount = nums.filter((n) => n % 2 !== 0).length;
  const lowNumbers = nums.filter((n) => n <= 12).length;
  const highNumbers = nums.filter((n) => n > 12).length;

  return {
    id: 1,
    numbers: nums,
    sum,
    evenCount,
    oddCount,
    lowNumbers,
    highNumbers,
  };
}

describe("Game Generator", () => {
  it("deve gerar 15 números únicos", () => {
    const game = generateValidGame();
    expect(game.numbers.length).toBe(15);
    expect(new Set(game.numbers).size).toBe(15);
  });

  it("deve gerar números entre 1 e 25", () => {
    const game = generateValidGame();
    game.numbers.forEach((num) => {
      expect(num).toBeGreaterThanOrEqual(1);
      expect(num).toBeLessThanOrEqual(25);
    });
  });

  it("deve calcular soma corretamente", () => {
    const game = generateValidGame();
    const expectedSum = game.numbers.reduce((a, b) => a + b, 0);
    expect(game.sum).toBe(expectedSum);
  });

  it("deve contar pares corretamente", () => {
    const game = generateValidGame();
    const expectedEven = game.numbers.filter((n) => n % 2 === 0).length;
    expect(game.evenCount).toBe(expectedEven);
  });

  it("deve contar ímpares corretamente", () => {
    const game = generateValidGame();
    const expectedOdd = game.numbers.filter((n) => n % 2 !== 0).length;
    expect(game.oddCount).toBe(expectedOdd);
  });

  it("deve ter 15 números no total (pares + ímpares)", () => {
    const game = generateValidGame();
    expect(game.evenCount + game.oddCount).toBe(15);
  });

  it("deve contar números baixos corretamente", () => {
    const game = generateValidGame();
    const expectedLow = game.numbers.filter((n) => n <= 12).length;
    expect(game.lowNumbers).toBe(expectedLow);
  });

  it("deve contar números altos corretamente", () => {
    const game = generateValidGame();
    const expectedHigh = game.numbers.filter((n) => n > 12).length;
    expect(game.highNumbers).toBe(expectedHigh);
  });

  it("deve ter 15 números no total (baixos + altos)", () => {
    const game = generateValidGame();
    expect(game.lowNumbers + game.highNumbers).toBe(15);
  });

  it("deve gerar soma válida", () => {
    const game = generateValidGame();
    expect(game.sum).toBeGreaterThan(0);
    expect(game.sum).toBeLessThan(400);
  });

  it("deve gerar equilíbrio de pares e ímpares", () => {
    const game = generateValidGame();
    expect(game.evenCount).toBeGreaterThan(0);
    expect(game.oddCount).toBeGreaterThan(0);
    expect(game.evenCount + game.oddCount).toBe(15);
  });

  it("deve gerar distribuição de baixos e altos", () => {
    const game = generateValidGame();
    expect(game.lowNumbers).toBeGreaterThan(0);
    expect(game.highNumbers).toBeGreaterThan(0);
    expect(game.lowNumbers + game.highNumbers).toBe(15);
  });

  it("deve gerar números em ordem crescente", () => {
    const game = generateValidGame();
    for (let i = 0; i < game.numbers.length - 1; i++) {
      expect(game.numbers[i]).toBeLessThan(game.numbers[i + 1]);
    }
  });

  it("deve gerar múltiplos jogos válidos", () => {
    for (let i = 0; i < 5; i++) {
      const game = generateValidGame();
      expect(game.numbers.length).toBe(15);
      expect(game.evenCount + game.oddCount).toBe(15);
      expect(game.lowNumbers + game.highNumbers).toBe(15);
    }
  });
});
