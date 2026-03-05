import { useState, useEffect } from 'react';
import {
  Activity,
  CheckCircle,
  AlertCircle,
  Clock,
  TrendingUp,
  Zap,
  BarChart3,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export interface Action {
  id: string;
  type: 'analysis' | 'optimization' | 'monitoring' | 'research' | 'improvement';
  status: 'pending' | 'executing' | 'completed' | 'failed';
  description: string;
  tools: string[];
  startTime: number;
  endTime?: number;
  result?: any;
  error?: string;
}

export function AutonomousActionsDashboard() {
  const [actions, setActions] = useState<Action[]>([]);
  const [stats, setStats] = useState({
    totalActions: 0,
    completedActions: 0,
    failedActions: 0,
    avgExecutionTime: 0,
    successRate: 0,
  });
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'failed'>('all');

  useEffect(() => {
    // Simular carregamento de ações
    const mockActions: Action[] = [
      {
        id: 'action-1',
        type: 'optimization',
        status: 'completed',
        description: 'Otimizar estratégias de análise',
        tools: ['aiAutoImprovement', 'aiCommand'],
        startTime: Date.now() - 300000,
        endTime: Date.now() - 240000,
        result: { improvements: 12, performance: '+15%' },
      },
      {
        id: 'action-2',
        type: 'analysis',
        status: 'executing',
        description: 'Analisar padrões recentes',
        tools: ['aiTools.analyzePatterns'],
        startTime: Date.now() - 60000,
      },
      {
        id: 'action-3',
        type: 'research',
        status: 'completed',
        description: 'Pesquisar tendências de mercado',
        tools: ['aiAdvancedTools.searchWeb', 'aiAdvancedTools.searchNews'],
        startTime: Date.now() - 600000,
        endTime: Date.now() - 540000,
        result: { sources: 24, insights: 8 },
      },
      {
        id: 'action-4',
        type: 'monitoring',
        status: 'failed',
        description: 'Monitorar saúde do sistema',
        tools: ['aiAdvancedTools.getCommandStatistics'],
        startTime: Date.now() - 900000,
        endTime: Date.now() - 850000,
        error: 'Timeout na coleta de dados',
      },
    ];

    setActions(mockActions);

    // Calcular estatísticas
    const completed = mockActions.filter((a) => a.status === 'completed').length;
    const failed = mockActions.filter((a) => a.status === 'failed').length;
    const avgTime =
      mockActions
        .filter((a) => a.endTime)
        .reduce((sum, a) => sum + ((a.endTime || 0) - a.startTime), 0) /
      mockActions.filter((a) => a.endTime).length;

    setStats({
      totalActions: mockActions.length,
      completedActions: completed,
      failedActions: failed,
      avgExecutionTime: Math.round(avgTime / 1000),
      successRate: (completed / mockActions.length) * 100,
    });
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-900 text-green-100';
      case 'executing':
        return 'bg-blue-900 text-blue-100';
      case 'failed':
        return 'bg-red-900 text-red-100';
      case 'pending':
        return 'bg-yellow-900 text-yellow-100';
      default:
        return 'bg-gray-900 text-gray-100';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'optimization':
        return <Zap size={16} />;
      case 'analysis':
        return <BarChart3 size={16} />;
      case 'research':
        return <Activity size={16} />;
      case 'monitoring':
        return <TrendingUp size={16} />;
      default:
        return <Activity size={16} />;
    }
  };

  const filteredActions = actions.filter((a) => {
    if (filter === 'all') return true;
    return a.status === filter;
  });

  const executionTime = (action: Action) => {
    if (!action.endTime) return '-';
    const ms = action.endTime - action.startTime;
    return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <div className="w-full space-y-4">
      {/* Estatísticas */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card className="p-3 bg-slate-900 border-slate-700">
          <p className="text-xs text-gray-400">Total</p>
          <p className="text-xl font-bold text-blue-400">{stats.totalActions}</p>
        </Card>

        <Card className="p-3 bg-slate-900 border-slate-700">
          <p className="text-xs text-gray-400">Completas</p>
          <p className="text-xl font-bold text-green-400">{stats.completedActions}</p>
        </Card>

        <Card className="p-3 bg-slate-900 border-slate-700">
          <p className="text-xs text-gray-400">Falhas</p>
          <p className="text-xl font-bold text-red-400">{stats.failedActions}</p>
        </Card>

        <Card className="p-3 bg-slate-900 border-slate-700">
          <p className="text-xs text-gray-400">Taxa Sucesso</p>
          <p className="text-xl font-bold text-yellow-400">
            {Math.round(stats.successRate)}%
          </p>
        </Card>

        <Card className="p-3 bg-slate-900 border-slate-700">
          <p className="text-xs text-gray-400">Tempo Médio</p>
          <p className="text-xl font-bold text-purple-400">{stats.avgExecutionTime}s</p>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'pending', 'completed', 'failed'] as const).map((f) => (
          <Button
            key={f}
            variant={filter === f ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(f)}
            className={filter === f ? 'bg-blue-600' : ''}
          >
            {f === 'all' ? 'Todas' : f.charAt(0).toUpperCase() + f.slice(1)}
          </Button>
        ))}
      </div>

      {/* Lista de Ações */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredActions.length > 0 ? (
          filteredActions.map((action) => (
            <Card
              key={action.id}
              className="p-3 bg-slate-900 border-slate-700 hover:border-slate-600 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="text-blue-400">{getTypeIcon(action.type)}</div>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(action.status)}`}>
                      {action.status === 'executing' && (
                        <span className="inline-block animate-spin mr-1">⚙️</span>
                      )}
                      {action.status.charAt(0).toUpperCase() + action.status.slice(1)}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-white">{action.description}</p>

                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                    <Clock size={12} />
                    <span>{executionTime(action)}</span>
                    <span>•</span>
                    <span>{action.tools.length} ferramentas</span>
                  </div>

                  {action.result && (
                    <div className="mt-2 p-2 bg-slate-800 rounded text-xs text-gray-300">
                      {Object.entries(action.result).map(([key, value]) => (
                        <div key={key}>
                          <strong>{key}:</strong> {String(value)}
                        </div>
                      ))}
                    </div>
                  )}

                  {action.error && (
                    <div className="mt-2 p-2 bg-red-900/20 rounded text-xs text-red-300 flex items-start gap-2">
                      <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
                      <span>{action.error}</span>
                    </div>
                  )}
                </div>

                {action.status === 'completed' && (
                  <CheckCircle className="text-green-400 flex-shrink-0 mt-1" size={20} />
                )}
                {action.status === 'failed' && (
                  <AlertCircle className="text-red-400 flex-shrink-0 mt-1" size={20} />
                )}
                {action.status === 'executing' && (
                  <Activity className="text-blue-400 flex-shrink-0 mt-1 animate-pulse" size={20} />
                )}
              </div>
            </Card>
          ))
        ) : (
          <Card className="p-4 bg-slate-900 border-slate-700 text-center">
            <p className="text-gray-400">Nenhuma ação encontrada</p>
          </Card>
        )}
      </div>

      {/* Legenda */}
      <div className="text-xs text-gray-500 space-y-1">
        <p>
          <strong>Tipos:</strong> Otimização (⚡), Análise (📊), Pesquisa (🔍), Monitoramento
          (📈)
        </p>
        <p>
          <strong>Status:</strong> Pendente (⏳), Executando (⚙️), Completa (✓), Falha (✗)
        </p>
      </div>
    </div>
  );
}
