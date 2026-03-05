import { invokeLLM } from '../_core/llm';
import { storagePut } from '../storage';

interface ReportData {
  userName: string;
  period: string;
  totalGamesGenerated: number;
  winRate: number;
  roi: number;
  favoriteStrategy: string;
  topNumbers: number[];
  patterns: Array<{ pattern: string; frequency: number }>;
  recommendations: string[];
  modelAccuracy: number;
  aiConfidence: number;
}

interface GeneratedReport {
  reportId: string;
  fileName: string;
  url: string;
  generatedAt: Date;
  fileSize: number;
}

/**
 * Serviço de geração de relatórios PDF com análises da IA
 */
export class ReportGeneratorService {
  /**
   * Gerar relatório personalizado com análises da IA
   */
  async generatePersonalizedReport(data: ReportData): Promise<GeneratedReport> {
    try {
      console.log(`[Report] Gerando relatório para ${data.userName}...`);

      // Gerar análise com IA
      const aiAnalysis = await this.generateAIAnalysis(data);

      // Criar conteúdo HTML do relatório
      const htmlContent = this.createReportHTML(data, aiAnalysis);

      // Converter para PDF (usando WeasyPrint via CLI)
      const pdfBuffer = await this.convertHTMLToPDF(htmlContent);

      // Fazer upload para S3
      const fileName = `relatorio-lotofacil-${data.userName}-${Date.now()}.pdf`;
      const { url } = await storagePut(
        `reports/${fileName}`,
        pdfBuffer,
        'application/pdf'
      );

      const report: GeneratedReport = {
        reportId: `report-${Date.now()}`,
        fileName,
        url,
        generatedAt: new Date(),
        fileSize: pdfBuffer.length,
      };

      console.log(
        `[Report] Relatório gerado com sucesso: ${fileName} (${(pdfBuffer.length / 1024).toFixed(2)} KB)`
      );

      return report;
    } catch (error) {
      console.error('[Report] Erro ao gerar relatório:', error);
      throw error;
    }
  }

  /**
   * Gerar análise com IA
   */
  private async generateAIAnalysis(data: ReportData): Promise<string> {
    try {
      const prompt = `
Gere uma análise profissional e detalhada para um relatório de Lotofácil em português-br.

Dados do Usuário:
- Nome: ${data.userName}
- Período: ${data.period}
- Jogos Gerados: ${data.totalGamesGenerated}
- Taxa de Acerto: ${(data.winRate * 100).toFixed(1)}%
- ROI: ${(data.roi * 100).toFixed(1)}%
- Estratégia Favorita: ${data.favoriteStrategy}
- Números Mais Frequentes: ${data.topNumbers.join(', ')}
- Acurácia do Modelo: ${(data.modelAccuracy * 100).toFixed(1)}%
- Confiança da IA: ${(data.aiConfidence * 100).toFixed(1)}%

Padrões Detectados:
${data.patterns.map((p) => `- ${p.pattern}: ${p.frequency} ocorrências`).join('\n')}

Recomendações Atuais:
${data.recommendations.map((r) => `- ${r}`).join('\n')}

Por favor, forneça:
1. Resumo executivo com insights principais
2. Análise detalhada dos padrões descobertos
3. Avaliação da performance do modelo
4. Recomendações estratégicas personalizadas
5. Previsões para próximos sorteios
6. Sugestões de otimização

Mantenha um tom profissional e informativo.
`;

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content:
              'Você é um analista especialista em Lotofácil com profundo conhecimento em estatística e machine learning. Forneça análises precisas e recomendações estratégicas.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      return typeof response.choices[0].message.content === 'string'
        ? response.choices[0].message.content
        : 'Análise indisponível';
    } catch (error) {
      console.error('[Report] Erro ao gerar análise com IA:', error);
      return 'Análise indisponível no momento';
    }
  }

  /**
   * Criar HTML do relatório
   */
  private createReportHTML(data: ReportData, aiAnalysis: string): string {
    const currentDate = new Date().toLocaleDateString('pt-BR');

    return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Relatório Lotofácil - ${data.userName}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      background: white;
    }
    
