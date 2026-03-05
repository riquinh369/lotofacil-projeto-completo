import { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Clock, AlertCircle, TrendingUp, History } from 'lucide-react';

/**
 * Dashboard de Auto-Improvement para gerenciar propostas e histórico de mudanças
 */
export default function AIAutoImprovementDashboard() {
  const [activeTab, setActiveTab] = useState('proposals');

  // Queries
  const proposalsQuery = trpc.aiAutoImprovement.getImprovementStatus.useQuery();
  const historyQuery = trpc.aiApproval.getHistory.useQuery({ limit: 50 });
  const statsQuery = trpc.aiApproval.getStats.useQuery();
  const reportQuery = trpc.aiAutoImprovement.getImprovementReport.useQuery();

  // Mutations
  const approveMutation = trpc.aiApproval.approveRequest.useMutation();
  const rejectMutation = trpc.aiApproval.rejectRequest.useMutation();
  const applyMutation = trpc.aiAutoImprovement.executeApprovedImprovement.useMutation();

  const handleApprove = async (requestId: string) => {
    try {
      await approveMutation.mutateAsync({ requestId });
      proposalsQuery.refetch();
      statsQuery.refetch();
    } catch (error) {
      console.error('Erro ao aprovar:', error);
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      await rejectMutation.mutateAsync({
        requestId,
        reason: 'Rejeitado pelo usuário',
      });
      proposalsQuery.refetch();
      statsQuery.refetch();
    } catch (error) {
      console.error('Erro ao rejeitar:', error);
    }
  };

  const handleApply = async (requestId: string) => {
    try {
      await applyMutation.mutateAsync({ requestId });
      proposalsQuery.refetch();
      statsQuery.refetch();
    } catch (error) {
      console.error('Erro ao aplicar:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'applied':
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'outline',
      approved: 'default',
      rejected: 'destructive',
      applied: 'secondary',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Dashboard de Auto-Improvement</h1>
        <p className="text-gray-500 mt-2">Gerencie propostas de melhoria e histórico de mudanças</p>
      </div>

      {/* Estatísticas */}
      {statsQuery.data && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total de Propostas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {statsQuery.data.stats.pending +
                  statsQuery.data.stats.approved +
                  statsQuery.data.stats.rejected +
                  statsQuery.data.stats.applied +
                  statsQuery.data.stats.reverted}
              </div>
              <p className="text-xs text-gray-500 mt-1">Todas as propostas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{statsQuery.data.stats.pending}</div>
              <p className="text-xs text-gray-500 mt-1">Aguardando aprovação</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Aprovadas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{statsQuery.data.stats.approved}</div>
              <p className="text-xs text-gray-500 mt-1">Taxa: {statsQuery.data.approvalRate}%</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Aplicadas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{statsQuery.data.stats.applied}</div>
              <p className="text-xs text-gray-500 mt-1">Sucesso: {statsQuery.data.successRate}%</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="proposals">Propostas Pendentes</TabsTrigger>
          <TabsTrigger value="approved">Aprovadas</TabsTrigger>
          <TabsTrigger value="applied">Aplicadas</TabsTrigger>
          <TabsTrigger value="history">Histórico</TabsTrigger>
          <TabsTrigger value="report">Relatório</TabsTrigger>
        </TabsList>

        {/* Propostas Pendentes */}
        <TabsContent value="proposals" className="space-y-4">
          {proposalsQuery.data?.pending && proposalsQuery.data.pending.length > 0 ? (
            proposalsQuery.data.pending.map((proposal: any) => (
              <Card key={proposal.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{proposal.title}</CardTitle>
                      <CardDescription>{proposal.description}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="outline">{proposal.type}</Badge>
                      <Badge
                        variant={
                          proposal.impact === 'high'
                            ? 'destructive'
                            : proposal.impact === 'medium'
                              ? 'default'
                              : 'secondary'
                        }
                      >
                        {proposal.impact}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium mb-2">Reasoning:</p>
                    <p className="text-sm text-gray-600">{proposal.reasoning}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleApprove(proposal.id)}
                      disabled={approveMutation.isPending}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Aprovar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReject(proposal.id)}
                      disabled={rejectMutation.isPending}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Rejeitar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="pt-6 text-center text-gray-500">
                Nenhuma proposta pendente no momento
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Propostas Aprovadas */}
        <TabsContent value="approved" className="space-y-4">
          {proposalsQuery.data?.pending && proposalsQuery.data.pending.length > 0 ? (
            proposalsQuery.data.pending
              .filter((p: any) => p.status === 'approved')
              .map((proposal: any) => (
                <Card key={proposal.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{proposal.title}</CardTitle>
                        <CardDescription>{proposal.description}</CardDescription>
                      </div>
                      <Badge className="bg-green-600">{proposal.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button
                      size="sm"
                      onClick={() => handleApply(proposal.id)}
                      disabled={applyMutation.isPending}
                    >
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Aplicar Agora
                    </Button>
                  </CardContent>
                </Card>
              ))
          ) : (
            <Card>
              <CardContent className="pt-6 text-center text-gray-500">
                Nenhuma proposta aprovada
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Propostas Aplicadas */}
        <TabsContent value="applied" className="space-y-4">
          {reportQuery.data?.appliedImprovements && reportQuery.data.appliedImprovements.length > 0 ? (
            reportQuery.data.appliedImprovements.map((improvement: any, idx: number) => (
              <Card key={idx}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Melhoria Aplicada</CardTitle>
                      <CardDescription>ID: {improvement.requestId}</CardDescription>
                    </div>
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Aplicada em: {new Date(improvement.timestamp).toLocaleString('pt-BR')}
                  </p>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="pt-6 text-center text-gray-500">
                Nenhuma melhoria aplicada ainda
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Histórico */}
        <TabsContent value="history" className="space-y-4">
          {historyQuery.data?.history && historyQuery.data.history.length > 0 ? (
            <div className="space-y-2">
              {historyQuery.data.history.map((event: any, idx: number) => (
                <Card key={idx}>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(event.action)}
                        <div>
                          <p className="font-medium capitalize">{event.action}</p>
                          <p className="text-sm text-gray-500">{event.requestId}</p>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500">
                        {new Date(event.timestamp).toLocaleString('pt-BR')}
                      </p>
                    </div>
                    {event.reason && (
                      <p className="text-sm text-gray-600 mt-2">Motivo: {event.reason}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6 text-center text-gray-500">
                Nenhum evento no histórico
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Relatório */}
        <TabsContent value="report" className="space-y-4">
          {reportQuery.data && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Resumo de Melhorias</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Total Aprovadas</p>
                      <p className="text-2xl font-bold">{reportQuery.data.summary.totalApproved}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Aplicadas</p>
                      <p className="text-2xl font-bold text-green-600">
                        {reportQuery.data.summary.totalApplied}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Revertidas</p>
                      <p className="text-2xl font-bold text-red-600">
                        {reportQuery.data.summary.totalReverted}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Taxa de Sucesso</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {reportQuery.data.summary.successRate}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Melhorias Revertidas</CardTitle>
                </CardHeader>
                <CardContent>
                  {reportQuery.data.revertedImprovements && reportQuery.data.revertedImprovements.length > 0 ? (
                    <div className="space-y-2">
                      {reportQuery.data.revertedImprovements.map((improvement: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between p-2 border rounded">
                          <div>
                            <p className="font-medium">{improvement.requestId}</p>
                            <p className="text-sm text-gray-500">Motivo: {improvement.reason}</p>
                          </div>
                          <XCircle className="w-5 h-5 text-red-600" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">Nenhuma melhoria foi revertida</p>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
