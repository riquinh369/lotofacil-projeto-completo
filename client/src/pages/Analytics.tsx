import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, Activity, Zap } from "lucide-react";

// Dados simulados de frequência
const frequencyData = [
  { number: 1, frequency: 45, percentage: 7.2 },
  { number: 2, frequency: 52, percentage: 8.3 },
  { number: 3, frequency: 38, percentage: 6.1 },
  { number: 4, frequency: 61, percentage: 9.8 },
  { number: 5, frequency: 48, percentage: 7.7 },
  { number: 6, frequency: 55, percentage: 8.8 },
  { number: 7, frequency: 42, percentage: 6.7 },
  { number: 8, frequency: 59, percentage: 9.5 },
  { number: 9, frequency: 51, percentage: 8.2 },
  { number: 10, frequency: 46, percentage: 7.4 },
  { number: 11, frequency: 53, percentage: 8.5 },
  { number: 12, frequency: 49, percentage: 7.9 },
  { number: 13, frequency: 57, percentage: 9.1 },
  { number: 14, frequency: 44, percentage: 7.1 },
  { number: 15, frequency: 60, percentage: 9.6 },
];

// Dados de ciclos temporais
const cycleData = [
  { week: "Sem 1", expansion: 8, contraction: 5, stable: 2 },
  { week: "Sem 2", expansion: 10, contraction: 3, stable: 2 },
  { week: "Sem 3", expansion: 7, contraction: 6, stable: 2 },
  { week: "Sem 4", expansion: 9, contraction: 4, stable: 2 },
  { week: "Sem 5", expansion: 11, contraction: 2, stable: 2 },
  { week: "Sem 6", expansion: 6, contraction: 8, stable: 1 },
  { week: "Sem 7", expansion: 5, contraction: 9, stable: 1 },
  { week: "Sem 8", expansion: 8, contraction: 5, stable: 2 },
];

// Dados de confiança do cérebro
const confidenceData = [
  { draw: "3610", confidence: 65, accuracy: 58 },
  { draw: "3615", confidence: 68, accuracy: 62 },
  { draw: "3620", confidence: 71, accuracy: 65 },
  { draw: "3625", confidence: 74, accuracy: 68 },
  { draw: "3630", confidence: 76, accuracy: 71 },
  { draw: "3635", confidence: 78, accuracy: 72 },
  { draw: "3640", confidence: 76, accuracy: 70 },
  { draw: "3645", confidence: 78, accuracy: 73 },
];

// Dados de distribuição
const distributionData = [
  { name: "Pares", value: 52, color: "#10b981" },
  { name: "Ímpares", value: 48, color: "#a855f7" },
];

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

