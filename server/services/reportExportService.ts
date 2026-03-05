/**
 * Serviço de Exportação de Relatórios em PDF
 * Gera relatórios de sincronização, acurácia e ajustes de pesos
 */

export interface SyncLog {
  webhookId: string;
  drawNumber: number;
  status: "success" | "failed" | "pending";
  accuracy: number;
  reward: number;
  adjustments: number;
  timestamp: string;
  error?: string;
}

export interface ReportData {
  title: string;
  generatedAt: string;
  period: {
    startDate: string;
    endDate: string;
  };
  statistics: {
    totalSyncs: number;
    successfulSyncs: number;
    failedSyncs: number;
    successRate: number;
    averageAccuracy: number;
    averageReward: number;
    totalAdjustments: number;
  };
  logs: SyncLog[];
  modelWeights: {
    model: string;
    initialWeight: number;
    finalWeight: number;
    change: number;
    impact: string;
  }[];
}

/**
 * Gerar relatório em formato texto
 */
export function generateTextReport(data: ReportData): string {
  const lines: string[] = [];

  // Header
  lines.push("═".repeat(80));
  lines.push(`RELATÓRIO DE SINCRONIZAÇÃO - ${data.title}`);
  lines.push("═".repeat(80));
  lines.push("");

  // Data de geração
  lines.push(`Gerado em: ${new Date(data.generatedAt).toLocaleString("pt-BR")}`);
  lines.push(`Período: ${data.period.startDate} a ${data.period.endDate}`);
  lines.push("");

  // Estatísticas
  lines.push("ESTATÍSTICAS GERAIS");
  lines.push("─".repeat(80));
  lines.push(`Total de Sincronizações: ${data.statistics.totalSyncs}`);
  lines.push(`Bem-sucedidas: ${data.statistics.successfulSyncs}`);
  lines.push(`Falhadas: ${data.statistics.failedSyncs}`);
  lines.push(`Taxa de Sucesso: ${data.statistics.successRate.toFixed(2)}%`);
  lines.push(`Acurácia Média: ${data.statistics.averageAccuracy.toFixed(2)}%`);
  lines.push(`Recompensa Média: ${data.statistics.averageReward.toFixed(2)}`);
  lines.push(`Total de Ajustes: ${data.statistics.totalAdjustments}`);
  lines.push("");

  // Ajustes de Pesos
  if (data.modelWeights.length > 0) {
    lines.push("AJUSTES DE PESOS DOS MODELOS");
    lines.push("─".repeat(80));

    for (const weight of data.modelWeights) {
      lines.push(`\n${weight.model}`);
      lines.push(`  Peso Inicial: ${weight.initialWeight.toFixed(4)}`);
      lines.push(`  Peso Final: ${weight.finalWeight.toFixed(4)}`);
      lines.push(`  Mudança: ${weight.change > 0 ? "+" : ""}${weight.change.toFixed(4)}`);
      lines.push(`  Impacto: ${weight.impact}`);
    }
    lines.push("");
  }

  // Logs de Sincronização
  if (data.logs.length > 0) {
    lines.push("HISTÓRICO DE SINCRONIZAÇÕES");
    lines.push("─".repeat(80));

    for (const log of data.logs.slice(0, 20)) {
      // Mostrar apenas os últimos 20
      const status = log.status === "success" ? "✓" : log.status === "failed" ? "✗" : "⏳";
      lines.push(
        `${status} Sorteio ${log.drawNumber} - ${log.status.toUpperCase()} - Acurácia: ${(log.accuracy * 100).toFixed(1)}% - ${new Date(log.timestamp).toLocaleString("pt-BR")}`
      );

      if (log.error) {
        lines.push(`  Erro: ${log.error}`);
      }
    }

    if (data.logs.length > 20) {
      lines.push(`\n... e mais ${data.logs.length - 20} registros`);
    }
    lines.push("");
  }

  lines.push("═".repeat(80));
  lines.push("Fim do Relatório");
  lines.push("═".repeat(80));

  return lines.join("\n");
}

