import { useState, useEffect } from 'react';
import { Search, Trash2, Download, Clock, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export interface SearchRecord {
  id: number;
  query: string;
  type: 'web' | 'news' | 'data' | 'deep';
  resultCount: number;
  responseTime: number;
  timestamp: number;
  cached: boolean;
}

export function SearchHistoryPanel() {
  const [searchHistory, setSearchHistory] = useState<SearchRecord[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<SearchRecord[]>([]);
  const [searchFilter, setSearchFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'web' | 'news' | 'data' | 'deep'>('all');
  const [stats, setStats] = useState({
    totalSearches: 0,
    cachedSearches: 0,
    avgResponseTime: 0,
  });

  useEffect(() => {
    // Simular carregamento do histórico
    const mockHistory: SearchRecord[] = [
      {
        id: 1,
        query: 'Análise de padrões Lotofácil',
        type: 'deep',
        resultCount: 24,
        responseTime: 1250,
        timestamp: Date.now() - 3600000,
        cached: false,
      },
      {
        id: 2,
        query: 'Câmbio USD BRL',
        type: 'data',
        resultCount: 1,
        responseTime: 450,
        timestamp: Date.now() - 7200000,
        cached: true,
      },
      {
        id: 3,
        query: 'Notícias sobre economia',
        type: 'news',
        resultCount: 15,
        responseTime: 800,
        timestamp: Date.now() - 10800000,
        cached: false,
      },
    ];

    setSearchHistory(mockHistory);
    filterHistory(mockHistory, searchFilter, typeFilter);

    // Calcular estatísticas
    const totalSearches = mockHistory.length;
    const cachedSearches = mockHistory.filter((s) => s.cached).length;
    const avgResponseTime =
      mockHistory.reduce((sum, s) => sum + s.responseTime, 0) / totalSearches;

    setStats({
      totalSearches,
      cachedSearches,
      avgResponseTime: Math.round(avgResponseTime),
    });
  }, []);

  const filterHistory = (
    history: SearchRecord[],
    filter: string,
    type: string
  ) => {
    let filtered = history;

    if (filter) {
      filtered = filtered.filter((s) =>
        s.query.toLowerCase().includes(filter.toLowerCase())
      );
    }

    if (type !== 'all') {
      filtered = filtered.filter((s) => s.type === type);
    }

    setFilteredHistory(filtered);
  };

  const handleSearchFilterChange = (value: string) => {
    setSearchFilter(value);
    filterHistory(searchHistory, value, typeFilter);
  };

  const handleTypeFilterChange = (type: 'all' | 'web' | 'news' | 'data' | 'deep') => {
    setTypeFilter(type);
    filterHistory(searchHistory, searchFilter, type);
  };

  const handleDeleteSearch = (id: number) => {
    const updated = searchHistory.filter((s) => s.id !== id);
    setSearchHistory(updated);
    filterHistory(updated, searchFilter, typeFilter);
  };

  const handleClearHistory = () => {
    if (confirm('Tem certeza que deseja limpar todo o histórico?')) {
      setSearchHistory([]);
      setFilteredHistory([]);
      setStats({ totalSearches: 0, cachedSearches: 0, avgResponseTime: 0 });
    }
  };

  const handleExportHistory = () => {
    const csv = [
      ['Data', 'Query', 'Tipo', 'Resultados', 'Tempo (ms)', 'Cache'],
      ...filteredHistory.map((s) => [
        new Date(s.timestamp).toLocaleString('pt-BR'),
        s.query,
        s.type,
        s.resultCount,
        s.responseTime,
        s.cached ? 'Sim' : 'Não',
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `search-history-${Date.now()}.csv`;
    a.click();
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'web':
        return 'bg-blue-900 text-blue-100';
      case 'news':
        return 'bg-orange-900 text-orange-100';
      case 'data':
        return 'bg-purple-900 text-purple-100';
      case 'deep':
        return 'bg-green-900 text-green-100';
      default:
        return 'bg-gray-900 text-gray-100';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'web':
        return 'Web';
      case 'news':
        return 'Notícias';
      case 'data':
        return 'Dados';
      case 'deep':
        return 'Profunda';
      default:
        return type;
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Estatísticas */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 bg-slate-900 border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total de Buscas</p>
              <p className="text-2xl font-bold text-blue-400">{stats.totalSearches}</p>
            </div>
            <Search className="text-blue-500" size={24} />
          </div>
        </Card>

        <Card className="p-4 bg-slate-900 border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Em Cache</p>
              <p className="text-2xl font-bold text-green-400">{stats.cachedSearches}</p>
            </div>
            <TrendingUp className="text-green-500" size={24} />
          </div>
        </Card>

        <Card className="p-4 bg-slate-900 border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Tempo Médio</p>
              <p className="text-2xl font-bold text-orange-400">{stats.avgResponseTime}ms</p>
            </div>
            <Clock className="text-orange-500" size={24} />
          </div>
        </Card>
      </div>

      {/* Filtros */}
      <div className="space-y-3">
        <Input
          placeholder="Buscar no histórico..."
          value={searchFilter}
          onChange={(e) => handleSearchFilterChange(e.target.value)}
          className="bg-slate-900 border-slate-700 text-white"
        />

        <div className="flex gap-2 flex-wrap">
          {(['all', 'web', 'news', 'data', 'deep'] as const).map((type) => (
            <Button
              key={type}
              variant={typeFilter === type ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleTypeFilterChange(type)}
              className={typeFilter === type ? 'bg-blue-600' : ''}
            >
              {type === 'all' ? 'Todas' : getTypeLabel(type)}
            </Button>
          ))}
        </div>
      </div>

      {/* Histórico */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredHistory.length > 0 ? (
          filteredHistory.map((record) => (
            <Card
              key={record.id}
              className="p-3 bg-slate-900 border-slate-700 hover:border-slate-600 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(record.type)}`}>
                      {getTypeLabel(record.type)}
                    </span>
                    {record.cached && (
                      <span className="px-2 py-1 rounded text-xs font-medium bg-green-900 text-green-100">
                        Cache
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-white font-medium">{record.query}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {record.resultCount} resultados • {record.responseTime}ms •{' '}
                    {new Date(record.timestamp).toLocaleString('pt-BR')}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteSearch(record.id)}
                  className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </Card>
          ))
        ) : (
          <Card className="p-4 bg-slate-900 border-slate-700 text-center">
            <p className="text-gray-400">Nenhuma pesquisa encontrada</p>
          </Card>
        )}
      </div>

      {/* Ações */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportHistory}
          className="flex-1"
        >
          <Download size={16} className="mr-2" />
          Exportar CSV
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={handleClearHistory}
          className="flex-1"
        >
          <Trash2 size={16} className="mr-2" />
          Limpar Histórico
        </Button>
      </div>
    </div>
  );
}
