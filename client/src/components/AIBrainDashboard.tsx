import React, { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Brain, TrendingUp, Zap, Activity } from 'lucide-react';
import './AIBrainDashboard.css';

interface MetricsCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ReactNode;
  color: string;
}

const MetricsCard: React.FC<MetricsCardProps> = ({
  title,
  value,
  unit,
  icon,
  color,
}) => (
  <div className={`metrics-card ${color}`}>
    <div className="card-icon">{icon}</div>
    <div className="card-content">
      <h3>{title}</h3>
      <p className="card-value">
        {value}
        {unit && <span className="card-unit">{unit}</span>}
      </p>
    </div>
  </div>
);

export const AIBrainDashboard: React.FC = () => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Queries
  const { data: metrics, refetch: refetchMetrics } =
    trpc.learning.getMetrics.useQuery(undefined, {
      refetchInterval: autoRefresh ? 30000 : false,
    });

  const { data: status } = trpc.learning.getStatus.useQuery(undefined, {
    refetchInterval: autoRefresh ? 30000 : false,
  });

  const { data: latestDraws } = trpc.ai.getLatestDraws.useQuery(
    { limit: 5 },
    { refetchInterval: autoRefresh ? 60000 : false }
  );

  const { data: news } = trpc.ai.getNewsAndAnalysis.useQuery(undefined, {
    refetchInterval: autoRefresh ? 120000 : false,
  });

  // Mutations
  const startMonitoringMutation = trpc.learning.startMonitoring.useMutation({
    onSuccess: () => {
      setIsMonitoring(true);
      refetchMetrics();
    },
  });

  const stopMonitoringMutation = trpc.learning.stopMonitoring.useMutation({
    onSuccess: () => {
      setIsMonitoring(false);
      refetchMetrics();
    },
  });

  useEffect(() => {
    if (status?.isMonitoring) {
      setIsMonitoring(true);
    }
  }, [status]);

  const handleStartMonitoring = () => {
    startMonitoringMutation.mutate({ intervalMinutes: 60 });
  };

  const handleStopMonitoring = () => {
    stopMonitoringMutation.mutate();
  };

  return (
    <div className="ai-brain-dashboard">
      <div className="dashboard-header">
        <div className="header-title">
          <Brain className="header-icon" />
          <h1>Cérebro IA - Dashboard de Inteligência</h1>
        </div>
        <div className="header-controls">
          <label className="auto-refresh-toggle">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            <span>Auto-atualizar</span>
          </label>
          {!isMonitoring ? (
            <button
              className="btn-start"
              onClick={handleStartMonitoring}
              disabled={startMonitoringMutation.isPending}
            >
              {startMonitoringMutation.isPending
                ? 'Iniciando...'
                : 'Iniciar Monitoramento'}
            </button>
          ) : (
            <button
              className="btn-stop"
              onClick={handleStopMonitoring}
              disabled={stopMonitoringMutation.isPending}
            >
              {stopMonitoringMutation.isPending
                ? 'Parando...'
                : 'Parar Monitoramento'}
            </button>
          )}
        </div>
      </div>

      {/* Status do Monitoramento */}
      <div className="monitoring-status">
        <div className={`status-indicator ${isMonitoring ? 'active' : 'idle'}`}>
          <Activity size={16} />
          <span>{isMonitoring ? 'Monitorando' : 'Inativo'}</span>
        </div>
        {status && (
          <p className="last-update">
            Última atualização: {new Date(status.lastUpdate).toLocaleTimeString('pt-BR')}
          </p>
        )}
      </div>

      {/* Métricas Principais */}
      <div className="metrics-grid">
        <MetricsCard
          title="Acurácia do Modelo"
          value={(metrics?.modelAccuracy ? metrics.modelAccuracy * 100 : 0).toFixed(1)}
          unit="%"
          icon={<TrendingUp size={24} />}
          color="primary"
        />
        <MetricsCard
          title="Confiança de Padrões"
          value={(metrics?.patternConfidence ? metrics.patternConfidence * 100 : 0).toFixed(1)}
          unit="%"
          icon={<Zap size={24} />}
          color="secondary"
        />
        <MetricsCard
          title="Acurácia de Previsão"
          value={(metrics?.predictionAccuracy ? metrics.predictionAccuracy * 100 : 0).toFixed(1)}
          unit="%"
          icon={<Brain size={24} />}
          color="tertiary"
        />
        <MetricsCard
          title="Sorteios Analisados"
          value={metrics?.totalDrawsAnalyzed || 0}
          icon={<Activity size={24} />}
          color="quaternary"
        />
      </div>

      {/* Últimos Sorteios */}
      {latestDraws && latestDraws.length > 0 && (
        <div className="recent-draws-section">
          <h2>Últimos Sorteios Analisados</h2>
          <div className="draws-list">
            {latestDraws.map((draw, idx) => (
              <div key={idx} className="draw-item">
                <div className="draw-number">Concurso {draw.concursoNumber}</div>
                <div className="draw-date">{draw.date}</div>
                <div className="draw-numbers">
                  {draw.numbers.map((num) => (
                    <span key={num} className="number-badge">
                      {num}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notícias e Análises */}
      {news && news.length > 0 && (
        <div className="news-section">
          <h2>Análises e Insights da IA</h2>
          <div className="news-list">
            {news.map((item, idx) => (
              <div key={idx} className="news-item">
                <div className="news-header">
                  <h3>{item.title}</h3>
                  <span className="confidence-badge">
                    {(item.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                <p className="news-content">{item.content}</p>
                <p className="news-date">
                  {new Date(item.date).toLocaleDateString('pt-BR')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Informações de Performance */}
      {metrics && (
        <div className="performance-info">
          <h3>Informações de Performance</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>Modelo Acurácia</label>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${(metrics.modelAccuracy || 0) * 100}%`,
                  }}
                />
              </div>
            </div>
            <div className="info-item">
              <label>Confiança de Padrões</label>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${(metrics.patternConfidence || 0) * 100}%`,
                  }}
                />
              </div>
            </div>
            <div className="info-item">
              <label>Acurácia de Previsão</label>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${(metrics.predictionAccuracy || 0) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