/**
 * Gerar relatório em formato CSV
 */
export function generateCSVReport(data: ReportData): string {
  const lines: string[] = [];

  // Header
  lines.push("Relatório de Sincronização");
  lines.push(`Gerado em,${new Date(data.generatedAt).toLocaleString("pt-BR")}`);
  lines.push(`Período,${data.period.startDate},${data.period.endDate}`);
  lines.push("");

  // Estatísticas
  lines.push("Estatísticas Gerais");
  lines.push(`Total de Sincronizações,${data.statistics.totalSyncs}`);
  lines.push(`Bem-sucedidas,${data.statistics.successfulSyncs}`);
  lines.push(`Falhadas,${data.statistics.failedSyncs}`);
  lines.push(`Taxa de Sucesso,${data.statistics.successRate.toFixed(2)}%`);
  lines.push(`Acurácia Média,${data.statistics.averageAccuracy.toFixed(2)}%`);
  lines.push(`Recompensa Média,${data.statistics.averageReward.toFixed(2)}`);
  lines.push("");

  // Ajustes de Pesos
  if (data.modelWeights.length > 0) {
    lines.push("Ajustes de Pesos");
    lines.push("Modelo,Peso Inicial,Peso Final,Mudança,Impacto");

    for (const weight of data.modelWeights) {
      lines.push(
        `"${weight.model}",${weight.initialWeight.toFixed(4)},${weight.finalWeight.toFixed(4)},${weight.change.toFixed(4)},"${weight.impact}"`
      );
    }
    lines.push("");
  }

  // Logs
  if (data.logs.length > 0) {
    lines.push("Histórico de Sincronizações");
    lines.push("Webhook ID,Sorteio,Status,Acurácia,Recompensa,Ajustes,Timestamp,Erro");

    for (const log of data.logs) {
      lines.push(
        `"${log.webhookId}",${log.drawNumber},"${log.status}",${(log.accuracy * 100).toFixed(1)}%,${log.reward.toFixed(2)},${log.adjustments},"${new Date(log.timestamp).toLocaleString("pt-BR")}","${log.error || ""}"`
      );
    }
  }

  return lines.join("\n");
}

/**
 * Gerar HTML para PDF
 */
