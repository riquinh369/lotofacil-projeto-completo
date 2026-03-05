import { getDb } from "../db";
import { generatedGamesHistoryTable } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export interface ExportOptions {
  format: "pdf" | "excel" | "csv";
  includeStats: boolean;
  includeHeader: boolean;
}

/**
 * Serviço de exportação de jogos em diferentes formatos
 */
export class ExportService {
  /**
   * Gera dados para exportação em CSV
   */
  static generateCSV(games: number[][], stats?: any): string {
    let csv = "";

    // Header
    if (stats?.includeHeader) {
      csv += "LOTOFÁCIL - RELATÓRIO DE JOGOS GERADOS\n";
      csv += `Data: ${new Date().toLocaleDateString("pt-BR")}\n`;
      csv += `Usuário: ${stats.userName || "Usuário"}\n`;
      csv += `Estratégia: ${stats.strategy || "Não especificada"}\n`;
      csv += "\n";
    }

    // Cabeçalho da tabela
    csv += "Jogo,Números,Pares,Ímpares,Soma\n";

    // Dados dos jogos
    games.forEach((game, idx) => {
      const pares = game.filter((n) => n % 2 === 0).length;
      const impares = game.filter((n) => n % 2 !== 0).length;
      const soma = game.reduce((a, b) => a + b, 0);

      csv += `${idx + 1},"${game.join(", ")}",${pares},${impares},${soma}\n`;
    });

    // Rodapé com estatísticas
    if (stats?.includeStats) {
      csv += "\n\nESTATÍSTICAS\n";
      csv += `Total de Jogos,${games.length}\n`;
      csv += `Custo Total,R$ ${(games.length * 2).toFixed(2)}\n`;
      csv += `Soma Mínima,${Math.min(...games.map((g) => g.reduce((a, b) => a + b, 0)))}\n`;
      csv += `Soma Máxima,${Math.max(...games.map((g) => g.reduce((a, b) => a + b, 0)))}\n`;
      csv += `Soma Média,${(games.reduce((acc, g) => acc + g.reduce((a, b) => a + b, 0), 0) / games.length).toFixed(2)}\n`;
    }

    return csv;
  }

  /**
   * Gera dados para exportação em formato de texto formatado para PDF
   */
  static generatePDFText(games: number[][], stats?: any): string {
    let text = "";

    // Cabeçalho
    text += "═".repeat(80) + "\n";
    text += "LOTOFÁCIL - RELATÓRIO DE JOGOS GERADOS".padStart(50) + "\n";
    text += "═".repeat(80) + "\n\n";

    if (stats?.includeHeader) {
      text += `Data: ${new Date().toLocaleDateString("pt-BR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}\n`;
      text += `Usuário: ${stats.userName || "Usuário"}\n`;
      text += `Estratégia: ${stats.strategy || "Não especificada"}\n`;
      text += `Total de Jogos: ${games.length}\n`;
      text += `Custo Total: R$ ${(games.length * 2).toFixed(2)}\n`;
      text += "\n" + "─".repeat(80) + "\n\n";
    }

    // Jogos
    games.forEach((game, idx) => {
      const pares = game.filter((n) => n % 2 === 0).length;
      const impares = game.filter((n) => n % 2 !== 0).length;
      const soma = game.reduce((a, b) => a + b, 0);

      text += `Jogo ${String(idx + 1).padStart(3, "0")}: ${game.map((n) => String(n).padStart(2, "0")).join(" ")}`;
      text += ` | P:${pares} I:${impares} | Soma:${soma}\n`;
    });

    // Rodapé
    if (stats?.includeStats) {
      text += "\n" + "─".repeat(80) + "\n";
      text += "ESTATÍSTICAS\n";
      text += "─".repeat(80) + "\n";

      const somas = games.map((g) => g.reduce((a, b) => a + b, 0));
      const somaMenor = Math.min(...somas);
      const somaMaior = Math.max(...somas);
      const somaMedia = somas.reduce((a, b) => a + b, 0) / somas.length;

      text += `Total de Jogos: ${games.length}\n`;
      text += `Custo por Jogo: R$ 2,00\n`;
      text += `Custo Total: R$ ${(games.length * 2).toFixed(2)}\n`;
      text += `Soma Mínima: ${somaMenor}\n`;
      text += `Soma Máxima: ${somaMaior}\n`;
      text += `Soma Média: ${somaMedia.toFixed(2)}\n`;

      // Distribuição pares/ímpares
      const totalPares = games.reduce((acc, g) => acc + g.filter((n) => n % 2 === 0).length, 0);
      const totalImpares = games.reduce((acc, g) => acc + g.filter((n) => n % 2 !== 0).length, 0);

      text += `Total de Pares: ${totalPares} (${((totalPares / (totalPares + totalImpares)) * 100).toFixed(1)}%)\n`;
      text += `Total de Ímpares: ${totalImpares} (${((totalImpares / (totalPares + totalImpares)) * 100).toFixed(1)}%)\n`;
    }

    text += "\n" + "═".repeat(80) + "\n";
    text += "Gerado pelo Cérebro IA da Lotofácil\n";
    text += "═".repeat(80) + "\n";

    return text;
  }

