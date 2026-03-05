import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Download, Settings } from "lucide-react";
import { useLocation } from "wouter";

export default function Profile() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: games, isLoading: gamesLoading } = trpc.games.list.useQuery();
  const { data: preferences } = trpc.preferences.get.useQuery();
  const { data: notifications } = trpc.notifications.list.useQuery();

  if (!user) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Faça login para acessar seu perfil</h1>
          <Button onClick={() => setLocation("/")}>Voltar</Button>
        </div>
      </div>
    );
  }

  // Dados simulados para gráficos
  const performanceData = [
    { mes: "Jan", acertos: 2, tentativas: 10 },
    { mes: "Fev", acertos: 3, tentativas: 12 },
    { mes: "Mar", acertos: 4, tentativas: 15 },
    { mes: "Abr", acertos: 3, tentativas: 14 },
    { mes: "Mai", acertos: 5, tentativas: 16 },
    { mes: "Jun", acertos: 6, tentativas: 18 },
  ];

  const strategyStats = [
    { nome: "Híbrida", jogos: 24, acertos: 8, roi: 45 },
    { nome: "Intermediária", jogos: 18, acertos: 6, roi: 52 },
    { nome: "Completa", jogos: 12, acertos: 5, roi: 38 },
    { nome: "Extra", jogos: 8, acertos: 3, roi: 28 },
  ];

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Meu Perfil</h1>
            <p className="text-gray-400">
              Bem-vindo, <span className="text-blue-400 font-semibold">{user.name || "Usuário"}</span>
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setLocation("/settings")}
            className="gap-2"
          >
            <Settings className="w-4 h-4" />
            Configurações
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gray-900 border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Total de Jogos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{games?.length || 0}</div>
              <p className="text-xs text-gray-500">gerados até agora</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Taxa de Acerto</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-400">42%</div>
              <p className="text-xs text-gray-500">últimos 30 dias</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">ROI Médio</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-400">+41%</div>
              <p className="text-xs text-gray-500">retorno sobre investimento</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Notificações</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{notifications?.length || 0}</div>
              <p className="text-xs text-gray-500">não lidas</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="performance" className="mb-8">
          <TabsList className="bg-gray-900 border-gray-700">
            <TabsTrigger value="performance">Desempenho</TabsTrigger>
            <TabsTrigger value="strategies">Estratégias</TabsTrigger>
            <TabsTrigger value="games">Meus Jogos</TabsTrigger>
            <TabsTrigger value="notifications">Notificações</TabsTrigger>
          </TabsList>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-4">
            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle>Evolução de Acertos</CardTitle>
                <CardDescription>Últimos 6 meses</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="mes" stroke="#999" />
                    <YAxis stroke="#999" />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #333" }}
                      labelStyle={{ color: "#fff" }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="acertos" stroke="#3b82f6" strokeWidth={2} />
                    <Line type="monotone" dataKey="tentativas" stroke="#6b7280" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Strategies Tab */}
          <TabsContent value="strategies" className="space-y-4">
            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle>Desempenho por Estratégia</CardTitle>
                <CardDescription>Comparativo de todas as estratégias utilizadas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {strategyStats.map((stat) => (
                    <div key={stat.nome} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                      <div>
                        <p className="font-semibold">{stat.nome}</p>
                        <p className="text-sm text-gray-400">{stat.jogos} jogos • {stat.acertos} acertos</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-400">+{stat.roi}%</p>
                        <p className="text-xs text-gray-500">ROI</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Games Tab */}
          <TabsContent value="games" className="space-y-4">
            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle>Meus Jogos Gerados</CardTitle>
                <CardDescription>{games?.length || 0} jogos no total</CardDescription>
              </CardHeader>
              <CardContent>
                {gamesLoading ? (
                  <p className="text-gray-400">Carregando...</p>
                ) : games && games.length > 0 ? (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {games.slice(0, 10).map((game: any, idx: number) => (
                      <div key={idx} className="p-3 bg-gray-800 rounded-lg flex items-center justify-between">
                        <div>
                          <p className="font-semibold">Jogo #{idx + 1}</p>
                          <p className="text-sm text-gray-400">
                            {game.numbers?.slice(0, 5).join(", ")}... • Estratégia: {game.strategyId}
                          </p>
                        </div>
                        <Button size="sm" variant="outline" className="gap-2">
                          <Download className="w-4 h-4" />
                          Exportar
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400">Nenhum jogo gerado ainda</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-4">
            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle>Notificações Recentes</CardTitle>
                <CardDescription>Últimas atualizações e alertas</CardDescription>
              </CardHeader>
              <CardContent>
                {notifications && notifications.length > 0 ? (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {notifications.slice(0, 10).map((notif: any, idx: number) => (
                      <div key={idx} className="p-3 bg-gray-800 rounded-lg border-l-4 border-blue-500">
                        <p className="font-semibold text-sm">{notif.title}</p>
                        <p className="text-sm text-gray-400 mt-1">{notif.message}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(notif.createdAt).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400">Nenhuma notificação</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
