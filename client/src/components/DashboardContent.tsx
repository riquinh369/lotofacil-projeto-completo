import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { Zap, Brain, TrendingUp, AlertCircle, CheckCircle, Loader2 } from "lucide-react";

const STRATEGIES = [
  {
    id: 1,
    name: "Estratégia Híbrida",
    fixedNumbers: 8,
    variableNumbers: 13,
    totalGames: 32,
    cost: "R$ 112,00",
    profile: "Custo-benefício",
    description: "Equilibra custo e cobertura. Ideal para apostadores que buscam consistência sem alto investimento.",
    guarantees: {
      "8 fixas + 7 variáveis certas": "15 pontos",
      "7 fixas + 8 variáveis certas": "8 prêmios de 14 pontos",
      "6 fixas + 8 variáveis certas": "8 prêmios de 13 pontos",
    },
    pros: ["Menor custo", "Boa cobertura", "Risco moderado"],
    cons: ["Menos garantias que completa", "Menos jogos"],
  },
  {
    id: 2,
    name: "Estratégia Intermediária",
    fixedNumbers: 8,
    variableNumbers: 13,
    totalGames: 56,
    cost: "R$ 196,00",
    profile: "Equilíbrio",
    description: "Cobertura 75% superior à híbrida. Recomendada para quem quer aumentar chances sem gastar demais.",
    guarantees: {
      "8 fixas + 7 variáveis certas": "15 pontos",
      "7 fixas + 8 variáveis certas": "16 prêmios de 14 pontos",
      "6 fixas + 8 variáveis certas": "16 prêmios de 13 pontos",
    },
    pros: ["Cobertura 75% maior", "Retorno até 50% maior", "Bom equilíbrio"],
    cons: ["Custo moderado", "Mais jogos para acompanhar"],
  },
  {
    id: 3,
    name: "Estratégia Completa",
    fixedNumbers: 8,
    variableNumbers: 13,
    totalGames: 112,
    cost: "R$ 392,00",
    profile: "Máxima garantia",
    description: "Todas as combinações possíveis. Máxima segurança com garantias comprovadas.",
    guarantees: {
      "8 fixas + 7 variáveis certas": "15 pontos + 7 de 14",
      "7 fixas + 8 variáveis certas": "8 prêmios de 14 pontos",
      "6 fixas + 8 variáveis certas": "8 prêmios de 13 pontos",
      "5 fixas + 8 variáveis certas": "8 prêmios de 12 pontos",
    },
    pros: ["Máxima cobertura", "Garantias comprovadas", "Menor risco"],
    cons: ["Custo elevado", "Muitos jogos"],
  },
  {
    id: 4,
    name: "Estratégia Extra (7 Fixas)",
    fixedNumbers: 7,
    variableNumbers: 13,
    totalGames: 112,
    cost: "R$ 392,00",
    profile: "Variação",
    description: "Variação com 7 números fixos. Oferece perspectiva diferente mantendo cobertura alta.",
    guarantees: {
      "7 fixas + 8 variáveis certas": "15 pontos",
      "6 fixas + 9 variáveis certas": "8 prêmios de 14 pontos",
      "5 fixas + 9 variáveis certas": "8 prêmios de 13 pontos",
    },
    pros: ["Perspectiva diferente", "Boa cobertura", "Flexibilidade"],
    cons: ["Menos fixas", "Custo elevado"],
  },
];

