import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, AlertTriangle, Shield } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface ApprovalRequest {
  id: string;
  decisionId: string;
  type: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  requestedAt: number;
  status: 'pending' | 'approved' | 'rejected';
  expiresAt: number;
}

export function ApprovalPanel() {
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    approvalRate: 0,
  });
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  useEffect(() => {
    // Simular carregamento de requisições
    const mockRequests: ApprovalRequest[] = [
      {
        id: 'approval-1',
        decisionId: 'decision-1',
        type: 'optimization',
        priority: 'critical',
        description: 'Executar refatoração crítica de performance',
        requestedAt: Date.now() - 300000,
        status: 'pending',
        expiresAt: Date.now() + 1800000,
      },
      {
        id: 'approval-2',
        decisionId: 'decision-2',
        type: 'improvement',
        priority: 'high',
        description: 'Aplicar melhoria de segurança',
        requestedAt: Date.now() - 600000,
        status: 'approved',
        expiresAt: Date.now() + 3600000,
      },
      {
        id: 'approval-3',
        decisionId: 'decision-3',
        type: 'research',
        priority: 'medium',
        description: 'Pesquisar novas tendências',
        requestedAt: Date.now() - 900000,
        status: 'rejected',
        expiresAt: Date.now() + 7200000,
      },
    ];

    setRequests(mockRequests);

    // Calcular estatísticas
    const pending = mockRequests.filter((r) => r.status === 'pending').length;
    const approved = mockRequests.filter((r) => r.status === 'approved').length;
    const rejected = mockRequests.filter((r) => r.status === 'rejected').length;
    const total = mockRequests.length;

    setStats({
      pending,
      approved,
      rejected,
      approvalRate: total > 0 ? (approved / (approved + rejected)) * 100 : 0,
    });
  }, []);

  const handleApprove = (requestId: string) => {
    setRequests(
      requests.map((r) =>
        r.id === requestId ? { ...r, status: 'approved' as const } : r
      )
    );
    setSelectedRequest(null);
    setReason('');
  };

  const handleReject = (requestId: string) => {
    setRequests(
      requests.map((r) =>
        r.id === requestId ? { ...r, status: 'rejected' as const } : r
      )
    );
    setSelectedRequest(null);
    setReason('');
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-900 text-red-100';
      case 'high':
        return 'bg-orange-900 text-orange-100';
      case 'medium':
        return 'bg-yellow-900 text-yellow-100';
      case 'low':
        return 'bg-green-900 text-green-100';
      default:
        return 'bg-gray-900 text-gray-100';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'critical':
        return <AlertTriangle size={16} className="text-red-400" />;
      case 'high':
        return <AlertTriangle size={16} className="text-orange-400" />;
      default:
        return <Shield size={16} className="text-blue-400" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle size={16} className="text-green-400" />;
      case 'rejected':
        return <XCircle size={16} className="text-red-400" />;
      default:
        return <Clock size={16} className="text-yellow-400" />;
    }
  };

  const timeRemaining = (expiresAt: number) => {
    const remaining = expiresAt - Date.now();
    if (remaining < 0) return 'Expirado';
    const minutes = Math.floor(remaining / 60000);
    return `${minutes}min`;
  };

  const pendingRequests = requests.filter((r) => r.status === 'pending');

  return (
    <div className="w-full space-y-4">
      {/* Estatísticas */}
      <div className="grid grid-cols-4 gap-3">
        <Card className="p-3 bg-slate-900 border-slate-700">
          <p className="text-xs text-gray-400">Pendentes</p>
          <p className="text-2xl font-bold text-yellow-400">{stats.pending}</p>
        </Card>

        <Card className="p-3 bg-slate-900 border-slate-700">
          <p className="text-xs text-gray-400">Aprovadas</p>
          <p className="text-2xl font-bold text-green-400">{stats.approved}</p>
        </Card>

        <Card className="p-3 bg-slate-900 border-slate-700">
          <p className="text-xs text-gray-400">Rejeitadas</p>
          <p className="text-2xl font-bold text-red-400">{stats.rejected}</p>
        </Card>

        <Card className="p-3 bg-slate-900 border-slate-700">
          <p className="text-xs text-gray-400">Taxa Aprovação</p>
          <p className="text-2xl font-bold text-blue-400">
            {Math.round(stats.approvalRate)}%
          </p>
        </Card>
      </div>

      {/* Requisições Pendentes */}
      {pendingRequests.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-white">Ações Aguardando Aprovação</h3>
          {pendingRequests.map((request) => (
            <Card
              key={request.id}
              className={`p-4 bg-slate-900 border-2 transition-colors ${
                selectedRequest === request.id
                  ? 'border-blue-500'
                  : 'border-slate-700 hover:border-slate-600'
              }`}
              onClick={() => setSelectedRequest(request.id)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {getPriorityIcon(request.priority)}
                  <div>
                    <p className="text-sm font-medium text-white">{request.description}</p>
                    <p className="text-xs text-gray-400 mt-1">{request.type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(request.priority)}`}>
                    {request.priority.toUpperCase()}
                  </span>
                  <span className="text-xs text-gray-400">{timeRemaining(request.expiresAt)}</span>
                </div>
              </div>

              {selectedRequest === request.id && (
                <div className="space-y-3 pt-3 border-t border-slate-700">
                  <Input
                    placeholder="Motivo da decisão (opcional)..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="bg-slate-800 border-slate-600 text-white text-sm"
                  />

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleApprove(request.id)}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    >
                      <CheckCircle size={16} className="mr-2" />
                      Aprovar
                    </Button>
                    <Button
                      onClick={() => handleReject(request.id)}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                    >
                      <XCircle size={16} className="mr-2" />
                      Rejeitar
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Histórico de Requisições */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-white">Histórico</h3>
        <div className="max-h-48 overflow-y-auto space-y-2">
          {requests
            .filter((r) => r.status !== 'pending')
            .map((request) => (
              <Card
                key={request.id}
                className="p-3 bg-slate-900 border-slate-700 opacity-75 hover:opacity-100 transition-opacity"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 flex-1">
                    {getStatusIcon(request.status)}
                    <div>
                      <p className="text-sm text-white">{request.description}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(request.requestedAt).toLocaleString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      request.status === 'approved'
                        ? 'bg-green-900 text-green-100'
                        : 'bg-red-900 text-red-100'
                    }`}
                  >
                    {request.status === 'approved' ? 'Aprovada' : 'Rejeitada'}
                  </span>
                </div>
              </Card>
            ))}
        </div>
      </div>

      {pendingRequests.length === 0 && (
        <Card className="p-6 bg-slate-900 border-slate-700 text-center">
          <CheckCircle size={32} className="mx-auto mb-2 text-green-400" />
          <p className="text-gray-400">Nenhuma ação aguardando aprovação</p>
        </Card>
      )}
    </div>
  );
}
