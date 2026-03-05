import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function BrainMetrics() {
  const [selectedTab, setSelectedTab] = useState("overview");

  // Dados simulados para demonstração
  const modelConfidence = [
    { model: "Bayesian", confidence: 0.85, weight: 0.35 },
    { model: "Markov", confidence: 0.78, weight: 0.25 },
    { model: "Ensemble", confidence: 0.82, weight: 0.25 },
    { model: "Seasonality", confidence: 0.71, weight: 0.15 },
  ];

  const accuracyEvolution = [
    { draw: 1, accuracy: 0.45 },
    { draw: 2, accuracy: 0.52 },
    { draw: 3, accuracy: 0.48 },
    { draw: 4, accuracy: 0.61 },
    { draw: 5, accuracy: 0.58 },
    { draw: 6, accuracy: 0.65 },
    { draw: 7, accuracy: 0.72 },
    { draw: 8, accuracy: 0.68 },
    { draw: 9, accuracy: 0.75 },
    { draw: 10, accuracy: 0.78 },
  ];

  const cycleData = [
    { period: "Quente", duration: 15, frequency: 8.5 },
    { period: "Neutro", duration: 22, frequency: 6.2 },
    { period: "Frio", duration: 18, frequency: 4.8 },
    { period: "Quente", duration: 12, frequency: 8.9 },
  ];

  const markovCorrelations = [
    { from: 1, to: 5, strength: 0.78 },
    { from: 5, to: 10, strength: 0.65 },
    { from: 10, to: 15, strength: 0.72 },
    { from: 15, to: 20, strength: 0.58 },
    { from: 20, to: 25, strength: 0.81 },
  ];

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">🧠 Métricas do Cérebro IA</h1>
          <p className="text-gray-400">Monitoramento em tempo real do desempenho e evolução do sistema de aprendizagem</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Confiança Média</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">79%</div>
              <p className="text-xs text-green-400 mt-1">↑ 5% vs semana anterior</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Acurácia Atual</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">78%</div>
              <p className="text-xs text-green-400 mt-1">↑ 12% vs baseline</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Melhor Modelo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Bayesian</div>
              <p className="text-xs text-gray-400 mt-1">85% confiança</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Ciclo Atual</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Quente</div>
              <p className="text-xs text-orange-400 mt-1">Frequência alta</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="bg-gray-900 border-b border-gray-800">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="models">Modelos</TabsTrigger>
            <TabsTrigger value="accuracy">Acurácia</TabsTrigger>
            <TabsTrigger value="cycles">Ciclos</TabsTrigger>
            <TabsTrigger value="correlations">Correlações</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="bg-gray-900 border-gray-800">
                <CardHeader>
                  <CardTitle>Confiança por Modelo</CardTitle>
                  <CardDescription>Nível de confiança e peso de cada modelo</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={modelConfidence}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis dataKey="model" stroke="#999" />
                      <YAxis stroke="#999" />
                      <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #333" }} />
                      <Legend />
                      <Bar dataKey="confidence" fill="#3b82f6" name="Confiança" />
                      <Bar dataKey="weight" fill="#10b981" name="Peso" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-gray-900 border-gray-800">
                <CardHeader>
                  <CardTitle>Status do Cérebro</CardTitle>
                  <CardDescription>Saúde geral do sistema</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-gray-400">Processamento</span>
                      <span className="text-sm font-semibold">92%</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: "92%" }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-gray-400">Aprendizagem</span>
                      <span className="text-sm font-semibold">78%</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: "78%" }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-gray-400">Adaptação</span>
                      <span className="text-sm font-semibold">85%</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: "85%" }}></div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-800">
                    <p className="text-xs text-gray-500">Última atualização: há 2 minutos</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Models Tab */}
          <TabsContent value="models" className="space-y-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle>Desempenho dos Modelos</CardTitle>
                <CardDescription>Comparativo de confiança e peso de cada modelo</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {modelConfidence.map((model) => (
                    <div key={model.model} className="border-b border-gray-800 pb-4 last:border-b-0">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold">{model.model}</span>
                        <span className="text-sm text-gray-400">{(model.confidence * 100).toFixed(0)}% confiança</span>
                      </div>
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <p className="text-xs text-gray-500 mb-1">Confiança</p>
                          <div className="w-full bg-gray-800 rounded-full h-2">
                            <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${model.confidence * 100}%` }}></div>
                          </div>
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-gray-500 mb-1">Peso</p>
                          <div className="w-full bg-gray-800 rounded-full h-2">
                            <div className="bg-green-500 h-2 rounded-full" style={{ width: `${model.weight * 100}%` }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Accuracy Tab */}
          <TabsContent value="accuracy" className="space-y-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle>Evolução de Acurácia</CardTitle>
                <CardDescription>Tendência de melhoria do sistema ao longo dos sorteios</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={accuracyEvolution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="draw" stroke="#999" />
                    <YAxis stroke="#999" domain={[0, 1]} />
                    <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #333" }} />
                    <Legend />
                    <Line type="monotone" dataKey="accuracy" stroke="#3b82f6" strokeWidth={2} name="Acurácia" dot={{ fill: "#3b82f6" }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Cycles Tab */}
          <TabsContent value="cycles" className="space-y-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle>Análise de Ciclos</CardTitle>
                <CardDescription>Períodos quente/frio/neutro detectados</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={cycleData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="period" stroke="#999" />
                    <YAxis stroke="#999" />
                    <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #333" }} />
                    <Legend />
                    <Bar dataKey="duration" fill="#f59e0b" name="Duração (sorteios)" />
                    <Bar dataKey="frequency" fill="#10b981" name="Frequência Média" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Correlations Tab */}
          <TabsContent value="correlations" className="space-y-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle>Correlações Markov</CardTitle>
                <CardDescription>Força de transição entre números</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {markovCorrelations.map((corr, idx) => (
                    <div key={idx} className="flex items-center gap-4">
                      <div className="flex items-center gap-2 min-w-fit">
                        <span className="font-semibold text-blue-400">{corr.from}</span>
                        <span className="text-gray-500">→</span>
                        <span className="font-semibold text-blue-400">{corr.to}</span>
                      </div>
                      <div className="flex-1">
                        <div className="w-full bg-gray-800 rounded-full h-2">
                          <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${corr.strength * 100}%` }}></div>
                        </div>
                      </div>
                      <span className="text-sm text-gray-400 min-w-fit">{(corr.strength * 100).toFixed(0)}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
