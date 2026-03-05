import React from 'react';
import { AnalysisPanel } from '@/components/AnalysisPanel';
import { PageTransition } from '@/components/PageTransition';

/**
 * Página de análise avançada de frequência e padrões
 */
export const AnalysisPage: React.FC = () => {
  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Análise Avançada</h1>
          <p className="text-muted-foreground mt-2">
            Frequência de números, padrões e ciclos em tempo real
          </p>
        </div>

        <AnalysisPanel />
      </div>
    </PageTransition>
  );
};