export function generateHTMLReport(data: ReportData): string {
  const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Relatório de Sincronização</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      color: #333;
      line-height: 1.6;
      margin: 20px;
      background-color: #f5f5f5;
    }
    .container {
      max-width: 1000px;
      margin: 0 auto;
      background-color: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h1 {
      color: #1a1a1a;
      border-bottom: 3px solid #007bff;
      padding-bottom: 10px;
    }
    h2 {
      color: #007bff;
      margin-top: 30px;
      border-left: 4px solid #007bff;
      padding-left: 10px;
    }
    .meta {
      background-color: #f9f9f9;
      padding: 10px;
      border-radius: 4px;
      margin-bottom: 20px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
      margin: 20px 0;
    }
    .stat-box {
      background-color: #f0f0f0;
      padding: 15px;
      border-radius: 4px;
      border-left: 4px solid #007bff;
    }
    .stat-label {
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
    }
    .stat-value {
      font-size: 24px;
      font-weight: bold;
      color: #007bff;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    th {
      background-color: #007bff;
      color: white;
      padding: 12px;
      text-align: left;
    }
    td {
      padding: 10px;
      border-bottom: 1px solid #ddd;
    }
    tr:hover {
      background-color: #f5f5f5;
    }
    .success {
      color: #28a745;
      font-weight: bold;
    }
    .failed {
      color: #dc3545;
      font-weight: bold;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #ddd;
      font-size: 12px;
      color: #666;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>📊 Relatório de Sincronização</h1>
    
    <div class="meta">
      <p><strong>Título:</strong> ${data.title}</p>
      <p><strong>Gerado em:</strong> ${new Date(data.generatedAt).toLocaleString("pt-BR")}</p>
      <p><strong>Período:</strong> ${data.period.startDate} a ${data.period.endDate}</p>
    </div>

    <h2>Estatísticas Gerais</h2>
    <div class="stats-grid">
      <div class="stat-box">
        <div class="stat-label">Total de Sincronizações</div>
        <div class="stat-value">${data.statistics.totalSyncs}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Bem-sucedidas</div>
        <div class="stat-value success">${data.statistics.successfulSyncs}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Falhadas</div>
        <div class="stat-value failed">${data.statistics.failedSyncs}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Taxa de Sucesso</div>
        <div class="stat-value">${data.statistics.successRate.toFixed(2)}%</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Acurácia Média</div>
        <div class="stat-value">${data.statistics.averageAccuracy.toFixed(2)}%</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Total de Ajustes</div>
        <div class="stat-value">${data.statistics.totalAdjustments}</div>
      </div>
    </div>

    ${
      data.modelWeights.length > 0
        ? `
    <h2>Ajustes de Pesos dos Modelos</h2>
    <table>
      <thead>
        <tr>
          <th>Modelo</th>
          <th>Peso Inicial</th>
          <th>Peso Final</th>
          <th>Mudança</th>
          <th>Impacto</th>
        </tr>
      </thead>
      <tbody>
        ${data.modelWeights
          .map(
            (w) => `
        <tr>
          <td>${w.model}</td>
          <td>${w.initialWeight.toFixed(4)}</td>
          <td>${w.finalWeight.toFixed(4)}</td>
          <td style="color: ${w.change > 0 ? "#28a745" : "#dc3545"}">
            ${w.change > 0 ? "+" : ""}${w.change.toFixed(4)}
          </td>
          <td>${w.impact}</td>
        </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
    `
        : ""
    }

    ${
      data.logs.length > 0
        ? `
    <h2>Histórico de Sincronizações</h2>
    <table>
      <thead>
        <tr>
          <th>Sorteio</th>
          <th>Status</th>
          <th>Acurácia</th>
          <th>Recompensa</th>
          <th>Ajustes</th>
          <th>Timestamp</th>
        </tr>
      </thead>
      <tbody>
        ${data.logs
          .slice(0, 50)
          .map(
            (log) => `
        <tr>
          <td>${log.drawNumber}</td>
          <td class="${log.status === "success" ? "success" : "failed"}">
            ${log.status === "success" ? "✓ Sucesso" : log.status === "failed" ? "✗ Falha" : "⏳ Pendente"}
          </td>
          <td>${(log.accuracy * 100).toFixed(1)}%</td>
          <td>${log.reward.toFixed(2)}</td>
          <td>${log.adjustments}</td>
          <td>${new Date(log.timestamp).toLocaleString("pt-BR")}</td>
        </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
    ${data.logs.length > 50 ? `<p>... e mais ${data.logs.length - 50} registros</p>` : ""}
    `
        : ""
    }

    <div class="footer">
      <p>Relatório gerado automaticamente pelo sistema Lotofácil IA</p>
      <p>© 2026 - Todos os direitos reservados</p>
    </div>
  </div>
</body>
</html>
  `;

  return html;
}

/**
 * Exportar relatório em múltiplos formatos
 */
export async function exportReport(
  data: ReportData,
  format: "text" | "csv" | "html" = "html"
): Promise<{
  content: string;
  filename: string;
  mimeType: string;
}> {
  let content: string;
  let filename: string;
  let mimeType: string;

  const timestamp = new Date().toISOString().split("T")[0];

  switch (format) {
    case "text":
      content = generateTextReport(data);
      filename = `relatorio-sincronizacao-${timestamp}.txt`;
      mimeType = "text/plain";
      break;

    case "csv":
      content = generateCSVReport(data);
      filename = `relatorio-sincronizacao-${timestamp}.csv`;
      mimeType = "text/csv";
      break;

    case "html":
    default:
      content = generateHTMLReport(data);
      filename = `relatorio-sincronizacao-${timestamp}.html`;
      mimeType = "text/html";
      break;
  }

  return {
    content,
    filename,
    mimeType,
  };
}
