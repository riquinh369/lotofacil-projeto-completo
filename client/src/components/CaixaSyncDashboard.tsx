import React, { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Database, RefreshCw, TrendingUp, Calendar } from 'lucide-react';
import './CaixaSyncDashboard.css';

export const CaixaSyncDashboard: React.FC = () => {
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Queries
  const { data: syncStatus, refetch: refetchStatus } =
    trpc.caixa.getSyncStatus.useQuery(undefined, {
      refetchInterval: autoRefresh ? 60000 : false,
    });

  const { data: statistics } = trpc.caixa.getDrawsStatistics.useQuery(
    undefined,
    { refetchInterval: autoRefresh ? 120000 : false }
  );

  const startSyncMutation = trpc.caixa.startSync.useMutation({
    onSuccess: () => {
      refetchStatus();
    },
  });

  const stopSyncMutation = trpc.caixa.stopSync.useMutation({
    onSuccess: () => {
      refetchStatus();
    },
  });

  const handleStartSync = () => {
    startSyncMutation.mutate({ intervalHours: 24 });
  };

  const handleStopSync = () => {
    stopSyncMutation.mutate();
  };

  const getTopNumbers = () => {
    if (!statistics?.numberFrequency) return [];
    return Object.entries(statistics.numberFrequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([num]) => parseInt(num));
  };

  const getBottomNumbers = () => {
    if (!statistics?.numberFrequency) return [];
    return Object.entries(statistics.numberFrequency)
      .sort(([, a], [, b]) => a - b)
      .slice(0, 5)
      .map(([num]) => parseInt(num));
  };

  return (
    <div className="caixa-sync-dashboard">
      <div className="dashboard-header">
        <div className="header-title">
          <Database className="header-icon" />
          <h1>Dashboard de Sincronização - Caixa</h1>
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
          {!syncStatus?.isSyncing ? (
            <button
              className="btn-start"
              onClick={handleStartSync}
              disabled={startSyncMutation.isPending}
            >
              {startSyncMutation.isPending ? 'Iniciando...' : 'Iniciar Sincronização'}
            </button>
          ) : (
            <button
              className="btn-stop"
              onClick={handleStopSync}
              disabled={stopSyncMutation.isPending}
            >
              {stopSyncMutation.isPending ? 'Parando...' : 'Parar Sincronização'}
            </button>
          )}
        </div>
      </div>

      {/* Status de Sincronização */}
      <div className="sync-status">
        <div className={`status-indicator ${syncStatus?.isSyncing ? 'active' : 'idle'}`}>
          <RefreshCw size={16} className={syncStatus?.isSyncing ? 'spinning' : ''} />
          <span>{syncStatus?.isSyncing ? 'Sincronizando' : 'Inativo'}</span>
        </div>
        {syncStatus?.lastSyncTime && (
          <p className="last-sync">
            Última sincronização: {new Date(syncStatus.lastSyncTime).toLocaleString('pt-BR')}
          </p>
        )}
      </div>

      {/* Estatísticas Principais */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Database size={24} />
          </div>
          <div className="stat-content">
            <h3>Sorteios Sincronizados</h3>
            <p className="stat-value">{statistics?.totalDraws || 0}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Calendar size={24} />
          </div>
          <div className="stat-content">
            <h3>Período de Dados</h3>
            <p className="stat-value">
              {statistics?.dateRange?.start && statistics?.dateRange?.end
                ? `${statistics.dateRange.start} até ${statistics.dateRange.end}`
                : 'N/A'}
            </p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <h3>Prêmio Médio</h3>
            <p className="stat-value">
              R$ {(statistics?.averagePrize || 0).toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
              })}
            </p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <RefreshCw size={24} />
          </div>
          <div className="stat-content">
            <h3>Sorteios Acumulados</h3>
            <p className="stat-value">{statistics?.accumulatedCount || 0}</p>
          </div>
        </div>
      </div>

      {/* Números Mais Frequentes */}
      {statistics && (
        <div className="numbers-section">
          <div className="section-header">
            <h2>Números Mais Frequentes</h2>
            <p>Baseado em {statistics.totalDraws} sorteios</p>
          </div>

          <div className="numbers-grid">
            <div className="numbers-column">
              <h3>🔥 Top 10 Números</h3>
              <div className="numbers-display">
                {getTopNumbers().map((num) => {
                  const frequency = statistics.numberFrequency[num] || 0;
                  const percentage = ((frequency / statistics.totalDraws) * 100).toFixed(1);
                  return (
                    <div key={num} className="number-item top">
                      <div className="number-badge">{num}</div>
                      <div className="number-info">
                        <span className="frequency">{frequency}x</span>
                        <span className="percentage">{percentage}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="numbers-column">
              <h3>❄️ Números Menos Frequentes</h3>
              <div className="numbers-display">
                {getBottomNumbers().map((num) => {
                  const frequency = statistics.numberFrequency[num] || 0;
                  const percentage = ((frequency / statistics.totalDraws) * 100).toFixed(1);
                  return (
                    <div key={num} className="number-item bottom">
                      <div className="number-badge">{num}</div>
                      <div className="number-info">
                        <span className="frequency">{frequency}x</span>
                        <span className="percentage">{percentage}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Informações de Sincronização */}
      <div className="sync-info">
        <h3>ℹ️ Informações de Sincronização</h3>
        <ul>
          <li>
            <strong>Fonte:</strong> API Oficial da Caixa Econômica Federal
          </li>
          <li>
            <strong>Frequência:</strong> Sincronização automática a cada 24 horas
          </li>
          <li>
            <strong>Cache:</strong> Dados armazenados localmente para acesso rápido
          </li>
          <li>
            <strong>Atualização:</strong> Novos sorteios são processados automaticamente
          </li>
          <li>
            <strong>Precisão:</strong> Dados validados e limpos antes do armazenamento
          </li>
        </ul>
      </div>
    </div>
  );
};
