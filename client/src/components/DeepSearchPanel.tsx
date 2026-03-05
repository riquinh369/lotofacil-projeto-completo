import { useState } from 'react';
import { Search, Loader, AlertCircle, CheckCircle, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export interface DeepSearchResult {
  query: string;
  sources: Array<{
    name: string;
    resultCount: number;
    relevanceScore: number;
    responseTime: number;
  }>;
  summary: string;
  keyInsights: string[];
  recommendations: string[];
  confidence: number;
  timestamp: number;
}

export function DeepSearchPanel() {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<DeepSearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!query.trim()) {
      setError('Digite uma query para buscar');
      return;
    }

    setIsSearching(true);
    setError(null);

    try {
      // Simular busca profunda
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const mockResult: DeepSearchResult = {
        query,
        sources: [
          {
            name: 'Web Search',
            resultCount: 42,
            relevanceScore: 0.87,
            responseTime: 450,
          },
          {
            name: 'News API',
            resultCount: 18,
            relevanceScore: 0.92,
            responseTime: 380,
          },
          {
            name: 'Public Data APIs',
            resultCount: 5,
            relevanceScore: 0.78,
            responseTime: 520,
          },
        ],
        summary: `Busca profunda para "${query}" encontrou 65 resultados de 3 fontes diferentes. ` +
          `A análise multi-fonte fornece uma visão completa do tópico com alta confiabilidade.`,
        keyInsights: [
          'Múltiplas fontes confirmam a relevância do tópico',
          'Notícias recentes mostram interesse atual',
          'Dados públicos disponíveis para análise',
          'Alta concordância entre fontes (87%)',
        ],
        recommendations: [
          'Aprofundar pesquisa com termos relacionados',
          'Monitorar notícias relacionadas',
          'Integrar dados de APIs externas',
          'Criar alertas para atualizações',
        ],
        confidence: 89,
        timestamp: Date.now(),
      };

      setResult(mockResult);
    } catch (err) {
      setError('Erro ao executar busca profunda. Tente novamente.');
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return 'text-green-400';
    if (confidence >= 70) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getRelevanceColor = (score: number) => {
    if (score >= 0.85) return 'bg-green-900 text-green-100';
    if (score >= 0.7) return 'bg-yellow-900 text-yellow-100';
    return 'bg-red-900 text-red-100';
  };

  return (
    <div className="w-full space-y-4">
      {/* Formulário de Busca */}
      <form onSubmit={handleSearch} className="space-y-3">
        <div className="flex gap-2">
          <Input
            placeholder="Digite sua query para busca profunda..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={isSearching}
            className="bg-slate-900 border-slate-700 text-white"
          />
          <Button
            type="submit"
            disabled={isSearching}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isSearching ? (
              <>
                <Loader size={16} className="mr-2 animate-spin" />
                Buscando...
              </>
            ) : (
              <>
                <Search size={16} className="mr-2" />
                Buscar
              </>
            )}
          </Button>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-900/20 border border-red-700 rounded text-red-300 text-sm">
            <AlertCircle size={16} />
            {error}
          </div>
        )}
      </form>

      {/* Resultados */}
      {result && (
        <div className="space-y-4">
          {/* Resumo */}
          <Card className="p-4 bg-slate-900 border-slate-700">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-semibold text-white">Resumo da Busca</h3>
              <div className="text-right">
                <p className="text-xs text-gray-400">Confiança</p>
                <p className={`text-2xl font-bold ${getConfidenceColor(result.confidence)}`}>
                  {result.confidence}%
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-300">{result.summary}</p>
          </Card>

          {/* Fontes */}
          <Card className="p-4 bg-slate-900 border-slate-700">
            <h3 className="font-semibold text-white mb-3">Fontes Consultadas</h3>
            <div className="space-y-2">
              {result.sources.map((source, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 bg-slate-800 rounded">
                  <div>
                    <p className="text-sm font-medium text-white">{source.name}</p>
                    <p className="text-xs text-gray-400">
                      {source.resultCount} resultados • {source.responseTime}ms
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getRelevanceColor(source.relevanceScore)}`}>
                      {Math.round(source.relevanceScore * 100)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Insights Principais */}
          <Card className="p-4 bg-slate-900 border-slate-700">
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
              <TrendingUp size={18} className="text-green-400" />
              Insights Principais
            </h3>
            <ul className="space-y-2">
              {result.keyInsights.map((insight, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                  <CheckCircle size={16} className="text-green-400 mt-0.5 flex-shrink-0" />
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Recomendações */}
          <Card className="p-4 bg-slate-900 border-slate-700">
            <h3 className="font-semibold text-white mb-3">Recomendações</h3>
            <ul className="space-y-2">
              {result.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Timestamp */}
          <p className="text-xs text-gray-500 text-center">
            Busca realizada em {new Date(result.timestamp).toLocaleString('pt-BR')}
          </p>
        </div>
      )}

      {/* Estado Vazio */}
      {!result && !isSearching && (
        <Card className="p-8 bg-slate-900 border-slate-700 text-center">
          <Search size={32} className="mx-auto mb-3 text-gray-500" />
          <p className="text-gray-400">
            Digite uma query acima para iniciar uma busca profunda multi-fonte
          </p>
        </Card>
      )}
    </div>
  );
}
