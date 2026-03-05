import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import './RecommendationFeedback.css';

interface RecommendationFeedbackProps {
  strategyId: string;
  recommendationId: string;
  strategy: string;
  confidence: number;
  onFeedbackSubmitted?: () => void;
}

export const RecommendationFeedback: React.FC<RecommendationFeedbackProps> = ({
  strategyId,
  recommendationId,
  strategy,
  confidence,
  onFeedbackSubmitted,
}) => {
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const registerFeedbackMutation = trpc.feedback.registerFeedback.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      setWasCorrect(null);
      setNotes('');
      setShowNotes(false);

      // Resetar após 3 segundos
      setTimeout(() => {
        setSubmitted(false);
      }, 3000);

      onFeedbackSubmitted?.();
    },
    onError: (error) => {
      console.error('Erro ao registrar feedback:', error);
    },
  });

  const handleSubmitFeedback = () => {
    if (wasCorrect === null) return;

    registerFeedbackMutation.mutate({
      strategyId,
      recommendationId,
      wasCorrect,
      confidence,
      notes: notes || undefined,
    });
  };

  if (submitted) {
    return (
      <div className="feedback-container feedback-submitted">
        <div className="feedback-success">
          <div className="success-icon">✓</div>
          <p>Obrigado! Seu feedback foi registrado e ajudará a melhorar a IA.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-container">
      <div className="feedback-header">
        <h3>Como foi essa recomendação?</h3>
        <p className="feedback-strategy">{strategy}</p>
      </div>

      <div className="feedback-buttons">
        <button
          className={`feedback-btn correct ${wasCorrect === true ? 'active' : ''}`}
          onClick={() => setWasCorrect(true)}
          disabled={registerFeedbackMutation.isPending}
        >
          <ThumbsUp size={20} />
          <span>Acertou</span>
        </button>

        <button
          className={`feedback-btn incorrect ${wasCorrect === false ? 'active' : ''}`}
          onClick={() => setWasCorrect(false)}
          disabled={registerFeedbackMutation.isPending}
        >
          <ThumbsDown size={20} />
          <span>Errou</span>
        </button>
      </div>

      {wasCorrect !== null && (
        <div className="feedback-details">
          <div className="confidence-display">
            <span className="label">Confiança da IA:</span>
            <span className="value">{(confidence * 100).toFixed(0)}%</span>
          </div>

          <button
            className="toggle-notes"
            onClick={() => setShowNotes(!showNotes)}
          >
            <MessageSquare size={16} />
            Adicionar notas (opcional)
          </button>

          {showNotes && (
            <textarea
              className="feedback-notes"
              placeholder="Compartilhe detalhes sobre o resultado (ex: números que saíram, padrões observados)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
            />
          )}

          <button
            className="submit-feedback"
            onClick={handleSubmitFeedback}
            disabled={registerFeedbackMutation.isPending}
          >
            {registerFeedbackMutation.isPending ? 'Enviando...' : 'Enviar Feedback'}
          </button>
        </div>
      )}
    </div>
  );
};
