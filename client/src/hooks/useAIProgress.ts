import { useState, useCallback } from 'react';
import { ProgressStep } from '@/components/AIProgressWindow';

interface UseAIProgressOptions {
  estimatedTime?: number;
  autoClose?: boolean;
  autoCloseDelay?: number;
}

export const useAIProgress = (options: UseAIProgressOptions = {}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [steps, setSteps] = useState<ProgressStep[]>([]);
  const [overallProgress, setOverallProgress] = useState(0);

  const open = useCallback((initialSteps: ProgressStep[]) => {
    setSteps(initialSteps);
    setOverallProgress(0);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const updateStep = useCallback((stepId: string, updates: Partial<ProgressStep>) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === stepId
          ? {
              ...step,
              ...updates,
              timestamp: new Date(),
            }
          : step
      )
    );

    // Calcular progresso geral
    setSteps((prev) => {
      const completed = prev.filter((s) => s.status === 'completed').length;
      const total = prev.length;
      setOverallProgress(total > 0 ? (completed / total) * 100 : 0);
      return prev;
    });
  }, []);

  const startStep = useCallback((stepId: string) => {
    updateStep(stepId, { status: 'in-progress', progress: 0 });
  }, [updateStep]);

  const completeStep = useCallback((stepId: string) => {
    updateStep(stepId, { status: 'completed', progress: 100 });
  }, [updateStep]);

  const failStep = useCallback((stepId: string, error: string) => {
    updateStep(stepId, { status: 'error', error });
  }, [updateStep]);

  const updateProgress = useCallback((stepId: string, progress: number) => {
    updateStep(stepId, { progress: Math.min(100, Math.max(0, progress)) });
  }, [updateStep]);

  const addStep = useCallback((step: ProgressStep) => {
    setSteps((prev) => [...prev, step]);
  }, []);

  const removeStep = useCallback((stepId: string) => {
    setSteps((prev) => prev.filter((s) => s.id !== stepId));
  }, []);

  const reset = useCallback(() => {
    setSteps([]);
    setOverallProgress(0);
    setIsOpen(false);
  }, []);

  return {
    isOpen,
    steps,
    overallProgress,
    open,
    close,
    updateStep,
    startStep,
    completeStep,
    failStep,
    updateProgress,
    addStep,
    removeStep,
    reset,
  };
};
