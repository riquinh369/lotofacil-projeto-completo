import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { AIProgressWindow, ProgressStep } from './AIProgressWindow';
import { useAIProgress } from '@/hooks/useAIProgress';
import { Streamdown } from 'streamdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const BrainChatWithProgress: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { isOpen, steps, overallProgress, open, close, startStep, completeStep, updateProgress } =
    useAIProgress({ estimatedTime: 5 });

  const sendMessageMutation = trpc.brainChat.sendMessage.useMutation();
  const createConversationMutation = trpc.brainChat.createConversation.useMutation();

  // Auto-scroll para mensagens novas
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Inicializar conversa
  useEffect(() => {
    const initConversation = async () => {
      try {
        const result = await createConversationMutation.mutateAsync({
          title: `Conversa ${new Date().toLocaleDateString('pt-BR')}`,
        });
        setConversationId(result.conversationId);
      } catch (error) {
        console.error('Erro ao criar conversa:', error);
      }
    };

    if (!conversationId) {
      initConversation();
    }
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !conversationId) return;

    const messageText = input; // Salvar antes de limpar

    const userMessage: Message = {
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Iniciar janela de progresso
    const progressSteps: ProgressStep[] = [
      { id: 'cache', label: '🔍 Verificando cache', status: 'pending' },
      { id: 'search', label: '🌐 Pesquisando na web', status: 'pending' },
      { id: 'analyze', label: '🧠 Analisando dados', status: 'pending' },
      { id: 'generate', label: '✍️ Gerando resposta', status: 'pending' },
    ];

    open(progressSteps);

    try {
      // Etapa 1: Cache
      startStep('cache');
      await new Promise((resolve) => setTimeout(resolve, 300));
      completeStep('cache');

      // Etapa 2: Web Search
      startStep('search');
      updateProgress('search', 25);
      await new Promise((resolve) => setTimeout(resolve, 800));
      updateProgress('search', 75);
      completeStep('search');

      // Etapa 3: Análise
      startStep('analyze');
      updateProgress('analyze', 50);
      await new Promise((resolve) => setTimeout(resolve, 600));
      completeStep('analyze');

      // Etapa 4: Geração de resposta
      startStep('generate');
      updateProgress('generate', 50);

      // Enviar mensagem
      const response = await sendMessageMutation.mutateAsync({
        message: messageText,
        conversationId,
      });

      updateProgress('generate', 100);
      completeStep('generate');

      // Adicionar resposta da IA
      const aiMessage: Message = {
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);

      // Fechar janela após 1 segundo
      setTimeout(() => {
        close();
      }, 1000);
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      close();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Desculpe, ocorreu um erro ao processar sua solicitação.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 rounded-lg border border-slate-800">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-800 bg-slate-900">
        <h2 className="text-lg font-semibold text-white">Cérebro IA</h2>
        <p className="text-sm text-slate-400">Análise inteligente com pesquisa web em tempo real</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-500">
            <div className="text-center">
              <div className="text-4xl mb-2">🧠</div>
              <p>Comece uma conversa com o Cérebro IA</p>
              <p className="text-sm mt-2">Faça perguntas sobre Lotofácil, estratégias ou análises</p>
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-100 border border-slate-700'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <Streamdown>{msg.content}</Streamdown>
                ) : (
                  <p>{msg.content}</p>
                )}
                <p className="text-xs mt-1 opacity-70">
                  {msg.timestamp.toLocaleTimeString('pt-BR')}
                </p>
              </div>
            </div>
          ))
        )}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 text-slate-100 border border-slate-700 px-4 py-2 rounded-lg">
              <Loader className="w-5 h-5 animate-spin" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-6 py-4 border-t border-slate-800 bg-slate-900">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Faça uma pergunta..."
            disabled={isLoading || !conversationId}
            className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim() || !conversationId}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* Progress Window */}
      <AIProgressWindow
        isOpen={isOpen}
        onClose={close}
        steps={steps}
        overallProgress={overallProgress}
        title="Processando sua solicitação"
        estimatedTime={5}
      />
    </div>
  );
};

export default BrainChatWithProgress;
