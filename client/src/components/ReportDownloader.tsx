import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Download, FileText, Loader } from 'lucide-react';
import './ReportDownloader.css';

interface ReportDownloaderProps {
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

export const ReportDownloader: React.FC<ReportDownloaderProps> = ({
  period,
  totalGamesGenerated,
  winRate,
  roi,
  favoriteStrategy,
  topNumbers,
  patterns,
  recommendations,
  modelAccuracy,
  aiConfidence,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<any>(null);

  const generateReportMutation = trpc.report.generateReport.useMutation({
    onSuccess: (report) => {
      setGeneratedReport(report);
      setIsGenerating(false);
    },
    onError: (error) => {
      console.error('Erro ao gerar relatório:', error);
      setIsGenerating(false);
    },
  });

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    generateReportMutation.mutate({
      period,
      totalGamesGenerated,
      winRate,
      roi,
      favoriteStrategy,
      topNumbers,
      patterns,
      recommendations,
      modelAccuracy,
      aiConfidence,
    });
  };

  const handleDownloadReport = () => {
    if (!generatedReport?.url) return;

    const link = document.createElement('a');
    link.href = generatedReport.url;
    link.download = generatedReport.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="report-downloader">
      <div className="report-header">
        <div className="report-icon">
          <FileText size={24} />
        </div>
        <div className="report-info">
          <h3>Relatório Personalizado</h3>
          <p>Gere um relatório PDF com análises da IA e recomendações estratégicas</p>
        </div>
      </div>

      <div className="report-stats">
        <div className="stat-item">
          <span className="stat-label">Período</span>
          <span className="stat-value">{period}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Jogos Gerados</span>
          <span className="stat-value">{totalGamesGenerated}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Taxa de Acerto</span>
          <span className="stat-value">{(winRate * 100).toFixed(1)}%</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">ROI</span>
          <span className="stat-value">{(roi * 100).toFixed(1)}%</span>
        </div>
      </div>

      {!generatedReport ? (
        <button
          className="generate-btn"
          onClick={handleGenerateReport}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <>
              <Loader size={18} className="spinner" />
              <span>Gerando relatório...</span>
            </>
          ) : (
            <>
              <FileText size={18} />
              <span>Gerar Relatório PDF</span>
            </>
          )}
        </button>
      ) : (
        <div className="report-generated">
          <div className="success-message">
            <div className="success-icon">✓</div>
            <div className="success-text">
              <p className="success-title">Relatório gerado com sucesso!</p>
              <p className="success-details">
                {generatedReport.fileName} ({(generatedReport.fileSize / 1024).toFixed(2)} KB)
              </p>
            </div>
          </div>

          <button className="download-btn" onClick={handleDownloadReport}>
            <Download size={18} />
            <span>Baixar Relatório</span>
          </button>

          <button
            className="generate-new-btn"
            onClick={() => {
              setGeneratedReport(null);
              setIsGenerating(false);
            }}
          >
            Gerar Novo Relatório
          </button>
        </div>
      )}

      <div className="report-features">
        <h4>Incluído no Relatório:</h4>
        <ul>
          <li>✓ Resumo executivo com insights principais</li>
          <li>✓ Análise detalhada de padrões descobertos</li>
          <li>✓ Avaliação de performance do modelo</li>
          <li>✓ Recomendações estratégicas personalizadas</li>
          <li>✓ Previsões para próximos sorteios</li>
          <li>✓ Sugestões de otimização</li>
        </ul>
      </div>
    </div>
  );
};
