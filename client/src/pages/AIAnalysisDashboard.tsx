import React, { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TrendingUp, BarChart3, AlertCircle, RefreshCw } from 'lucide-react';

interface Analysis {
  id: string;
  type: 'numbers' | 'trends' | 'probability' | 'risk' | 'comparison';
  timestamp: Date;
  data: any;
  result: string;
}

export function AIAnalysisDashboard() {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<Analysis | null>(null);
  const [numberInput, setNumberInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Queries serão chamadas sob demanda

  // Auto-refresh análises
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      refreshAnalyses();
    }, 30000); // 30 segundos
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const refreshAnalyses = async () => {
    try {
      // Buscar análises recentes do servidor
      const trends = await fetch('/api/trpc/aiTools.analyzeTrends').then(r => r.json());
      setAnalyses((prev) => [
        {
          id: `trends-${Date.now()}`,
          type: 'trends',
          timestamp: new Date(),
          data: trends,
          result: `Números quentes: ${trends.hotNumbers?.slice(0, 5).map((n: any) => n.number).join(', ') || 'N/A'}`,
        },
        ...prev.slice(0, 9),
      ]);
    } catch (error) {
      console.error('Erro ao atualizar análises:', error);
    }
  };

  const handleAnalyzeNumbers = async () => {
    if (!numberInput.trim()) return;

    try {
      setIsLoading(true);
      const numbers = numberInput
        .split(',')
        .map((n) => parseInt(n.trim()))
        .filter((n) => !isNaN(n) && n >= 1 && n <= 25);

      if (numbers.length === 0) return;

      const result = await fetch('/api/trpc/aiTools.analyzeNumbers', {
        method: 'POST',
        body: JSON.stringify({ numbers }),
      }).then(r => r.json());

      setAnalyses((prev) => [
        {
          id: `numbers-${Date.now()}`,
          type: 'numbers',
          timestamp: new Date(),
          data: result,
          result: `Soma: ${result.sum}, Média: ${result.average}, Pares: ${result.evenCount}`,
        },
        ...prev.slice(0, 9),
      ]);

      setNumberInput('');
    } catch (error) {
      console.error('Erro ao analisar números:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyzeProbability = async () => {
    if (!numberInput.trim()) return;

    try {
      setIsLoading(true);
      const numbers = numberInput
        .split(',')
        .map((n) => parseInt(n.trim()))
        .filter((n) => !isNaN(n) && n >= 1 && n <= 25);

      if (numbers.length === 0) return;

      const result = await fetch('/api/trpc/aiTools.analyzeProbability', {
        method: 'POST',
        body: JSON.stringify({ numbers }),
      }).then(r => r.json());

      setAnalyses((prev) => [
        {
          id: `probability-${Date.now()}`,
          type: 'probability',
          timestamp: new Date(),
          data: result,
          result: `Confiança: ${result.probabilityScore}`,
        },
        ...prev.slice(0, 9),
      ]);

      setNumberInput('');
    } catch (error) {
      console.error('Erro ao analisar probabilidade:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyzeRisk = async () => {
    if (!numberInput.trim()) return;

    try {
      setIsLoading(true);
      const numbers = numberInput
        .split(',')
        .map((n) => parseInt(n.trim()))
        .filter((n) => !isNaN(n) && n >= 1 && n <= 25);

      if (numbers.length === 0) return;

      const result = await fetch('/api/trpc/aiTools.analyzeRisk', {
        method: 'POST',
        body: JSON.stringify({ numbers }),
      }).then(r => r.json());

      setAnalyses((prev) => [
        {
          id: `risk-${Date.now()}`,
          type: 'risk',
          timestamp: new Date(),
          data: result,
          result: `Risco: ${result.riskLevel} (${result.riskScore})`,
        },
        ...prev.slice(0, 9),
      ]);

      setNumberInput('');
    } catch (error) {
      console.error('Erro ao analisar risco:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Análises da IA em Tempo Real</h1>
          <p className="text-muted-foreground">Visualize todas as análises executadas pelo Cérebro IA</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={refreshAnalyses}
            disabled={isLoading}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
          <Button
            variant={autoRefresh ? 'default' : 'outline'}
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            {autoRefresh ? 'Auto' : 'Manual'}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="input" className="w-full">
        <TabsList>
          <TabsTrigger value="input">Executar Análise</TabsTrigger>
          <TabsTrigger value="history">Histórico ({analyses.length})</TabsTrigger>
          <TabsTrigger value="details">Detalhes</TabsTrigger>
        </TabsList>

        <TabsContent value="input" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Inserir Números para Análise</CardTitle>
              <CardDescription>Digite números separados por vírgula (ex: 1,5,10,15,20)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Ex: 1, 5, 10, 15, 20, 25..."
                value={numberInput}
                onChange={(e) => setNumberInput(e.target.value)}
                disabled={isLoading}
              />
              <div className="grid grid-cols-4 gap-2">
                <Button onClick={handleAnalyzeNumbers} disabled={isLoading}>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Analisar
                </Button>
                <Button onClick={handleAnalyzeProbability} disabled={isLoading} variant="outline">
                  Probabilidade
                </Button>
                <Button onClick={handleAnalyzeRisk} disabled={isLoading} variant="outline">
                  Risco
                </Button>
                <Button onClick={refreshAnalyses} disabled={isLoading} variant="outline">
                  Tendências
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {analyses.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">Nenhuma análise executada ainda</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-2">
              {analyses.map((analysis) => (
                <Card
                  key={analysis.id}
                  className="cursor-pointer hover:bg-accent transition-colors"
                  onClick={() => setSelectedAnalysis(analysis)}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline">{analysis.type}</Badge>
                        <div>
                          <p className="font-medium">{analysis.result}</p>
                          <p className="text-sm text-muted-foreground">
                            {analysis.timestamp.toLocaleTimeString('pt-BR')}
                          </p>
                        </div>
                      </div>
                      <TrendingUp className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="details" className="space-y-4">
          {selectedAnalysis ? (
            <Card>
              <CardHeader>
                <CardTitle>{selectedAnalysis.type.toUpperCase()}</CardTitle>
                <CardDescription>
                  {selectedAnalysis.timestamp.toLocaleString('pt-BR')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Resultado</h4>
                    <p>{selectedAnalysis.result}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Dados Completos</h4>
                    <pre className="bg-muted p-4 rounded-lg overflow-auto max-h-96 text-sm">
                      {JSON.stringify(selectedAnalysis.data, null, 2)}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <AlertCircle className="w-4 h-4" />
                  <p>Selecione uma análise no histórico para ver detalhes</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
