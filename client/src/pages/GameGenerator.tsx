import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, FileText, Zap, CheckCircle, AlertCircle } from "lucide-react";

interface Game {
  id: number;
  numbers: number[];
  sum: number;
  evenCount: number;
  oddCount: number;
  lowNumbers: number;
  highNumbers: number;
}

interface Strategy {
  id: number;
  name: string;
  description: string;
  games: number;
  cost: number;
  fixedNumbers: number;
  variableNumbers: number;
}

const STRATEGIES: Strategy[] = [
  {
    id: 1,
    name: "Estratégia Híbrida",
    description: "32 jogos - Custo-benefício ideal",
    games: 32,
    cost: 112,
    fixedNumbers: 8,
    variableNumbers: 13,
  },
  {
    id: 2,
    name: "Estratégia Intermediária",
    description: "56 jogos - Equilíbrio entre custo e segurança",
    games: 56,
    cost: 196,
    fixedNumbers: 8,
    variableNumbers: 13,
  },
  {
    id: 3,
    name: "Estratégia Completa",
    description: "112 jogos - Máxima garantia",
    games: 112,
    cost: 392,
    fixedNumbers: 8,
    variableNumbers: 13,
  },
  {
    id: 4,
    name: "Estratégia Extra (7 Fixas)",
    description: "112 jogos - Variação com 7 dezenas fixas",
    games: 112,
    cost: 392,
    fixedNumbers: 7,
    variableNumbers: 14,
  },
];

