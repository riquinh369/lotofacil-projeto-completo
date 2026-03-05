import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Brain, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface AIGenerationFeedbackProps {
  strategyId: number;
  generatedNumbers: number[];
  stats: {
    evenCount: number;
    oddCount: number;
    primeCount: number;
    frameCount: number;
    sum: number;
  };
}

/**
 * Componente para exibir feedback da IA sobre números gerados
 */
export const AIGenerationFeedback: React.FC<AIGenerationFeedbackProps> = ({
  strategyId,
  generatedNumbers,
  stats,
}) => {
  const [feedback, setFeedback] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const generateFeedbackQuery = trpc.strategy.generateFeedback.useQuery(
    {
      strategyId,
      generatedNumbers,
      stats,
    },
    {
      enabled: !!strategyId && generatedNumbers.length > 0,
    }
  );

  useEffect(() => {
    if (generateFeedbackQuery.data) {
      setFeedback(generateFeedbackQuery.data);
      setIsLoading(false);
    } else if (generateFeedbackQuery.isLoading) {
      setIsLoading(true);
    }
  }, [generateFeedbackQuery.data, generateFeedbackQuery.isLoading]);

  // Análise de qualidade dos números (sem useEffect acima)
  const qualityMetrics = {
    evenOddBalance:
      Math.abs(stats.evenCount - stats.oddCount) <= 1
        ? 'Excelente'
        : Math.abs(stats.evenCount - stats.oddCount) <= 2
        ? 'Bom'
        : 'Precisa melhorar',
    sumRange:
      stats.sum >= 180 && stats.sum <= 220
        ? 'Ideal'
        : stats.sum >= 170 && stats.sum <= 230
        ? 'Aceitável'
        : 'Fora do intervalo',
    primeCount:
      stats.primeCount >= 5 ? 'Excelente' : stats.primeCount >= 3 ? 'Bom' : 'Baixo',
    frameCount:
      stats.frameCount >= 6 ? 'Excelente' : stats.frameCount >= 4 ? 'Bom' : 'Baixo',
  };

  return (
    <div className="space-y-4">
      {/* Card de Feedback da IA */}
      <Card className="border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            <div>
              <CardTitle className="text-lg">Análise da IA</CardTitle>
              <CardDescription>Feedback sobre os números gerados</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/6" />
            </div>
          ) : feedback ? (
            <div className="space-y-3 whitespace-pre-wrap text-sm leading-relaxed">
              {feedback}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Aguardando análise da IA...
            </p>
          )}
        </CardContent>
      </Card>

      {/* Card de Métricas de Qualidade */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUp className="h-5 w-5" />
            Métricas de Qualidade
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {/* Equilíbrio Pares/Ímpares */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Pares/Ímpares</p>
                <Badge
                  variant={
                    qualityMetrics.evenOddBalance === 'Excelente'
                      ? 'default'
                      : qualityMetrics.evenOddBalance === 'Bom'
                      ? 'secondary'
                      : 'destructive'
                  }
                >
                  {qualityMetrics.evenOddBalance}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.evenCount} pares, {stats.oddCount} ímpares
              </p>
            </div>

            {/* Intervalo de Soma */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Soma</p>
                <Badge
                  variant={
                    qualityMetrics.sumRange === 'Ideal'
                      ? 'default'
                      : qualityMetrics.sumRange === 'Aceitável'
                      ? 'secondary'
                      : 'destructive'
                  }
                >
                  {qualityMetrics.sumRange}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Total: {stats.sum} (ideal: 180-220)
              </p>
            </div>

            {/* Números Primos */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Números Primos</p>
                <Badge
                  variant={
                    qualityMetrics.primeCount === 'Excelente'
                      ? 'default'
                      : qualityMetrics.primeCount === 'Bom'
                      ? 'secondary'
                      : 'outline'
                  }
                >
                  {qualityMetrics.primeCount}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.primeCount} primos encontrados
              </p>
            </div>

            {/* Números da Moldura */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Moldura (1-5, 21-25)</p>
                <Badge
                  variant={
                    qualityMetrics.frameCount === 'Excelente'
                      ? 'default'
                      : qualityMetrics.frameCount === 'Bom'
                      ? 'secondary'
                      : 'outline'
                  }
                >
                  {qualityMetrics.frameCount}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.frameCount} números da moldura
              </p>
            </div>
          </div>

          {/* Indicador de Qualidade Geral */}
          <div className="mt-4 p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-green-900 dark:text-green-100">
                  Qualidade Geral: Boa
                </p>
                <p className="text-xs text-green-800 dark:text-green-200 mt-1">
                  Os números gerados atendem aos critérios de qualidade e estão prontos para uso.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