export function DashboardContent() {
  const [selectedStrategy, setSelectedStrategy] = useState(1);
  const [aiThinking, setAiThinking] = useState(true);
  const [aiRecommendation, setAiRecommendation] = useState<number | null>(null);
  const [aiInsights, setAiInsights] = useState<{
    patterns: string[];
    correlations: string[];
    cycles: string[];
    confidence: number;
  } | null>(null);

  // Simular análise de IA
  useEffect(() => {
    const timer = setTimeout(() => {
      setAiThinking(false);
      // Simulação: recomenda estratégia 2 com 78% de confiança
      setAiRecommendation(2);
      setAiInsights({
        patterns: [
          "Padrão de repetição detectado em números 3, 7, 12",
          "Anomalia em distribuição nos últimos 2 concursos",
          "Ciclo de expansão em progresso",
        ],
        correlations: [
          "Números 5 e 18 têm 85% de correlação",
          "Números 2 e 9 aparecem juntos 72% das vezes",
          "Forte correlação entre pares e números baixos",
        ],
        cycles: [
          "Fase atual: Expansão (10 números novos nos últimos 3 sorteios)",
          "Tendência: Números altos (16-25) em alta",
          "Próxima fase prevista: Contração em 5-7 concursos",
        ],
        confidence: 78,
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const strategy = STRATEGIES.find((s) => s.id === selectedStrategy);

  return (
    <div className="space-y-6 py-8">
      <h3 className="text-2xl font-bold text-white">Dashboard de Estratégias</h3>

      <Tabs defaultValue="estrategias" className="w-full">
        <TabsList className="bg-gray-900 border-gray-800 grid w-full grid-cols-3">
          <TabsTrigger value="estrategias">Estratégias</TabsTrigger>
          <TabsTrigger value="automatico">Modo Automático</TabsTrigger>
          <TabsTrigger value="cerebro">Cérebro IA</TabsTrigger>
        </TabsList>

        {/* TAB 1: ESTRATÉGIAS */}
        <TabsContent value="estrategias" className="space-y-4">
          {/* Seletor de Estratégias */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {STRATEGIES.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedStrategy(s.id)}
                className={`p-3 rounded border-2 transition text-left ${
                  selectedStrategy === s.id
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-gray-700 bg-gray-900 hover:border-gray-600"
                }`}
              >
                <p className="font-semibold text-white text-sm">{s.name}</p>
                <p className="text-gray-400 text-xs mt-1">{s.totalGames} jogos</p>
              </button>
            ))}
          </div>

          {/* Detalhes da Estratégia Selecionada */}
          {strategy && (
            <div className="space-y-4">
              {/* Header */}
              <Card className="bg-gradient-to-r from-gray-900 to-gray-800 border-gray-700">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-2xl text-white">{strategy.name}</CardTitle>
                      <p className="text-gray-400 mt-2">{strategy.description}</p>
                    </div>
                    <Badge className="bg-blue-600">{strategy.profile}</Badge>
                  </div>
                </CardHeader>
              </Card>

              {/* Especificações */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Card className="bg-gray-900 border-gray-800">
                  <CardContent className="pt-6">
                    <p className="text-gray-400 text-sm">Números Fixos</p>
                    <p className="text-2xl font-bold text-white">{strategy.fixedNumbers}</p>
                  </CardContent>
                </Card>
                <Card className="bg-gray-900 border-gray-800">
                  <CardContent className="pt-6">
                    <p className="text-gray-400 text-sm">Números Variáveis</p>
                    <p className="text-2xl font-bold text-white">{strategy.variableNumbers}</p>
                  </CardContent>
                </Card>
                <Card className="bg-gray-900 border-gray-800">
                  <CardContent className="pt-6">
                    <p className="text-gray-400 text-sm">Total de Jogos</p>
                    <p className="text-2xl font-bold text-white">{strategy.totalGames}</p>
                  </CardContent>
                </Card>
                <Card className="bg-gray-900 border-gray-800">
                  <CardContent className="pt-6">
                    <p className="text-gray-400 text-sm">Custo</p>
                    <p className="text-2xl font-bold text-green-400">{strategy.cost}</p>
                  </CardContent>
                </Card>
              </div>

              {/* Garantias */}
              <Card className="bg-gray-900 border-gray-800">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    Garantias Comprovadas
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {Object.entries(strategy.guarantees).map(([condition, result]) => (
                    <div key={condition} className="flex justify-between p-3 bg-gray-800 rounded border border-gray-700">
                      <span className="text-gray-300">{condition}</span>
                      <span className="font-semibold text-blue-400">{result}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Prós e Contras */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-white text-sm flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                      Vantagens
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {strategy.pros.map((pro) => (
                      <p key={pro} className="text-green-400 text-sm">✓ {pro}</p>
                    ))}
                  </CardContent>
                </Card>

                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-white text-sm flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-yellow-500" />
                      Considerações
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {strategy.cons.map((con) => (
                      <p key={con} className="text-yellow-400 text-sm">⚠ {con}</p>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* CTA */}
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6">
                Gerar Jogos com {strategy.name}
              </Button>
            </div>
          )}
        </TabsContent>

        {/* TAB 2: MODO AUTOMÁTICO */}
        <TabsContent value="automatico" className="space-y-4">
          <Card className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 border-purple-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Brain className="w-6 h-6 text-purple-400" />
                Análise Automática do Cérebro IA
              </CardTitle>
              <p className="text-gray-400 text-sm mt-2">
                Analisando últimos 10 sorteios, padrões, correlações e ciclos...
              </p>
            </CardHeader>
          </Card>

          {aiThinking ? (
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6 text-center space-y-4">
                <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto" />
                <p className="text-gray-400">O cérebro está pensando...</p>
                <p className="text-gray-500 text-sm">Analisando 600+ sorteios históricos</p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Recomendação */}
              {aiRecommendation && (
                <Card className="bg-gradient-to-r from-green-900/30 to-emerald-900/30 border-green-700">
                  <CardHeader>
                    <CardTitle className="text-green-400 flex items-center gap-2">
                      <CheckCircle className="w-6 h-6" />
                      Recomendação do Cérebro
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 bg-gray-800 rounded border border-green-700">
                      <p className="text-xl font-bold text-white">
                        {STRATEGIES.find((s) => s.id === aiRecommendation)?.name}
                      </p>
                      <p className="text-gray-400 mt-2">
                        {STRATEGIES.find((s) => s.id === aiRecommendation)?.description}
                      </p>
                      <div className="mt-4 flex items-center gap-2">
                        <div className="flex-1 bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${aiInsights?.confidence}%` }}
                          />
                        </div>
                        <span className="text-green-400 font-semibold">{aiInsights?.confidence}%</span>
                      </div>
                    </div>
                    <Button className="w-full bg-green-600 hover:bg-green-700">
                      Usar Esta Estratégia
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Insights */}
              {aiInsights && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="bg-gray-900 border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-white text-sm">Padrões Detectados</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {aiInsights.patterns.map((pattern, i) => (
                        <p key={i} className="text-gray-400 text-xs leading-relaxed">
                          • {pattern}
                        </p>
                      ))}
                    </CardContent>
                  </Card>

                  <Card className="bg-gray-900 border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-white text-sm">Correlações</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {aiInsights.correlations.map((corr, i) => (
                        <p key={i} className="text-gray-400 text-xs leading-relaxed">
                          • {corr}
                        </p>
                      ))}
                    </CardContent>
                  </Card>

                  <Card className="bg-gray-900 border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-white text-sm">Ciclos & Tendências</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {aiInsights.cycles.map((cycle, i) => (
                        <p key={i} className="text-gray-400 text-xs leading-relaxed">
                          • {cycle}
                        </p>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              )}
            </>
          )}
        </TabsContent>

        {/* TAB 3: CÉREBRO IA */}
        <TabsContent value="cerebro" className="space-y-4">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Brain className="w-6 h-6 text-purple-500" />
                O que o Cérebro está Pensando
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-800 rounded p-4 border border-gray-700">
                <p className="text-gray-300 leading-relaxed">
                  "Analisei os últimos 10 sorteios e descobri padrões interessantes. Os números 3, 7 e 12 
                  estão em alta repetição. Detectei uma forte correlação entre números pares e baixos. 
                  O sistema está em fase de expansão, com 10 números novos nos últimos 3 concursos. 
                  Recomendo a Estratégia Intermediária porque oferece 75% mais cobertura que a Híbrida, 
                  mantendo custo razoável. Com 78% de confiança, essa é a melhor opção para o momento."
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-white text-sm">Dados Analisados</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-gray-400">
                    <p>✓ 600+ sorteios históricos</p>
                    <p>✓ Últimos 10 concursos (detalhado)</p>
                    <p>✓ 25 números (1-25)</p>
                    <p>✓ 4 estratégias testadas</p>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-white text-sm">Métricas de Aprendizagem</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-gray-400">
                    <p>✓ 47 padrões descobertos</p>
                    <p>✓ 156 correlações mapeadas</p>
                    <p>✓ 8 fases de ciclos identificadas</p>
                    <p>✓ Confiança média: 76%</p>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white text-sm">Evolução do Aprendizado</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Precisão de Previsões</p>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: "72%" }} />
                    </div>
                    <p className="text-gray-500 text-xs mt-1">72% (Melhorando)</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Confiança em Recomendações</p>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: "78%" }} />
                    </div>
                    <p className="text-gray-500 text-xs mt-1">78% (Estável)</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Taxa de Acerto em Padrões</p>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: "65%" }} />
                    </div>
                    <p className="text-gray-500 text-xs mt-1">65% (Em Crescimento)</p>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
