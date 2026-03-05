import React, { useState, useEffect } from 'react';
import './ThinkingDashboard.css';

interface ThinkingStep {
  step: number;
  description: string;
  calculation?: Record<string, unknown>;
  confidence?: number;
  reasoning?: string;
  duration?: number;
}

interface ThinkingDashboardProps {
  isThinking?: boolean;
  steps?: ThinkingStep[];
  overallConfidence?: number;
  onClose?: () => void;
}

export const ThinkingDashboard: React.FC<ThinkingDashboardProps> = ({
  isThinking = false,
  steps = [],
  overallConfidence = 0.78,
  onClose,
}) => {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [animatingSteps, setAnimatingSteps] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (steps.length > 0) {
      const newAnimatingSteps = new Set<number>();
      steps.forEach((_, idx) => {
        setTimeout(() => {
          newAnimatingSteps.add(idx);
          setAnimatingSteps(new Set(newAnimatingSteps));
        }, idx * 200);
      });
    }
  }, [steps]);

  return (
    <div className="thinking-dashboard">
      <div className="thinking-header">
        <h3>🧠 Pensamento da IA em Tempo Real</h3>
        {onClose && (
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        )}
      </div>

      {/* Indicador de Processamento */}
      <div className="thinking-status">
        {isThinking ? (
          <>
            <div className="thinking-spinner"></div>
            <span>Processando...</span>
          </>
        ) : (
          <>
            <div className="thinking-done">✓</div>
            <span>Processamento Concluído</span>
          </>
        )}
      </div>

      {/* Confiança Geral */}
      <div className="confidence-meter">
        <div className="confidence-label">
          <span>Confiança Geral</span>
          <span className="confidence-value">{(overallConfidence * 100).toFixed(1)}%</span>
        </div>
        <div className="confidence-bar">
          <div
            className="confidence-fill"
            style={{ width: `${overallConfidence * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Etapas de Raciocínio */}
      <div className="thinking-steps">
        <h4>Etapas de Raciocínio</h4>
        {steps.length === 0 ? (
          <div className="no-steps">
            <p>Nenhuma etapa de raciocínio disponível</p>
          </div>
        ) : (
          steps.map((step, idx) => (
            <div
              key={idx}
              className={`thinking-step ${animatingSteps.has(idx) ? 'animate' : ''}`}
              onClick={() => setExpandedStep(expandedStep === idx ? null : idx)}
            >
              <div className="step-header">
                <div className="step-number">{step.step}</div>
                <div className="step-info">
                  <p className="step-description">{step.description}</p>
                  {step.confidence && (
                    <span className="step-confidence">
                      Confiança: {(step.confidence * 100).toFixed(1)}%
                    </span>
                  )}
                </div>
                <div className="step-duration">
                  {step.duration && <span>{step.duration}ms</span>}
                </div>
              </div>

              {/* Detalhes Expandidos */}
              {expandedStep === idx && (
                <div className="step-details">
                  {step.reasoning && (
                    <div className="detail-section">
                      <h5>Raciocínio</h5>
                      <p>{step.reasoning}</p>
                    </div>
                  )}

                  {step.calculation && (
                    <div className="detail-section">
                      <h5>Cálculos</h5>
                      <div className="calculation-grid">
                        {Object.entries(step.calculation).map(([key, value]) => (
                          <div key={key} className="calculation-item">
                            <span className="calc-key">{key}:</span>
                            <span className="calc-value">
                              {typeof value === 'number'
                                ? value.toFixed(4)
                                : JSON.stringify(value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Legenda */}
      <div className="thinking-legend">
        <div className="legend-item">
          <div className="legend-color high"></div>
          <span>Alta Confiança (75%+)</span>
        </div>
        <div className="legend-item">
          <div className="legend-color medium"></div>
          <span>Confiança Média (50-75%)</span>
        </div>
        <div className="legend-item">
          <div className="legend-color low"></div>
          <span>Baixa Confiança (-50%)</span>
        </div>
      </div>
    </div>
  );
};
