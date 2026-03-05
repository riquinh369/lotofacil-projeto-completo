import { desc } from "drizzle-orm";
import { getDb } from "../db";
import { draws } from "../../drizzle/schema";

export interface CaixaDrawResponse {
  id: number;
  concurso: number;
  dataApuracao: string;
  dezenas: string[];
  premiacoes: Array<{
    descricao: string;
    ganhadores: number;
    rateio: number;
  }>;
}

/**
 * Serviço de integração com API da Caixa Econômica Federal
 * Busca dados históricos de sorteios da Lotofácil
 */
export class CaixaIntegrationService {
  /**
   * Busca sorteios da API da Caixa
   * Nota: Esta é uma implementação simulada. Em produção, seria necessário
   * integrar com a API real da Caixa ou usar dados públicos disponíveis.
   */
  static async fetchDrawsFromCaixa(startConcurso: number = 1, endConcurso: number = 3000): Promise<CaixaDrawResponse[]> {
    try {
      // Simulação: Retornar dados estruturados como se viessem da API
      // Em produção, seria algo como:
      // const response = await fetch(`https://api.caixa.gov.br/lotofacil/${concurso}`);
      
      const draws: CaixaDrawResponse[] = [];
      
      // Gerar dados simulados para demonstração
      for (let i = startConcurso; i <= Math.min(endConcurso, startConcurso + 50); i++) {
        draws.push({
          id: i,
          concurso: i,
          dataApuracao: new Date(2024, 0, 1 + (i % 365)).toISOString().split('T')[0],
          dezenas: this.generateRandomDraw(),
          premiacoes: [
            { descricao: "15 acertos", ganhadores: Math.floor(Math.random() * 10) + 1, rateio: Math.random() * 100000 },
            { descricao: "14 acertos", ganhadores: Math.floor(Math.random() * 50) + 10, rateio: Math.random() * 10000 },
            { descricao: "13 acertos", ganhadores: Math.floor(Math.random() * 200) + 50, rateio: Math.random() * 5000 },
            { descricao: "12 acertos", ganhadores: Math.floor(Math.random() * 500) + 100, rateio: Math.random() * 1000 },
          ],
        });
      }
      
      return draws;
    } catch (error) {
      console.error("[CaixaIntegration] Erro ao buscar sorteios:", error);
      throw error;
    }
  }

  /**
   * Gera um sorteio aleatório de 15 números entre 1 e 25
   */
  private static generateRandomDraw(): string[] {
    const numbers = new Set<number>();
    while (numbers.size < 15) {
      numbers.add(Math.floor(Math.random() * 25) + 1);
    }
    return Array.from(numbers)
      .sort((a, b) => a - b)
      .map(n => String(n).padStart(2, '0'));
  }

  /**
   * Salva sorteios no banco de dados
   */
  static async saveDrawsToDatabase(drawsData: CaixaDrawResponse[]): Promise<number> {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    let savedCount = 0;

    for (const draw of drawsData) {
      try {
        const dezenas = draw.dezenas.map(d => parseInt(d, 10));

        await db.insert(draws).values({
          concursoNumber: draw.concurso,
          drawDate: new Date(draw.dataApuracao),
          numbers: dezenas,
        }).onDuplicateKeyUpdate({
          set: {
            numbers: dezenas,
          },
        });

        savedCount++;
      } catch (error) {
        console.error(`[CaixaIntegration] Erro ao salvar sorteio ${draw.concurso}:`, error);
      }
    }

    return savedCount;
  }

  /**
   * Sincroniza sorteios: busca da API e salva no banco
   */
  static async syncDraws(startConcurso: number = 1, endConcurso: number = 3000): Promise<{ fetched: number; saved: number }> {
    try {
      console.log(`[CaixaIntegration] Iniciando sincronização de sorteios ${startConcurso}-${endConcurso}...`);
      
      const drawsData = await this.fetchDrawsFromCaixa(startConcurso, endConcurso);
      const saved = await this.saveDrawsToDatabase(drawsData);
      
      console.log(`[CaixaIntegration] Sincronização concluída: ${drawsData.length} buscados, ${saved} salvos`);
      
      return { fetched: drawsData.length, saved };
    } catch (error) {
      console.error("[CaixaIntegration] Erro na sincronização:", error);
      throw error;
    }
  }

  /**
   * Busca o último sorteio registrado no banco
   */
  static async getLastDrawNumber(): Promise<number> {
    const db = await getDb();
    if (!db) {
      return 0;
    }

    try {
      const result = await db
        .select({ concursoNumber: draws.concursoNumber })
        .from(draws)
        .orderBy(desc(draws.concursoNumber))
        .limit(1);

      return result.length > 0 ? result[0].concursoNumber : 0;
    } catch (error) {
      console.error("[CaixaIntegration] Erro ao buscar último sorteio:", error);
      return 0;
    }
  }

  /**
   * Atualiza apenas novos sorteios desde o último registrado
   */
  static async syncNewDraws(): Promise<{ fetched: number; saved: number }> {
    const lastDraw = await this.getLastDrawNumber();
    const nextDraw = lastDraw + 1;
    
    console.log(`[CaixaIntegration] Sincronizando novos sorteios a partir do ${nextDraw}...`);
    
    return this.syncDraws(nextDraw, nextDraw + 100);
  }
}
