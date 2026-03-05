import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, CheckCircle, Clock, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Página de Admin Dashboard para Webhooks
 * Mostra estatísticas de sincronização, logs e histórico de ajustes
 */

interface WebhookLog {
  webhookId: string;
  drawNumber: number;
  status: "success" | "failed" | "pending";
  accuracy: number;
  reward: number;
  adjustments: number;
  timestamp: string;
  error?: string;
}

interface WebhookStats {
  total: number;
  successful: number;
  failed: number;
  pending: number;
  successRate: number;
  averageProcessingTime: number;
}

export default function AdminWebhooks() {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState<WebhookStats | null>(null);
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Simular dados de webhooks
  useEffect(() => {
    const fetchWebhookData = () => {
      // Em produção, chamar APIs tRPC reais
      const mockStats: WebhookStats = {
        total: 127,
        successful: 121,
        failed: 3,
        pending: 3,
        successRate: 95.3,
        averageProcessingTime: 1.2,
      };

      const mockLogs: WebhookLog[] = [
        {
          webhookId: "webhook_1772248889_abc123",
          drawNumber: 3127,
          status: "success",
          accuracy: 0.87,
          reward: 0.85,
          adjustments: 5,
          timestamp: new Date().toISOString(),
        },
        {
          webhookId: "webhook_1772248800_def456",
          drawNumber: 3126,
          status: "success",
          accuracy: 0.82,
          reward: 0.78,
          adjustments: 4,
          timestamp: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          webhookId: "webhook_1772248700_ghi789",
          drawNumber: 3125,
          status: "failed",
          accuracy: 0,
          reward: 0,
          adjustments: 0,
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          error: "Timeout ao processar sorteio",
        },
      ];

      setStats(mockStats);
      setLogs(mockLogs);
      setLoading(false);
    };

    fetchWebhookData();

    // Auto-refresh a cada 30 segundos se ativado
    let interval: NodeJS.Timeout | undefined;
    if (autoRefresh) {
      interval = setInterval(fetchWebhookData, 30000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <Card className="p-8 bg-gray-900 border-gray-700">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <h1 className="text-2xl font-bold mb-2">Acesso Negado</h1>
          <p className="text-gray-400">Apenas administradores podem acessar esta página.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">🧠 Dashboard de Webhooks</h1>
          <p className="text-gray-400">Monitorar sincronização automática e ajustes de pesos do cérebro IA</p>
        </div>

        {/* Estatísticas Principais */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            <Card className="p-6 bg-gray-900 border-gray-700">
              <div className="text-sm text-gray-400 mb-2">Total de Webhooks</div>
              <div className="text-3xl font-bold text-blue-400">{stats.total}</div>
            </Card>

            <Card className="p-6 bg-gray-900 border-gray-700">
              <div className="text-sm text-gray-400 mb-2">Bem-sucedidos</div>
              <div className="text-3xl font-bold text-green-400">{stats.successful}</div>
            </Card>

            <Card className="p-6 bg-gray-900 border-gray-700">
              <div className="text-sm text-gray-400 mb-2">Falhados</div>
              <div className="text-3xl font-bold text-red-400">{stats.failed}</div>
            </Card>

            <Card className="p-6 bg-gray-900 border-gray-700">
              <div className="text-sm text-gray-400 mb-2">Taxa de Sucesso</div>
              <div className="text-3xl font-bold text-purple-400">{stats.successRate.toFixed(1)}%</div>
            </Card>

            <Card className="p-6 bg-gray-900 border-gray-700">
              <div className="text-sm text-gray-400 mb-2">Tempo Médio</div>
              <div className="text-3xl font-bold text-yellow-400">{stats.averageProcessingTime.toFixed(2)}s</div>
            </Card>
          </div>
        )}

        {/* Controles */}
        <div className="flex gap-4 mb-8">
          <Button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={autoRefresh ? "bg-green-600 hover:bg-green-700" : "bg-gray-700 hover:bg-gray-600"}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {autoRefresh ? "Auto-refresh Ativo" : "Auto-refresh Desativo"}
          </Button>

          <Button className="bg-blue-600 hover:bg-blue-700">
            <RefreshCw className="w-4 h-4 mr-2" />
            Sincronizar Agora
          </Button>

          <Button className="bg-red-600 hover:bg-red-700">
            <Trash2 className="w-4 h-4 mr-2" />
            Limpar Logs
          </Button>
        </div>

        {/* Abas */}
        <Tabs defaultValue="logs" className="w-full">
          <TabsList className="bg-gray-900 border-b border-gray-700">
            <TabsTrigger value="logs">Histórico de Logs</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="adjustments">Ajustes de Pesos</TabsTrigger>
          </TabsList>

          {/* Aba: Histórico de Logs */}
          <TabsContent value="logs" className="mt-6">
            <Card className="bg-gray-900 border-gray-700">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-gray-400">Webhook ID</th>
                      <th className="px-6 py-3 text-left text-gray-400">Sorteio</th>
                      <th className="px-6 py-3 text-left text-gray-400">Status</th>
                      <th className="px-6 py-3 text-left text-gray-400">Acurácia</th>
                      <th className="px-6 py-3 text-left text-gray-400">Ajustes</th>
                      <th className="px-6 py-3 text-left text-gray-400">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.webhookId} className="border-b border-gray-800 hover:bg-gray-800">
                        <td className="px-6 py-3 font-mono text-xs text-gray-300">{log.webhookId.substring(0, 20)}...</td>
                        <td className="px-6 py-3 text-white">{log.drawNumber}</td>
                        <td className="px-6 py-3">
                          <span
                            className={`flex items-center gap-2 ${
                              log.status === "success"
                                ? "text-green-400"
                                : log.status === "failed"
                                  ? "text-red-400"
                                  : "text-yellow-400"
                            }`}
                          >
                            {log.status === "success" && <CheckCircle className="w-4 h-4" />}
                            {log.status === "failed" && <AlertCircle className="w-4 h-4" />}
                            {log.status === "pending" && <Clock className="w-4 h-4" />}
                            {log.status.charAt(0).toUpperCase() + log.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-blue-400">{(log.accuracy * 100).toFixed(1)}%</td>
                        <td className="px-6 py-3 text-purple-400">{log.adjustments}</td>
                        <td className="px-6 py-3 text-gray-400 text-xs">
                          {new Date(log.timestamp).toLocaleString("pt-BR")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          {/* Aba: Performance */}
          <TabsContent value="performance" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6 bg-gray-900 border-gray-700">
                <h3 className="text-lg font-bold mb-4">Taxa de Sucesso por Hora</h3>
                <div className="h-64 bg-gray-800 rounded flex items-center justify-center text-gray-500">
                  [Gráfico de Taxa de Sucesso]
                </div>
              </Card>

              <Card className="p-6 bg-gray-900 border-gray-700">
                <h3 className="text-lg font-bold mb-4">Tempo de Processamento</h3>
                <div className="h-64 bg-gray-800 rounded flex items-center justify-center text-gray-500">
                  [Gráfico de Tempo]
                </div>
              </Card>

              <Card className="p-6 bg-gray-900 border-gray-700">
                <h3 className="text-lg font-bold mb-4">Distribuição de Status</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-green-400">✓ Sucesso</span>
                    <div className="w-48 bg-gray-700 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: "95%" }}></div>
                    </div>
                    <span className="text-sm text-gray-400">95%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-red-400">✗ Falha</span>
                    <div className="w-48 bg-gray-700 rounded-full h-2">
                      <div className="bg-red-500 h-2 rounded-full" style={{ width: "3%" }}></div>
                    </div>
                    <span className="text-sm text-gray-400">3%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-yellow-400">⏳ Pendente</span>
                    <div className="w-48 bg-gray-700 rounded-full h-2">
                      <div className="bg-yellow-500 h-2 rounded-full" style={{ width: "2%" }}></div>
                    </div>
                    <span className="text-sm text-gray-400">2%</span>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gray-900 border-gray-700">
                <h3 className="text-lg font-bold mb-4">Acurácia Média</h3>
                <div className="text-5xl font-bold text-blue-400 mb-4">84.5%</div>
                <p className="text-gray-400 text-sm">Baseado nos últimos 50 webhooks processados</p>
              </Card>
            </div>
          </TabsContent>

          {/* Aba: Ajustes de Pesos */}
          <TabsContent value="adjustments" className="mt-6">
            <Card className="p-6 bg-gray-900 border-gray-700">
              <h3 className="text-lg font-bold mb-4">Histórico de Ajustes de Pesos do Modelo</h3>
              <div className="space-y-4">
                {[
                  { model: "Bayesian Network", change: "+0.15", impact: "Melhoria de 2.3%" },
                  { model: "Markov Chains", change: "-0.08", impact: "Redução de 1.1%" },
                  { model: "Ensemble Voting", change: "+0.22", impact: "Melhoria de 3.5%" },
                  { model: "Anomaly Detection", change: "+0.12", impact: "Melhoria de 1.8%" },
                  { model: "Seasonality Model", change: "-0.05", impact: "Redução de 0.7%" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-gray-800 rounded border border-gray-700">
                    <div>
                      <div className="font-semibold text-white">{item.model}</div>
                      <div className="text-sm text-gray-400">Último ajuste: há 2 horas</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${item.change.startsWith("+") ? "text-green-400" : "text-red-400"}`}>
                        {item.change}
                      </div>
                      <div className="text-sm text-gray-400">{item.impact}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