export default function Analytics() {
  return (
    <div className="space-y-6 py-8">
      <h3 className="text-2xl font-bold text-white">Análise e Gráficos</h3>

      <Tabs defaultValue="frequencia" className="w-full">
        <TabsList className="bg-gray-900 border-gray-800 grid w-full grid-cols-4">
          <TabsTrigger value="frequencia">Frequência</TabsTrigger>
          <TabsTrigger value="ciclos">Ciclos</TabsTrigger>
          <TabsTrigger value="confianca">Confiança IA</TabsTrigger>
          <TabsTrigger value="distribuicao">Distribuição</TabsTrigger>
        </TabsList>

        {/* TAB 1: FREQUÊNCIA */}
        <TabsContent value="frequencia" className="space-y-4">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                Frequência de Números (Últimos 600+ Sorteios)
              </CardTitle>
              <p className="text-gray-400 text-sm mt-2">
                Distribuição da frequência de cada número nos últimos sorteios
              </p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={frequencyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="number" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #4b5563" }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Bar dataKey="frequency" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white text-sm">Top 5 Números Mais Frequentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {frequencyData
                  .sort((a, b) => b.frequency - a.frequency)
                  .slice(0, 5)
                  .map((item, idx) => (
                    <div key={item.number} className="flex items-center justify-between p-3 bg-gray-800 rounded border border-gray-700">
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-blue-400">#{idx + 1}</span>
                        <span className="text-white font-semibold">Número {item.number}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-green-400 font-bold">{item.frequency}x</p>
                        <p className="text-gray-500 text-xs">{item.percentage}%</p>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: CICLOS */}
        <TabsContent value="ciclos" className="space-y-4">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-purple-500" />
                Ciclos Temporais (Expansão/Contração)
              </CardTitle>
              <p className="text-gray-400 text-sm mt-2">
                Análise de fases de expansão, contração e estabilidade ao longo do tempo
              </p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={cycleData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="week" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #4b5563" }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Legend />
                  <Bar dataKey="expansion" fill="#10b981" name="Expansão" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="contraction" fill="#ef4444" name="Contração" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="stable" fill="#f59e0b" name="Estável" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white text-sm">Fase Atual</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-4 bg-gradient-to-r from-green-900/30 to-emerald-900/30 rounded border border-green-700">
                <p className="text-green-400 font-semibold">Expansão</p>
                <p className="text-gray-400 text-sm mt-1">
                  O sistema está em fase de expansão com 10 números novos nos últimos 3 sorteios.
                </p>
              </div>
              <div className="p-4 bg-gray-800 rounded border border-gray-700">
                <p className="text-gray-400 text-sm">
                  <strong>Próxima fase prevista:</strong> Contração em 5-7 concursos
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: CONFIANÇA IA */}
        <TabsContent value="confianca" className="space-y-4">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                Evolução da Confiança do Cérebro IA
              </CardTitle>
              <p className="text-gray-400 text-sm mt-2">
                Confiança e precisão das recomendações ao longo dos sorteios
              </p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={confidenceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="draw" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #4b5563" }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="confidence"
                    stroke="#f59e0b"
                    name="Confiança"
                    strokeWidth={2}
                    dot={{ fill: "#f59e0b" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    stroke="#10b981"
                    name="Precisão"
                    strokeWidth={2}
                    dot={{ fill: "#10b981" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white text-sm">Métricas Atuais</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-800 rounded border border-gray-700">
                <p className="text-gray-400 text-xs">Confiança Atual</p>
                <p className="text-3xl font-bold text-yellow-400 mt-2">78%</p>
                <p className="text-gray-500 text-xs mt-1">↑ +2% em relação ao último</p>
              </div>
              <div className="p-4 bg-gray-800 rounded border border-gray-700">
                <p className="text-gray-400 text-xs">Precisão Atual</p>
                <p className="text-3xl font-bold text-green-400 mt-2">73%</p>
                <p className="text-gray-500 text-xs mt-1">↑ +3% em relação ao último</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: DISTRIBUIÇÃO */}
        <TabsContent value="distribuicao" className="space-y-4">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Distribuição Pares/Ímpares</CardTitle>
              <p className="text-gray-400 text-sm mt-2">
                Proporção média de números pares e ímpares nos jogos gerados
              </p>
            </CardHeader>
            <CardContent className="flex justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #4b5563" }}
                    labelStyle={{ color: "#fff" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white text-sm">Análise de Distribuição</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-4 bg-gray-800 rounded border border-gray-700">
                <p className="text-gray-400 text-sm mb-2">Equilíbrio Ideal</p>
                <p className="text-white font-semibold">7-8 Pares e 7-8 Ímpares</p>
                <p className="text-gray-500 text-xs mt-2">Nossos jogos mantêm 52% pares e 48% ímpares</p>
              </div>
              <div className="p-4 bg-gray-800 rounded border border-gray-700">
                <p className="text-gray-400 text-sm mb-2">Soma Média</p>
                <p className="text-white font-semibold">201 pontos</p>
                <p className="text-gray-500 text-xs mt-2">Ideal: 180-220 (Dentro do intervalo ✓)</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
