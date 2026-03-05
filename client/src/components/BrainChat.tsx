import React, { useState, useRef, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Send, Loader, Brain, Zap, Copy, Clipboard } from 'lucide-react';
import './BrainChat.css';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  confidence?: number;
}

export const BrainChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [conversationId, setConversationId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Queries
  const { data: brainInfo } = trpc.brainChat.getBrainInfo.useQuery();

  // Mutations
  const createConversationMutation = trpc.brainChat.createConversation.useMutation({
    onSuccess: (data: any) => {
      setConversationId(data.conversationId);
    },
  });

  const sendMessageMutation = trpc.brainChat.sendMessage.useMutation({
    onSuccess: (response: any) => {
      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: response.message,
        timestamp: response.timestamp,
        confidence: response.confidence,
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    },
    onError: (error: any) => {
      console.error('Erro ao enviar mensagem:', error);
      setIsLoading(false);
    },
  });

  // Inicializar conversa
  useEffect(() => {
    if (!conversationId) {
      createConversationMutation.mutate();
    }
  }, []);

  // Auto-scroll para última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputValue.trim() || !conversationId || isLoading) return;

    // Adicionar mensagem do usuário
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Enviar para o servidor
    sendMessageMutation.mutate({
      message: inputValue,
      conversationId,
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    alert('Mensagem copiada para a área de transferência!');
  };

  const handlePasteMessage = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setInputValue((prev) => prev + text);
    } catch (err) {
      console.error('Erro ao colar:', err);
      alert('Não foi possível colar. Verifique as permissões.');
    }
  };

  return (
    <div className="brain-chat-container">
      <div className="brain-header">
        <div className="brain-title">
          <Brain className="brain-icon" />
          <div>
            <h1>Cérebro IA Lotofácil</h1>
            <p>Faça perguntas e veja como a IA se comporta</p>
          </div>
        </div>
        <div className="brain-stats">
          <div className="stat">
            <span className="label">Acurácia</span>
            <span className="value">{(brainInfo?.accuracy || 0) * 100}%</span>
          </div>
          <div className="stat">
            <span className="label">Status</span>
            <span className="value">{brainInfo?.status || 'Ativo'}</span>
          </div>
          <div className="stat">
            <span className="label">Confiança</span>
            <span className="value">{(brainInfo?.confidence || 0) * 100}%</span>
          </div>
        </div>
      </div>

      <div className="chat-area">
        {messages.length === 0 ? (
          <div className="empty-state">
            <Brain size={48} />
            <h2>Bem-vindo ao Cérebro IA</h2>
            <p>Faça perguntas sobre Lotofácil e veja como a IA responde</p>
            <div className="suggested-questions">
              <p className="suggestions-title">Perguntas sugeridas:</p>
              <button
                className="suggestion-btn"
                onClick={() => {
                  setInputValue('Quais são os números mais frequentes nos últimos sorteios?');
                }}
              >
                📊 Números mais frequentes
              </button>
              <button
                className="suggestion-btn"
                onClick={() => {
                  setInputValue('Qual estratégia você recomenda para aumentar minhas chances?');
                }}
              >
                🎯 Melhor estratégia
              </button>
              <button
                className="suggestion-btn"
                onClick={() => {
                  setInputValue('Como você calcula as probabilidades?');
                }}
              >
                🧮 Metodologia
              </button>
              <button
                className="suggestion-btn"
                onClick={() => {
                  setInputValue('Qual é a diferença entre você e Manus?');
                }}
              >
                🤖 Comparação com Manus
              </button>
            </div>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((msg) => (
              <div key={msg.id} className={`message message-${msg.role}`}>
                <div className="message-avatar">
                  {msg.role === 'user' ? '👤' : '🧠'}
                </div>
                <div className="message-content">
                  <p>{msg.content}</p>
                  {msg.confidence && msg.role === 'assistant' && (
                    <div className="message-meta">
                      <Zap size={12} />
                      <span>Confiança: {(msg.confidence * 100).toFixed(0)}%</span>
                    </div>
                  )}
                  <button
                    className="copy-btn"
                    onClick={() => handleCopyMessage(msg.content)}
                    title="Copiar mensagem"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="message message-assistant">
                <div className="message-avatar">🧠</div>
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="chat-input-area">
        <div className="input-wrapper">
          <textarea
            className="chat-input"
            placeholder="Faça uma pergunta ao Cérebro IA..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
            rows={3}
          />
          <div className="input-buttons">
            <button
              className="paste-btn"
              onClick={handlePasteMessage}
              disabled={isLoading}
              title="Colar da área de transferência"
            >
              <Clipboard size={18} />
            </button>
            <button
              className="send-btn"
              onClick={handleSendMessage}
              disabled={isLoading || !inputValue.trim()}
            >
              {isLoading ? (
                <Loader size={20} className="spinner" />
              ) : (
                <Send size={20} />
              )}
            </button>
          </div>
        </div>
        <p className="input-hint">
          Pressione Enter para enviar (Shift+Enter para nova linha)
        </p>
      </div>

      {brainInfo && (
        <div className="brain-info">
          <details>
            <summary>ℹ️ Informações sobre o Cérebro IA</summary>
            <div className="info-content">
              <div className="info-section">
                <h4>Comparação com Manus</h4>
                <ul>
                  <li>
                    <strong>Versão:</strong> {brainInfo.version}
                  </li>
                  <li>
                    <strong>Status:</strong> {brainInfo.status}
                  </li>
                  <li>
                    <strong>Features:</strong> {brainInfo.features.join(', ')}
                  </li>
                </ul>
              </div>
            </div>
          </details>
        </div>
      )}
    </div>
  );
};
