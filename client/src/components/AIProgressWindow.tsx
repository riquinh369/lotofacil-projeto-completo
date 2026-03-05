import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, Loader, X } from 'lucide-react';

export interface ProgressStep {
  id: string;
  label: string;
  status: 'pending' | 'in-progress' | 'completed' | 'error';
  progress?: number; // 0-100
  error?: string;
  timestamp?: Date;
}

interface AIProgressWindowProps {
  isOpen: boolean;
  onClose: () => void;
  steps: ProgressStep[];
  overallProgress?: number; // 0-100
  title?: string;
  estimatedTime?: number; // segundos
}

export const AIProgressWindow: React.FC<AIProgressWindowProps> = ({
  isOpen,
  onClose,
  steps,
  overallProgress = 0,
  title = 'Processando sua solicitação',
  estimatedTime,
}) => {
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const remainingTime = estimatedTime ? Math.max(0, estimatedTime - elapsedTime) : null;

  const getStepIcon = (status: ProgressStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'in-progress':
        return <Loader className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <div className="w-5 h-5 rounded-full border-2 border-gray-400" />;
    }
  };

  const completedSteps = steps.filter((s) => s.status === 'completed').length;
  const totalSteps = steps.length;
  const progressPercent = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-2xl w-full max-w-md max-h-96 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <div>
            <h2 className="text-lg font-semibold text-white">{title}</h2>
            <p className="text-sm text-slate-400 mt-1">
              {completedSteps} de {totalSteps} etapas concluídas
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-800 rounded transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-4 pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-300">Progresso geral</span>
            <span className="text-sm font-semibold text-blue-400">{Math.round(progressPercent)}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-cyan-500 h-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Time Info */}
        <div className="px-4 pt-3 flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Tempo decorrido:</span>
            <span className="text-white font-mono">{formatTime(elapsedTime)}</span>
          </div>
          {remainingTime !== null && (
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Tempo restante:</span>
              <span className="text-white font-mono">{formatTime(remainingTime)}</span>
            </div>
          )}
        </div>

        {/* Steps List */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {steps.map((step) => (
            <div key={step.id} className="space-y-1">
              <div className="flex items-center gap-3">
                {getStepIcon(step.status)}
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{step.label}</p>
                  {step.error && (
                    <p className="text-xs text-red-400 mt-0.5">{step.error}</p>
                  )}
                </div>
                {step.progress !== undefined && step.status === 'in-progress' && (
                  <span className="text-xs text-slate-400">{step.progress}%</span>
                )}
              </div>

              {/* Sub-progress bar */}
              {step.progress !== undefined && step.status === 'in-progress' && (
                <div className="ml-8 bg-slate-800 rounded-full h-1 overflow-hidden">
                  <div
                    className="bg-blue-500 h-full transition-all duration-200"
                    style={{ width: `${step.progress}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-slate-700 bg-slate-800/50">
          <p className="text-xs text-slate-400">
            {progressPercent === 100
              ? '✅ Processamento concluído!'
              : '⏳ Processando sua solicitação...'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIProgressWindow;