  /**
   * Gera dados para exportação em Excel (formato JSON que será convertido)
   */
  static generateExcelData(games: number[][], stats?: any): any[] {
    const data: any[] = [];

    // Adicionar header se necessário
    if (stats?.includeHeader) {
      data.push({
        "LOTOFÁCIL - RELATÓRIO DE JOGOS GERADOS": "",
        "": "",
        "": "",
      });
      data.push({
        "Data:": new Date().toLocaleDateString("pt-BR"),
        "": "",
        "": "",
      });
      data.push({
        "Usuário:": stats.userName || "Usuário",
        "": "",
        "": "",
      });
      data.push({
        "Estratégia:": stats.strategy || "Não especificada",
        "": "",
        "": "",
      });
      data.push({}); // Linha em branco
    }

    // Cabeçalho da tabela
    data.push({
      Jogo: "Números",
      Pares: "Ímpares",
      Soma: "Custo",
    });

    // Dados dos jogos
    games.forEach((game, idx) => {
      const pares = game.filter((n) => n % 2 === 0).length;
      const impares = game.filter((n) => n % 2 !== 0).length;
      const soma = game.reduce((a, b) => a + b, 0);

      data.push({
        Jogo: idx + 1,
        Números: game.map((n) => String(n).padStart(2, "0")).join(" "),
        Pares: pares,
        Ímpares: impares,
        Soma: soma,
        Custo: "R$ 2,00",
      });
    });

    // Adicionar estatísticas se necessário
    if (stats?.includeStats) {
      data.push({}); // Linha em branco
      data.push({
        Jogo: "ESTATÍSTICAS",
        Números: "",
        Pares: "",
        Ímpares: "",
        Soma: "",
      });

      const somas = games.map((g) => g.reduce((a, b) => a + b, 0));
      const somaMenor = Math.min(...somas);
      const somaMaior = Math.max(...somas);
      const somaMedia = somas.reduce((a, b) => a + b, 0) / somas.length;

      data.push({
        Jogo: "Total de Jogos",
        Números: games.length,
        Pares: "",
        Ímpares: "",
        Soma: "",
      });
      data.push({
        Jogo: "Custo Total",
        Números: `R$ ${(games.length * 2).toFixed(2)}`,
        Pares: "",
        Ímpares: "",
        Soma: "",
      });
      data.push({
        Jogo: "Soma Mínima",
        Números: somaMenor,
        Pares: "",
        Ímpares: "",
        Soma: "",
      });
      data.push({
        Jogo: "Soma Máxima",
        Números: somaMaior,
        Pares: "",
        Ímpares: "",
        Soma: "",
      });
      data.push({
        Jogo: "Soma Média",
        Números: somaMedia.toFixed(2),
        Pares: "",
        Ímpares: "",
        Soma: "",
      });
    }

    return data;
  }

  /**
   * Busca histórico de jogos de um usuário para exportação
   */
  static async getUserGamesForExport(userId: number): Promise<any[]> {
    const db = await getDb();
    if (!db) {
      console.warn("[ExportService] Database not available");
      return [];
    }

    try {
      const history = await db
        .select()
        .from(generatedGamesHistoryTable)
        .where(eq(generatedGamesHistoryTable.userId, userId))
        .orderBy(generatedGamesHistoryTable.createdAt);

      return history;
    } catch (error) {
      console.error("[ExportService] Erro ao buscar histórico:", error);
      return [];
    }
  }

  /**
   * Gera nome de arquivo com timestamp
   */
  static generateFileName(format: string, strategy?: string): string {
    const date = new Date();
    const dateStr = date.toISOString().split("T")[0];
    const timeStr = date.getHours().toString().padStart(2, "0") + date.getMinutes().toString().padStart(2, "0");
    const strategyStr = strategy ? `-${strategy.toLowerCase()}` : "";

    return `lotofacil-jogos-${dateStr}-${timeStr}${strategyStr}.${format}`;
  }
}
