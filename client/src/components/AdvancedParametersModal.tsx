import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, Settings, Plus, Minus } from 'lucide-react';

interface AdvancedParametersModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (parameters: StrategyParameters) => void;
  strategyName: string;
}

export interface StrategyParameters {
  evenNumbers: number; // 0-15
  oddNumbers: number; // 0-15
  primeNumbers: number; // 0-9
  frameNumbers: number; // 0-10 (1-5, 21-25)
  targetSum: number; // 180-220
  minDaysAbsent: number; // Dias mínimos sem aparecer
  maxDaysAbsent: number; // Dias máximos sem aparecer
}

const DEFAULT_PARAMETERS: StrategyParameters = {
  evenNumbers: 7,
  oddNumbers: 8,
  primeNumbers: 5,
  frameNumbers: 6,
  targetSum: 200,
  minDaysAbsent: 0,
  maxDaysAbsent: 100,
};

/**
 * Modal para ajuste fino de parâmetros de estratégia
 * Permite customização avançada para usuários experientes
 */
export const AdvancedParametersModal: React.FC<AdvancedParametersModalProps> = ({
  isOpen,
  onClose,
  onApply,
  strategyName,
}) => {
  const [parameters, setParameters] = useState<StrategyParameters>(DEFAULT_PARAMETERS);
  const [isValid, setIsValid] = useState(true);

  const handleParameterChange = (key: keyof StrategyParameters, value: number) => {
    const newParams = { ...parameters, [key]: value };
    setParameters(newParams);
    validateParameters(newParams);
  };

  const validateParameters = (params: StrategyParameters) => {
    // Validar que pares + ímpares = 15
    const totalNumbers = params.evenNumbers + params.oddNumbers;
    const isValid = totalNumbers === 15 && params.targetSum >= 180 && params.targetSum <= 220;
    setIsValid(isValid);
  };

  const handleApply = () => {
    if (isValid) {
      onApply(parameters);
      onClose();
    }
  };

  const handleReset = () => {
    setParameters(DEFAULT_PARAMETERS);
    validateParameters(DEFAULT_PARAMETERS);
  };

  const totalNumbers = parameters.evenNumbers + parameters.oddNumbers;
  const remainingSlots = 15 - totalNumbers;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Ajuste Avançado de Parâmetros
          </DialogTitle>
          <DialogDescription>
            Customize os parâmetros da "{strategyName}" para suas preferências
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Aviso de Validação */}
          {!isValid && (
            <div className="p-3 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800 flex gap-2">
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-900 dark:text-red-100">
                  Parâmetros Inválidos
                </p>
                <p className="text-sm text-red-800 dark:text-red-200 mt-1">
                  {totalNumbers !== 15
                    ? `Total de números deve ser 15 (atualmente: ${totalNumbers})`
                    : 'Soma deve estar entre 180 e 220'}
                </p>
              </div>
            </div>
          )}

          <Tabs defaultValue="distribution" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="distribution">Distribuição</TabsTrigger>
              <TabsTrigger value="patterns">Padrões</TabsTrigger>
              <TabsTrigger value="frequency">Frequência</TabsTrigger>
            </TabsList>

            {/* Aba Distribuição */}
            <TabsContent value="distribution" className="space-y-6">
              {/* Pares e Ímpares */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Distribuição Pares/Ímpares</CardTitle>
                  <CardDescription>
                    Selecione quantos números pares e ímpares deseja
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Números Pares */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Números Pares</label>
                      <Badge variant="outline">{parameters.evenNumbers}</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[parameters.evenNumbers]}
                        onValueChange={(value) =>
                          handleParameterChange('evenNumbers', value[0])
                        }
                        min={0}
                        max={15}
                        step={1}
                        className="flex-1"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Números pares: 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24
                    </p>
                  </div>

                  {/* Números Ímpares */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Números Ímpares</label>
                      <Badge variant="outline">{parameters.oddNumbers}</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[parameters.oddNumbers]}
                        onValueChange={(value) =>
                          handleParameterChange('oddNumbers', value[0])
                        }
                        min={0}
                        max={15}
                        step={1}
                        className="flex-1"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Números ímpares: 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25
                    </p>
                  </div>

                  {/* Total */}
                  <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold">Total de Números</p>
                      <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                        {totalNumbers}/15
                      </p>
                    </div>
                    {remainingSlots > 0 && (
                      <p className="text-xs text-blue-800 dark:text-blue-200 mt-1">
                        Faltam {remainingSlots} números
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Aba Padrões */}
            <TabsContent value="patterns" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Padrões Especiais</CardTitle>
                  <CardDescription>
                    Customize a inclusão de números especiais
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Números Primos */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Números Primos</label>
                      <Badge variant="outline">{parameters.primeNumbers}</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[parameters.primeNumbers]}
                        onValueChange={(value) =>
                          handleParameterChange('primeNumbers', value[0])
                        }
                        min={0}
                        max={9}
                        step={1}
                        className="flex-1"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Primos: 2, 3, 5, 7, 11, 13, 17, 19, 23
                    </p>
                  </div>

                  {/* Números da Moldura */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Números da Moldura</label>
                      <Badge variant="outline">{parameters.frameNumbers}</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[parameters.frameNumbers]}
                        onValueChange={(value) =>
                          handleParameterChange('frameNumbers', value[0])
                        }
                        min={0}
                        max={10}
                        step={1}
                        className="flex-1"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Moldura: 1, 2, 3, 4, 5, 21, 22, 23, 24, 25
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Aba Frequência */}
            <TabsContent value="frequency" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Soma e Frequência</CardTitle>
                  <CardDescription>
                    Configure a soma alvo e critérios de frequência
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Soma Alvo */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Soma Alvo</label>
                      <Badge variant="outline">{parameters.targetSum}</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[parameters.targetSum]}
                        onValueChange={(value) =>
                          handleParameterChange('targetSum', value[0])
                        }
                        min={180}
                        max={220}
                        step={5}
                        className="flex-1"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Intervalo ideal: 180-220 (média: 200)
                    </p>
                  </div>

                  {/* Dias Ausentes */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">
                        Dias Mínimos Sem Aparecer
                      </label>
                      <Badge variant="outline">{parameters.minDaysAbsent}</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[parameters.minDaysAbsent]}
                        onValueChange={(value) =>
                          handleParameterChange('minDaysAbsent', value[0])
                        }
                        min={0}
                        max={50}
                        step={5}
                        className="flex-1"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Números que não saem há X dias (atrasados)
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Botões de Ação */}
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={handleReset}>
              Restaurar Padrão
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button onClick={handleApply} disabled={!isValid}>
              Aplicar Parâmetros
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
