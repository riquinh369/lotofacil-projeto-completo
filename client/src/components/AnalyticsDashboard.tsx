import React, { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import './AnalyticsDashboard.css';

interface AccuracyPoint {
  date: string;
  accuracy: number;
}

export function AnalyticsDashboard() {
  const [activeTab, setActiveTab] = useState<'metrics' | 'trend' | 'sync' | 'feedback'>('metrics');
  const [syncLoading, setSyncLoading] = useState(false);

  // Queries
  const { data: dashboard, isLoading: dashboardLoading, refetch } = trpc.analytics.getAnalyticsDashboard.useQuery();
  const { data: accuracyTrend } = trpc.analytics.getAccuracyTrend.useQuery({ days: 30 });

  // Mutations
  const syncDraws = trpc.analytics.syncCaixaDraws.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  const handleSync = async () => {
    setSyncLoading(true);
    try {
      await syncDraws.mutateAsync();
    } finally {
      setSyncLoading(false);
    }
  };

  if (dashboardLoading) {
    return <div className="analytics-loading">Carregando análises...</div>;
  }

  if (!dashboard) {
    return <div className="analytics-error">Erro ao carregar dashboard de análises</div>;
  }

  const { metrics, recentFeedback, trend, syncStatus, statistics } = dashboard;

  return (
    <div className="analytics-dashboard">
      <div className="analytics-header">
        <h2>Dashboard de Análise</h2>
        <button
          className="sync-button"
          onClick={handleSync}
          disabled={syncLoading || syncStatus.status === 'syncing'}
        >
          {syncLoading || syncStatus.status === 'syncing' ? 'Sincronizando...' : 'Sincronizar Sorteios'}
        </button>
      </div>

      <div className="analytics-tabs">
        <button
          className={`tab ${activeTab === 'metrics' ? 'active' : ''}`}
          onClick={() => setActiveTab('metrics')}
        >
          Métricas
        </button>
        <button
          className={`tab ${activeTab === 'trend' ? 'active' : ''}`}
          onClick={() => setActiveTab('trend')}
        >
          Tendência
        </button>
        <button
          className={`tab ${activeTab === 'sync' ? 'active' : ''}`}
          onClick={() => setActiveTab('sync')}
        >
          Sincronização
        </button>
        <button
          className={`tab ${activeTab === 'feedback' ? 'active' : ''}`}
          onClick={() => setActiveTab('feedback')}
        >
          Feedback
        </button>
      </div>

      <div className="analytics-content">
        {activeTab === 'metrics' && (
          <div className="metrics-section">
            <div className="metric-card">
              <h3>Acurácia Geral</h3>
              <div className="metric-value">{metrics.accuracy.toFixed(2)} por cento</div>
              <div className="metric-detail">
                {metrics.correctPredictions} de {metrics.totalFeedback} previsões corretas
              </div>
            </div>

            <div className="metric-card">
              <h3>Acurácia Recente</h3>
              <div className="metric-value">{metrics.recentAccuracy.toFixed(2)} por cento</div>
              <div className="metric-detail">Últimas 20 previsões</div>
            </div>

            <div className="metric-card">
              <h3>Confiança Média</h3>
              <div className="metric-value">{metrics.averageRating.toFixed(2)} de 5</div>
              <div className={`metric-trend ${metrics.trend}`}>
                Tendência: {metrics.trend === 'improving' ? 'Melhorando' : metrics.trend === 'declining' ? 'Piorando' : 'Estável'}
              </div>
            </div>

            <div className="metric-card">
              <h3>Total de Feedback</h3>
              <div className="metric-value">{metrics.totalFeedback}</div>
              <div className="metric-detail">Registros de feedback</div>
            </div>
          </div>
        )}

        {activeTab === 'trend' && (
          <div className="trend-section">
            <h3>Evolução da Acurácia (30 dias)</h3>
            <div className="trend-chart">
              {accuracyTrend && accuracyTrend.length > 0 ? (
                <div className="trend-list">
                  {accuracyTrend.map((point: AccuracyPoint, idx: number) => (
                    <div key={idx} className="trend-item">
                      <span className="trend-date">{new Date(point.date).toLocaleDateString('pt-BR')}</span>
                      <div className="trend-bar">
                        <div
                          className="trend-fill"
                          style={{ width: `${point.accuracy}%` }}
                        />
                      </div>
                      <span className="trend-value">{point.accuracy.toFixed(1)} por cento</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p>Sem dados de tendência disponíveis</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'sync' && (
          <div className="sync-section">
            <div className="sync-card">
              <h3>Status de Sincronização</h3>
              <div className="sync-status">
                <p>
                  <strong>Status:</strong> {syncStatus.status === 'completed' ? 'Concluído' : syncStatus.status === 'syncing' ? 'Sincronizando' : 'Erro'}
                </p>
                <p>
                  <strong>Última Sincronização:</strong> {new Date(syncStatus.lastSync).toLocaleString('pt-BR')}
                </p>
                <p>
                  <strong>Total de Sorteios:</strong> {syncStatus.totalDraws}
                </p>
                <p>
                  <strong>Novos Sorteios:</strong> {syncStatus.newDraws}
                </p>
                {syncStatus.errorMessage && (
                  <p className="error-message">
                    <strong>Erro:</strong> {syncStatus.errorMessage}
                  </p>
                )}
              </div>
            </div>

            <div className="statistics-card">
              <h3>Estatísticas dos Sorteios</h3>
              <div className="statistics">
                <div className="stat-item">
                  <h4>Números Mais Frequentes</h4>
                  <div className="number-list">
                    {statistics.mostFrequent.map((num: number) => (
                      <span key={num} className="number-badge">
                        {num}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="stat-item">
                  <h4>Números Menos Frequentes</h4>
                  <div className="number-list">
                    {statistics.leastFrequent.map((num: number) => (
                      <span key={num} className="number-badge less-frequent">
                        {num}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="stat-item">
                  <h4>Gap Médio Entre Sorteios</h4>
                  <p className="gap-value">{statistics.averageGap.toFixed(1)} dias</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'feedback' && (
          <div className="feedback-section">
            <h3>Feedback Recente</h3>
            <div className="feedback-list">
              {recentFeedback && recentFeedback.length > 0 ? (
                recentFeedback.map((fb: any, idx: number) => (
                  <div key={idx} className="feedback-item">
                    <div className="feedback-header">
                      <span className={`feedback-type ${fb.feedbackType}`}>
                        {fb.feedbackType === 'correct' ? 'Correto' : fb.feedbackType === 'incorrect' ? 'Incorreto' : 'Parcial'}
                      </span>
                      {fb.rating && <span className="feedback-rating">Avaliação: {fb.rating} de 5</span>}
                    </div>
                    {fb.notes && <p className="feedback-notes">{fb.notes}</p>}
                    <p className="feedback-date">{new Date(fb.createdAt).toLocaleString('pt-BR')}</p>
                  </div>
                ))
              ) : (
                <p>Sem feedback registrado ainda</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
