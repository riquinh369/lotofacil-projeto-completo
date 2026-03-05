import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Loader2, TrendingUp, TrendingDown, Activity } from 'lucide-react';

/**
 * Componente para visualizar análises avançadas de frequência e padrões
 */
export const AnalysisPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState('frequency');

  // Queries tRPC
  const frequencyQuery = trpc.analysis.frequency.detailed.useQuery();
  const patternsRepetitionQuery = trpc.analysis.patterns.repetition.useQuery();
  const patternsEvenOddQuery = trpc.analysis.patterns.evenOdd.useQuery();
  const patternsSumQuery = trpc.analysis.patterns.sum.useQuery();
  const patternsLineColumnQuery = trpc.analysis.patterns.lineColumn.useQuery();
  const patternsCyclesQuery = trpc.analysis.patterns.cycles.useQuery();

  const isLoading = frequencyQuery.isLoading || patternsRepetitionQuery.isLoading;

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="frequency">Frequência</TabsTrigger>
          <TabsTrigger value="patterns">Padrões</TabsTrigger>
        </TabsList>

        {/* Aba de Frequência */}
        <TabsContent value="frequency" className="space-y-4">
          {frequencyQuery.isLoading ? (
            <Card>
              <CardContent className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </CardContent>
            </Card>
          ) : frequencyQuery.data ? (
            <>
              {/* Números Quentes e Frios */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Números Quentes e Frios
                  </CardTitle>
                  <CardDescription>
                    Análise dos últimos 30 sorteios
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {Object.entries(frequencyQuery.data).map(([num, data]: any) => {
                    const frequency = data.frequency;
                    const percentage = data.totalPercentage;
                    const icon = frequency === 'hot' ? <TrendingUp className="h-4 w-4" /> : frequency === 'cold' ? <TrendingDown className="h-4 w-4" /> : null;
                    
                    return (
                      <div key={num} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-lg w-8">{num}</span>
                          <Badge variant={frequency === 'hot' ? 'default' : frequency === 'cold' ? 'secondary' : 'outline'}>
                            {frequency === 'hot' ? 'Quente' : frequency === 'cold' ? 'Frio' : 'Normal'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          {icon}
                          <span className="text-sm text-muted-foreground">
                            {percentage.toFixed(1)} por cento
                          </span>
                        </div>
                      </div>
                    );
                  }).slice(0, 10)}
                </CardContent>
              </Card>

              {/* Frequência por Período */}
              <Card>
                <CardHeader>
                  <CardTitle>Frequência por Período</CardTitle>
                  <CardDescription>
                    Distribuição em diferentes janelas de tempo
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(frequencyQuery.data).slice(0, 5).map(([num, data]: any) => (
                      <div key={num} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">Número {num}</span>
                          <span className="text-muted-foreground">
                            {data.totalOccurrences} ocorrências
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{
                              width: `${Math.min((data.totalPercentage / 10) * 100, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : null}
        </TabsContent>

        {/* Aba de Padrões */}
        <TabsContent value="patterns" className="space-y-4">
          {/* Padrões de Repetição */}
          {patternsRepetitionQuery.data && (
            <Card>
              <CardHeader>
                <CardTitle>Padrões de Repetição</CardTitle>
                <CardDescription>
                  Números que se repetem entre sorteios consecutivos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Média</p>
                    <p className="text-2xl font-bold">
                      {patternsRepetitionQuery.data.average}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Desvio Padrão</p>
                    <p className="text-2xl font-bold">
                      {patternsRepetitionQuery.data.standardDeviation}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Intervalo Esperado</p>
                    <p className="text-sm font-mono">
                      {patternsRepetitionQuery.data.expectedRange}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Padrões Pares/Ímpares */}
          {patternsEvenOddQuery.data && (
            <Card>
              <CardHeader>
                <CardTitle>Distribuição Pares/Ímpares</CardTitle>
                <CardDescription>
                  Proporções mais comuns de números pares e ímpares
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {patternsEvenOddQuery.data.mostCommonRatios?.map((ratio: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center p-2 bg-muted rounded">
                      <span className="font-medium">{ratio.ratio}</span>
                      <div className="flex gap-2 items-center">
                        <span className="text-sm text-muted-foreground">
                          {ratio.occurrences} ocorrências
                        </span>
                        <Badge variant="outline">
                          {ratio.percentage} por cento
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Padrões de Soma */}
          {patternsSumQuery.data && (
            <Card>
              <CardHeader>
                <CardTitle>Padrões de Soma</CardTitle>
                <CardDescription>
                  Análise da soma dos 15 números sorteados
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Soma Média</p>
                    <p className="text-2xl font-bold">
                      {patternsSumQuery.data.statistics?.average}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Intervalo Ideal</p>
                    <p className="text-lg font-mono">
                      {patternsSumQuery.data.statistics?.idealRange}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Mínima</p>
                    <p className="text-xl font-bold">
                      {patternsSumQuery.data.statistics?.min}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Máxima</p>
                    <p className="text-xl font-bold">
                      {patternsSumQuery.data.statistics?.max}
                    </p>
                  </div>
                </div>
                <div className="pt-2 border-t">
                  <p className="text-sm">
                    <span className="text-muted-foreground">Somas Ideais: </span>
                    <span className="font-semibold">
                      {patternsSumQuery.data.statistics?.idealPercentage} por cento
                    </span>
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Ciclos */}
          {patternsCyclesQuery.data && (
            <Card>
              <CardHeader>
                <CardTitle>Ciclos de Números</CardTitle>
                <CardDescription>
                  Análise de ciclos completos de 25 números
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Ciclos Completos</p>
                    <p className="text-2xl font-bold">
                      {patternsCyclesQuery.data.completedCycles?.length || 0}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Média por Ciclo</p>
                    <p className="text-2xl font-bold">
                      {patternsCyclesQuery.data.averageDrawsPerCycle}
                    </p>
                  </div>
                </div>
                <div className="pt-2 border-t">
                  <p className="text-sm">
                    <span className="text-muted-foreground">Progresso Atual: </span>
                    <span className="font-semibold">
                      {patternsCyclesQuery.data.currentCycleProgress} por cento
                    </span>
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
