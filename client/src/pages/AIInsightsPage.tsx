import { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertCircle, TrendingUp, Zap, Clock, RefreshCw } from 'lucide-react';

/**
 * Página de Insights da IA com análises em tempo real
 */
export default function AIInsightsPage() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30); // segundos

  // Queries
  const statusQuery = trpc.aiAnalysisControl.getStatus.useQuery();
  const historyQuery = trpc.aiAnalysisControl.getHistory.useQuery();
  const recommendationsQuery = trpc.aiAnalysisControl.getRecommendations.useQuery();
  const anomaliesQuery = trpc.aiAnalysisControl.detectAnomalies.useQuery();

  // Mutations
  const runNowMutation = trpc.aiAnalysisControl.runNow.useMutation();
  const initializeMutation = trpc.aiAnalysisControl.initialize.useMutation();

  // Auto-refresh
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      statusQuery.refetch();
      historyQuery.refetch();
      recommendationsQuery.refetch();
      anomaliesQuery.refetch();
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, statusQuery, historyQuery, recommendationsQuery, anomaliesQuery]);

  const handleRunNow = async () => {
    try {
      await runNowMutation.mutateAsync();
      statusQuery.refetch();
      historyQuery.refetch();
    } catch (error) {
      console.error('Erro ao executar análise:', error);
    }
  };

  const handleInitialize = async () => {
    try {
      await initializeMutation.mutateAsync({ intervalMinutes: 60 });
      statusQuery.refetch();
    } catch (error) {
      console.error('Erro ao inicializar:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      case 'low':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Insights da IA</h1>
          <p className="text-gray-500 mt-2">Análises em tempo real e recomendações automáticas</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={autoRefresh ? 'default' : 'outline'}
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {autoRefresh ? 'Auto' : 'Manual'}
          </Button>
          <Button onClick={handleRunNow} disabled={runNowMutation.isPending}>
            <Zap className="w-4 h-4 mr-2" />
            Analisar Agora
          </Button>
        </div>
      </div>

      {/* Status Card */}
      {statusQuery.data && (
        <Card>
          <CardHeader>
            <CardTitle>Status da Análise Contínua</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <p className="text-lg font-bold">
                  {statusQuery.data.isRunning ? (
                    <span className="text-green-600">● Ativa</span>
                  ) : (
                    <span className="text-red-600">● Inativa</span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Intervalo</p>
                <p className="text-lg font-bold">{statusQuery.data.analysisInterval} min</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Última Análise</p>
                <p className="text-sm">
                  {statusQuery.data.lastAnalysisTime
                    ? new Date(statusQuery.data.lastAnalysisTime).toLocaleString('pt-BR')
                    : 'Nunca'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Próxima Análise</p>
                <p className="text-sm">
                  {statusQuery.data.webhookStatus?.continuousAnalysisActive
                    ? 'Em ' + statusQuery.data.analysisInterval + ' min'
                    : 'Não agendada'}
                </p>
              </div>
            </div>

            {!statusQuery.data.isRunning && (
              <Button
                className="mt-4"
                onClick={handleInitialize}
                disabled={initializeMutation.isPending}
              >
                <Zap className="w-4 h-4 mr-2" />
                Iniciar Análise Contínua
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="anomalies">
        <TabsList>
          <TabsTrigger value="anomalies">Anomalias</TabsTrigger>
          <TabsTrigger value="recommendations">Recomendações</TabsTrigger>
          <TabsTrigger value="history">Histórico</TabsTrigger>
        </TabsList>

        {/* Anomalias */}
        <TabsContent value="anomalies" className="space-y-4">
          {anomaliesQuery.data && 'anomalies' in anomaliesQuery.data && Array.isArray((anomaliesQuery.data as any).anomalies) && (anomaliesQuery.data as any).anomalies.length > 0 ? (
            <div className="space-y-3">
              {(anomaliesQuery.data.anomalies as any[]).map((anomaly: any, idx: number) => (
                <Card key={idx}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <AlertCircle className="w-5 h-5 mt-1 flex-shrink-0 text-yellow-600" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <p className="font-medium capitalize">{anomaly.type}</p>
                          <Badge variant={getSeverityColor(anomaly.severity)}>
                            {anomaly.severity}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{anomaly.message}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6 text-center text-gray-500">
                Nenhuma anomalia detectada
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Recomendações */}
        <TabsContent value="recommendations" className="space-y-4">
          {recommendationsQuery.data?.recommendations ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recomendações da IA</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap text-sm text-gray-700">
                    {recommendationsQuery.data.recommendations}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6 text-center text-gray-500">
                Nenhuma recomendação disponível
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Histórico */}
        <TabsContent value="history" className="space-y-4">
          {historyQuery.data && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Histórico de Análises</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Total de Análises</p>
                      <p className="text-2xl font-bold">{historyQuery.data.totalAnalyses}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Última Análise</p>
                      <p className="text-sm">
                        {historyQuery.data.lastAnalysis
                          ? new Date(historyQuery.data.lastAnalysis).toLocaleString('pt-BR')
                          : 'Nunca'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Próxima Análise</p>
                      <p className="text-sm">
                        {historyQuery.data.nextAnalysis
                          ? new Date(historyQuery.data.nextAnalysis).toLocaleString('pt-BR')
                          : 'Não agendada'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        historyQuery.data.status === 'active'
                          ? 'bg-green-600'
                          : 'bg-gray-400'
                      }`}
                    />
                    <span className="capitalize font-medium">{historyQuery.data.status}</span>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Auto-Refresh Control */}
      {autoRefresh && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Auto-Refresh</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Clock className="w-4 h-4 text-gray-500" />
              <input
                type="range"
                min="10"
                max="120"
                step="10"
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
                className="flex-1"
              />
              <span className="text-sm text-gray-600 w-16">{refreshInterval}s</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