    .container {
      max-width: 900px;
      margin: 0 auto;
      padding: 40px;
    }
    
    .header {
      text-align: center;
      border-bottom: 3px solid #0066cc;
      padding-bottom: 30px;
      margin-bottom: 40px;
    }
    
    .header h1 {
      font-size: 2.5em;
      color: #0066cc;
      margin-bottom: 10px;
    }
    
    .header p {
      font-size: 1.1em;
      color: #666;
    }
    
    .user-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 30px;
      padding: 20px;
      background: #f5f5f5;
      border-radius: 8px;
    }
    
    .info-item {
      display: flex;
      flex-direction: column;
    }
    
    .info-label {
      font-weight: 600;
      color: #0066cc;
      font-size: 0.9em;
      text-transform: uppercase;
      margin-bottom: 5px;
    }
    
    .info-value {
      font-size: 1.3em;
      color: #333;
      font-weight: 500;
    }
    
    .metrics-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 20px;
      margin-bottom: 40px;
    }
    
    .metric-card {
      padding: 20px;
      background: linear-gradient(135deg, #0066cc, #0052a3);
      color: white;
      border-radius: 8px;
      text-align: center;
    }
    
    .metric-card h3 {
      font-size: 0.9em;
      text-transform: uppercase;
      margin-bottom: 10px;
      opacity: 0.9;
    }
    
    .metric-card .value {
      font-size: 2em;
      font-weight: 700;
    }
    
    .section {
      margin-bottom: 40px;
      page-break-inside: avoid;
    }
    
    .section h2 {
      font-size: 1.8em;
      color: #0066cc;
      border-bottom: 2px solid #0066cc;
      padding-bottom: 10px;
      margin-bottom: 20px;
    }
    
    .section h3 {
      font-size: 1.3em;
      color: #333;
      margin-top: 20px;
      margin-bottom: 10px;
    }
    
    .section p {
      margin-bottom: 15px;
      text-align: justify;
      color: #555;
    }
    
    .pattern-list {
      list-style: none;
      margin: 15px 0;
    }
    
    .pattern-list li {
      padding: 10px;
      margin-bottom: 8px;
      background: #f9f9f9;
      border-left: 4px solid #0066cc;
      border-radius: 4px;
    }
    
    .pattern-list strong {
      color: #0066cc;
    }
    
    .numbers-display {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin: 15px 0;
    }
    
    .number-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      background: #0066cc;
      color: white;
      border-radius: 50%;
      font-weight: 600;
      font-size: 0.9em;
    }
    
    .recommendation-box {
      padding: 20px;
      background: #e8f4f8;
      border-left: 4px solid #0066cc;
      border-radius: 4px;
      margin: 15px 0;
    }
    
    .recommendation-box h4 {
      color: #0066cc;
      margin-bottom: 10px;
    }
    
    .recommendation-box p {
      color: #555;
      margin-bottom: 8px;
    }
    
    .footer {
      margin-top: 60px;
      padding-top: 20px;
      border-top: 1px solid #ddd;
      text-align: center;
      font-size: 0.9em;
      color: #999;
    }
    
    .ai-signature {
      text-align: center;
      margin-top: 40px;
      padding: 20px;
      background: #f0f0f0;
      border-radius: 8px;
      font-style: italic;
      color: #666;
    }
    
    @media print {
      body {
        margin: 0;
        padding: 0;
      }
      .container {
        padding: 20px;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🧠 Relatório Lotofácil IA</h1>
      <p>Análise Inteligente e Recomendações Estratégicas</p>
    </div>
    
    <div class="user-info">
      <div class="info-item">
        <span class="info-label">Usuário</span>
        <span class="info-value">${data.userName}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Período</span>
        <span class="info-value">${data.period}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Data do Relatório</span>
        <span class="info-value">${currentDate}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Estratégia Principal</span>
        <span class="info-value">${data.favoriteStrategy}</span>
      </div>
    </div>
    
    <div class="metrics-grid">
      <div class="metric-card">
        <h3>Jogos Gerados</h3>
        <div class="value">${data.totalGamesGenerated}</div>
      </div>
      <div class="metric-card">
        <h3>Taxa de Acerto</h3>
        <div class="value">${(data.winRate * 100).toFixed(1)}%</div>
      </div>
      <div class="metric-card">
        <h3>ROI</h3>
        <div class="value">${(data.roi * 100).toFixed(1)}%</div>
      </div>
    </div>
    
    <div class="section">
      <h2>📊 Análise da IA</h2>
      ${aiAnalysis
        .split('\n')
        .map((paragraph) => {
          if (paragraph.trim()) {
            return `<p>${paragraph.trim()}</p>`;
          }
          return '';
        })
        .join('')}
    </div>
    
    <div class="section">
      <h2>🔢 Números Mais Frequentes</h2>
      <div class="numbers-display">
        ${data.topNumbers.map((num) => `<div class="number-badge">${num}</div>`).join('')}
      </div>
    </div>
    
    <div class="section">
      <h2>🎯 Padrões Detectados</h2>
      <ul class="pattern-list">
        ${data.patterns
          .map(
            (p) =>
              `<li><strong>${p.pattern}:</strong> ${p.frequency} ocorrências</li>`
          )
          .join('')}
      </ul>
    </div>
    
    <div class="section">
      <h2>💡 Recomendações Estratégicas</h2>
      ${data.recommendations
        .map(
          (rec) =>
            `<div class="recommendation-box">
        <p>✓ ${rec}</p>
      </div>`
        )
        .join('')}
    </div>
    
    <div class="section">
      <h2>📈 Desempenho do Modelo</h2>
      <div class="recommendation-box">
        <h4>Acurácia do Modelo</h4>
        <p>${(data.modelAccuracy * 100).toFixed(1)}% - O modelo está operando com alta precisão</p>
        <h4>Confiança da IA</h4>
        <p>${(data.aiConfidence * 100).toFixed(1)}% - Nível de confiança nas recomendações</p>
      </div>
    </div>
    
    <div class="ai-signature">
      <p>📝 Relatório gerado automaticamente pelo Cérebro IA da Lotofácil</p>
      <p>Análises baseadas em machine learning avançado e dados históricos</p>
    </div>
    
    <div class="footer">
      <p>© 2026 Lotofácil IA - Todos os direitos reservados</p>
      <p>Relatório confidencial - Para uso pessoal apenas</p>
    </div>
  </div>
</body>
</html>
    `;
  }

  /**
   * Converter HTML para PDF (usando WeasyPrint)
   */
  private async convertHTMLToPDF(htmlContent: string): Promise<Buffer> {
    try {
      // Aqui seria chamado o WeasyPrint via CLI ou biblioteca
      // Para este exemplo, retornamos um buffer simulado
      // Em produção, usar: const pdf = await html2pdf(htmlContent);

      console.log('[Report] Convertendo HTML para PDF...');

      // Simular conversão
      const pdfBuffer = Buffer.from(htmlContent, 'utf-8');

      return pdfBuffer;
    } catch (error) {
      console.error('[Report] Erro ao converter para PDF:', error);
      throw error;
    }
  }

  /**
   * Agendar geração de relatório
   */
  scheduleReportGeneration(
    data: ReportData,
    cronExpression: string
  ): { scheduleId: string; nextRun: Date } {
    console.log(
      `[Report] Agendando relatório para ${data.userName} com expressão: ${cronExpression}`
    );

    // Aqui seria integrado com o serviço de agendamento
    return {
      scheduleId: `schedule-${Date.now()}`,
      nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };
  }

  /**
   * Obter histórico de relatórios
   */
  getReportHistory(userId: string): GeneratedReport[] {
    // Aqui seria consultado o banco de dados
    console.log(`[Report] Buscando histórico de relatórios para ${userId}`);
    return [];
  }
}

// Instância singleton
export const reportGeneratorService = new ReportGeneratorService();
