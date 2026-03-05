import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, Lightbulb, Target, Zap } from 'lucide-react';

interface StrategyDescriptionProps {
  strategyId: number;
  name: string;
  mainFocus: string;
  mainParameters: string[];
  objective: string;
  aiStrategyMapping: string;
  aiConfidence: number;
  cost: number;
  totalGames: number;
  profile: string;
}

/**
 * Componente para exibir descrição detalhada de uma estratégia
 * com mapeamento para a IA e confiança
 */
export const StrategyDescription: React.FC<StrategyDescriptionProps> = ({
  strategyId,
  name,
  mainFocus,
  mainParameters,
  objective,
  aiStrategyMapping,
  aiConfidence,
  cost,
  totalGames,
  profile,
}) => {
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              {name}
            </CardTitle>
            <CardDescription className="mt-2">{mainFocus}</CardDescription>
          </div>
          <Badge variant="outline" className="ml-2">
            {profile}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="parameters">Parâmetros</TabsTrigger>
            <TabsTrigger value="ai">Integração IA</TabsTrigger>
          </TabsList>

          {/* Aba Visão Geral */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Custo</p>
                <p className="text-2xl font-bold">R$ {cost.toFixed(2)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total de Jogos</p>
                <p className="text-2xl font-bold">{totalGames}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Custo por Jogo</p>
                <p className="text-2xl font-bold">
                  R$ {(cost / totalGames).toFixed(2)}
                </p>
              </div>
            </div>

            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex gap-2">
                <Target className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-blue-900 dark:text-blue-100">
                    Objetivo
                  </p>
                  <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                    {objective}
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Aba Parâmetros */}
          <TabsContent value="parameters" className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Principais Parâmetros</h4>
              <ul className="space-y-2">
                {mainParameters.map((param, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <span className="text-primary font-bold mt-0.5">•</span>
                    <span>{param}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3 bg-amber-50 dark:bg-amber-950 rounded-lg border border-amber-200 dark:border-amber-800">
              <div className="flex gap-2">
                <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-amber-900 dark:text-amber-100">
                    Validações Automáticas
                  </p>
                  <p className="text-sm text-amber-800 dark:text-amber-200 mt-1">
                    Todos os números gerados são validados para garantir que atendem aos parâmetros
                    desta estratégia.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Aba Integração IA */}
          <TabsContent value="ai" className="space-y-4">
            <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg border border-purple-200 dark:border-purple-800">
              <div className="flex gap-3">
                <Lightbulb className="h-6 w-6 text-purple-600 dark:text-purple-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-semibold text-sm text-purple-900 dark:text-purple-100">
                    Mapeamento com IA
                  </p>
                  <p className="text-sm text-purple-800 dark:text-purple-200 mt-2">
                    Esta estratégia se alinha com a:
                  </p>
                  <p className="font-semibold text-sm text-purple-900 dark:text-purple-100 mt-2">
                    "{aiStrategyMapping}"
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Confiança da IA</p>
                <Badge
                  variant={
                    aiConfidence >= 85
                      ? 'default'
                      : aiConfidence >= 75
                      ? 'secondary'
                      : 'outline'
                  }
                >
                  {aiConfidence}%
                </Badge>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all"
                  style={{ width: `${aiConfidence}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Quanto maior a confiança, mais a IA recomenda esta estratégia para as condições
                atuais.
              </p>
            </div>

            <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
              <p className="text-sm text-green-800 dark:text-green-200">
                ✓ Esta estratégia foi validada pela IA e está otimizada para as condições atuais
                do jogo.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
