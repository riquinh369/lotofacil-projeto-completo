import React, { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { ChevronRight, Search, Loader } from 'lucide-react';
import './ConversationHistory.css';

interface Conversation {
  conversationId: string;
  title: string;
  messageCount?: number;
  createdAt: Date | string;
  updatedAt?: Date | string;
}

interface ConversationHistoryProps {
  onSelectConversation?: (conversationId: string) => void;
  onClose?: () => void;
}

export const ConversationHistory: React.FC<ConversationHistoryProps> = ({
  onSelectConversation,
  onClose,
}) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const { data: conversationsData } = trpc.brainChat.listConversations.useQuery();

  useEffect(() => {
    if (conversationsData) {
      setConversations(conversationsData as Conversation[]);
      setLoading(false);
    }
  }, [conversationsData]);

  const filteredConversations = conversations.filter((conv) =>
    conv.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="conversation-history">
      <div className="history-header">
        <h3>📚 Histórico de Conversas</h3>
        {onClose && (
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        )}
      </div>

      <div className="search-box">
        <Search size={16} className="search-icon" />
        <input
          type="text"
          placeholder="Buscar conversas..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="conversations-list">
        {loading ? (
          <div className="loading">
            <Loader className="spinner" />
            <p>Carregando conversas...</p>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma conversa encontrada</p>
            {searchTerm && <p className="empty-hint">Tente outro termo de busca</p>}
          </div>
        ) : (
          <div className="conversations-grid">
            {filteredConversations.map((conv) => (
              <div
                key={conv.conversationId}
                className="conversation-item"
                onClick={() => onSelectConversation?.(conv.conversationId)}
                role="button"
                tabIndex={0}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    onSelectConversation?.(conv.conversationId);
                  }
                }}
              >
                <div className="conv-icon">💬</div>
                <div className="conv-info">
                  <h4 className="conv-title">{conv.title}</h4>
                  <div className="conv-meta">
                    <span className="conv-messages">{conv.messageCount || 0} mensagens</span>
                    <span className="conv-date">{formatDate(conv.createdAt)}</span>
                  </div>
                </div>
                <ChevronRight size={18} className="conv-arrow" />
              </div>
            ))}
          </div>
        )}
      </div>

      {conversations.length > 0 && (
        <div className="history-stats">
          <div className="stat">
            <span className="stat-label">Total de Conversas</span>
            <span className="stat-value">{conversations.length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Mensagens Totais</span>
            <span className="stat-value">
              {conversations.reduce((sum, c) => sum + (c.messageCount || 0), 0)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
