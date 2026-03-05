import React, { useEffect, useState } from 'react';
import { trpc } from '@/lib/trpc';
import './FloatingCards.css';

interface FloatingCardsProps {
  onClose?: () => void;
}

export const FloatingCards: React.FC<FloatingCardsProps> = ({ onClose }) => {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Fetch ML metrics
  const { data: metricsData, isLoading } = trpc.ml.performanceMetrics.useQuery(
    { strategyId: 1, lastNConcursos: 50 },
    { refetchInterval: 30000 } // Refetch every 30 seconds
  );

  useEffect(() => {
    if (metricsData) {
      setMetrics(metricsData);
      setLoading(false);
    }
  }, [metricsData]);

  if (!metrics && !isLoading) {
    return null;
  }

  const brainConfidence = metrics?.accuracy || 0.78;
  const analysisStatus = 'Tempo real';

  return (
    <div className="floating-cards">
      {/* Brain Card */}
      <div className="floating-card card-brain">
        <div className="card-header">
          <div className="card-icon">🧠</div>
          <div className="card-info">
            <p className="card-title">Cérebro IA</p>
            <p className="card-subtitle">{analysisStatus}</p>
          </div>
        </div>
        <div className="card-content">
          <div className="confidence-bar">
            <div 
              className="confidence-fill" 
              style={{ width: `${brainConfidence * 100}%` }}
            />
          </div>
          <p className="confidence-text">
            Confiança: {(brainConfidence * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Stats Card */}
      <div className="floating-card card-stats">
        <div className="card-header">
          <div className="card-icon">📊</div>
          <div className="card-info">
            <p className="card-title">Análise</p>
            <p className="card-subtitle">Tempo real</p>
          </div>
        </div>
        <div className="card-content">
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">Taxa Acerto</span>
              <span className="stat-value">{(metrics?.winRate * 100 || 0).toFixed(0)}%</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">ROI</span>
              <span className="stat-value">{(metrics?.roi * 100 || 0).toFixed(0)}%</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Sorteios</span>
              <span className="stat-value">{metrics?.totalDraws || 50}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Close Button */}
      <button
        className="floating-close"
        onClick={onClose}
        title="Fechar cards"
      >
        ×
      </button>
    </div>
  );
};