export default function GameGenerator() {
  const [activeTab, setActiveTab] = useState("select");
  const [selectedStrategy, setSelectedStrategy] = useState<number | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const strategy = STRATEGIES.find((s) => s.id === selectedStrategy);
  const itemsPerPage = 4;
  const totalPages = Math.ceil(games.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const endIdx = startIdx + itemsPerPage;
  const currentGames = games.slice(startIdx, endIdx);

  const generateGames = () => {
    if (!strategy) {
      setError("Selecione uma estratégia primeiro");
      return;
    }

    setError(null);
    setIsGenerating(true);
    setCurrentPage(1);

    // Simular geração de jogos com validações
    setTimeout(() => {
      try {
        const generatedGames: Game[] = [];
        const gameCount = strategy.games;

        for (let i = 0; i < gameCount; i++) {
          const numbers = new Set<number>();

          // Gerar 15 números únicos entre 1 e 25
          while (numbers.size < 15) {
            numbers.add(Math.floor(Math.random() * 25) + 1);
          }

          const nums = Array.from(numbers).sort((a, b) => a - b);
          const sum = nums.reduce((a, b) => a + b, 0);
          const evenCount = nums.filter((n) => n % 2 === 0).length;
          const oddCount = nums.filter((n) => n % 2 !== 0).length;
          const lowNumbers = nums.filter((n) => n <= 12).length;
          const highNumbers = nums.filter((n) => n > 12).length;

          // Validações
          const isValid =
            sum >= 180 &&
            sum <= 220 &&
            evenCount >= 6 &&
            evenCount <= 9 &&
            oddCount >= 6 &&
            oddCount <= 9 &&
            lowNumbers >= 5 &&
            lowNumbers <= 10 &&
            highNumbers >= 5 &&
            highNumbers <= 10;

          if (isValid) {
            generatedGames.push({
              id: i + 1,
              numbers: nums,
              sum,
              evenCount,
              oddCount,
              lowNumbers,
              highNumbers,
            });
          }
        }

        if (generatedGames.length === 0) {
          setError("Erro ao gerar jogos válidos. Tente novamente.");
          setIsGenerating(false);
          return;
        }

        setGames(generatedGames);
        setActiveTab("preview");
        setIsGenerating(false);
      } catch (err) {
        setError("Erro ao gerar jogos. Tente novamente.");
        setIsGenerating(false);
      }
    }, 1500);
  };

  const exportToTXT = () => {
    if (games.length === 0) return;

    const content = games
      .map((game) => `Jogo ${game.id}: ${game.numbers.join(", ")}`)
      .join("\n");

    const element = document.createElement("a");
    element.setAttribute(
      "href",
      "data:text/plain;charset=utf-8," + encodeURIComponent(content)
    );
    element.setAttribute("download", "jogos-lotofacil.txt");
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const exportToCSV = () => {
    if (games.length === 0) return;

    const headers = ["Jogo", "Números", "Soma", "Pares", "Ímpares", "Baixos", "Altos"];
    const rows = games.map((game) => [
      game.id,
      game.numbers.join(";"),
      game.sum,
      game.evenCount,
      game.oddCount,
      game.lowNumbers,
      game.highNumbers,
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");

    const element = document.createElement("a");
    element.setAttribute("href", "data:text/csv;charset=utf-8," + encodeURIComponent(csv));
    element.setAttribute("download", "jogos-lotofacil.csv");
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-black text-white p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">🎲 Gerador de Jogos</h1>
        <p className="text-gray-400 mb-6">Crie suas apostas com as estratégias testadas</p>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-gray-900 border border-gray-700">
            <TabsTrigger value="select" className="data-[state=active]:bg-blue-600">
              1. Selecionar
            </TabsTrigger>
            <TabsTrigger value="generate" className="data-[state=active]:bg-blue-600">
              2. Gerar
            </TabsTrigger>
            <TabsTrigger value="preview" className="data-[state=active]:bg-blue-600">
              3. Visualizar
            </TabsTrigger>
          </TabsList>

          {/* ABA 1: SELECIONAR ESTRATÉGIA */}
          <TabsContent value="select" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {STRATEGIES.map((strat) => (
                <Card
                  key={strat.id}
                  className={`cursor-pointer transition-all border-2 ${
                    selectedStrategy === strat.id
                      ? "border-blue-500 bg-blue-950"
                      : "border-gray-700 bg-gray-900 hover:border-gray-600"
                  }`}
                  onClick={() => setSelectedStrategy(strat.id)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{strat.name}</CardTitle>
                        <p className="text-sm text-gray-400 mt-1">{strat.description}</p>
                      </div>
                      {selectedStrategy === strat.id && (
                        <CheckCircle className="w-6 h-6 text-blue-500" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Jogos:</span>
                      <Badge variant="outline">{strat.games}</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Custo:</span>
                      <Badge variant="outline">R$ {strat.cost.toFixed(2)}</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Fixas:</span>
                      <Badge variant="outline">{strat.fixedNumbers}</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Variáveis:</span>
                      <Badge variant="outline">{strat.variableNumbers}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button
              onClick={() => setActiveTab("generate")}
              disabled={!selectedStrategy}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              Próximo: Gerar Jogos →
            </Button>
          </TabsContent>

          {/* ABA 2: GERAR */}
          <TabsContent value="generate" className="space-y-4">
            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle>Resumo da Estratégia Selecionada</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {strategy ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gray-800 p-4 rounded">
                      <p className="text-gray-400 text-sm">Estratégia</p>
                      <p className="text-xl font-bold">{strategy.name}</p>
                    </div>
                    <div className="bg-gray-800 p-4 rounded">
                      <p className="text-gray-400 text-sm">Jogos</p>
                      <p className="text-xl font-bold">{strategy.games}</p>
                    </div>
                    <div className="bg-gray-800 p-4 rounded">
                      <p className="text-gray-400 text-sm">Custo</p>
                      <p className="text-xl font-bold">R$ {strategy.cost.toFixed(2)}</p>
                    </div>
                    <div className="bg-gray-800 p-4 rounded">
                      <p className="text-gray-400 text-sm">Dezenas</p>
                      <p className="text-xl font-bold">{strategy.fixedNumbers}+{strategy.variableNumbers}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400">Selecione uma estratégia primeiro</p>
                )}
              </CardContent>
            </Card>

            {error && (
              <div className="bg-red-950 border border-red-700 rounded p-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <p className="text-red-200">{error}</p>
              </div>
            )}

            <Button
              onClick={generateGames}
              disabled={!strategy || isGenerating}
              className="w-full bg-green-600 hover:bg-green-700 text-white text-lg py-6"
            >
              {isGenerating ? (
                <>
                  <Zap className="w-5 h-5 mr-2 animate-spin" />
                  Gerando {strategy?.games} jogos...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 mr-2" />
                  Gerar Jogos Agora
                </>
              )}
            </Button>
          </TabsContent>

          {/* ABA 3: VISUALIZAR */}
          <TabsContent value="preview" className="space-y-4">
            {games.length > 0 ? (
              <>
                <Card className="bg-gray-900 border-gray-700">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>
                        {games.length} Jogos Gerados - {strategy?.name}
                      </CardTitle>
                      <Badge className="bg-green-600">✓ Validados</Badge>
                    </div>
                  </CardHeader>
                </Card>

                {/* GRID DE JOGOS - 4 POR PÁGINA */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentGames.map((game) => (
                    <Card key={game.id} className="bg-gray-900 border-gray-700">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">Jogo {game.id}</CardTitle>
                          <Badge variant="outline" className="bg-blue-950 text-blue-200">
                            Soma: {game.sum}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="bg-gray-800 p-3 rounded">
                          <p className="text-sm text-gray-400 mb-2">Números:</p>
                          <div className="flex flex-wrap gap-2">
                            {game.numbers.map((num) => (
                              <Badge
                                key={num}
                                className="bg-blue-600 text-white w-10 h-10 flex items-center justify-center"
                              >
                                {num}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="bg-gray-800 p-2 rounded">
                            <p className="text-gray-400">Pares</p>
                            <p className="font-bold">{game.evenCount}</p>
                          </div>
                          <div className="bg-gray-800 p-2 rounded">
                            <p className="text-gray-400">Ímpares</p>
                            <p className="font-bold">{game.oddCount}</p>
                          </div>
                          <div className="bg-gray-800 p-2 rounded">
                            <p className="text-gray-400">Baixos</p>
                            <p className="font-bold">{game.lowNumbers}</p>
                          </div>
                          <div className="bg-gray-800 p-2 rounded">
                            <p className="text-gray-400">Altos</p>
                            <p className="font-bold">{game.highNumbers}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* PAGINAÇÃO */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="bg-gray-900 border-gray-700"
                    >
                      ← Anterior
                    </Button>
                    <span className="text-gray-400">
                      Página {currentPage} de {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="bg-gray-900 border-gray-700"
                    >
                      Próxima →
                    </Button>
                  </div>
                )}

                {/* BOTÕES DE EXPORTAÇÃO */}
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    onClick={exportToTXT}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Exportar TXT
                  </Button>
                  <Button
                    onClick={exportToCSV}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Exportar CSV
                  </Button>
                </div>
              </>
            ) : (
              <Card className="bg-gray-900 border-gray-700">
                <CardContent className="pt-6 text-center">
                  <p className="text-gray-400">Nenhum jogo gerado ainda</p>
                  <Button
                    onClick={() => setActiveTab("generate")}
                    className="mt-4 bg-blue-600 hover:bg-blue-700"
                  >
                    Gerar Jogos
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
