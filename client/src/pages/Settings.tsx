import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ArrowLeft, Save, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";

export default function Settings() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isSaving, setIsSaving] = useState(false);

  const { data: preferences } = trpc.preferences.get.useQuery();
  const { data: syncStatus } = trpc.sync.status.useQuery();
  const { data: syncHistory } = trpc.sync.history.useQuery({ limit: 5 });

  const updatePreferences = trpc.preferences.update.useMutation();
  const syncNow = trpc.sync.syncNow.useMutation();

  const handleSavePreferences = async (data: any) => {
    setIsSaving(true);
    try {
      await updatePreferences.mutateAsync(data);
      toast.success("Preferências salvas com sucesso!");
    } catch (error) {
      toast.error("Erro ao salvar preferências");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSyncNow = async () => {
    try {
      await syncNow.mutateAsync({});
      toast.success("Sincronização iniciada!");
    } catch (error) {
      toast.error("Erro ao sincronizar");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Faça login para acessar as configurações</h1>
          <Button onClick={() => setLocation("/")}>Voltar</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/profile")}
            className="text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Configurações</h1>
            <p className="text-gray-400">Personalize sua experiência com a Lotofácil IA</p>
          </div>
        </div>

        {/* Preferências */}
        <Card className="bg-gray-900 border-gray-700 mb-6">
          <CardHeader>
            <CardTitle>Preferências de Estratégia</CardTitle>
            <CardDescription>Escolha sua estratégia preferida e modo de operação</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-medium">Estratégia Preferida</label>
              <Select defaultValue="2">
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="1">Híbrida (32 jogos - R$ 112)</SelectItem>
                  <SelectItem value="2">Intermediária (56 jogos - R$ 196)</SelectItem>
                  <SelectItem value="3">Completa (112 jogos - R$ 392)</SelectItem>
                  <SelectItem value="4">Extra (112 jogos - 7 fixas)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
              <div>
                <p className="font-medium">Modo Automático</p>
                <p className="text-sm text-gray-400">Deixe a IA escolher a melhor estratégia</p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Notificações */}
        <Card className="bg-gray-900 border-gray-700 mb-6">
          <CardHeader>
            <CardTitle>Notificações</CardTitle>
            <CardDescription>Controle como e quando você recebe atualizações</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
              <div>
                <p className="font-medium">Ativar Notificações</p>
                <p className="text-sm text-gray-400">Receba alertas de novos sorteios e mudanças</p>
              </div>
              <Switch defaultChecked />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium">Frequência de Notificações</label>
              <Select defaultValue="daily">
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="immediate">Imediata</SelectItem>
                  <SelectItem value="daily">Diária (resumo)</SelectItem>
                  <SelectItem value="weekly">Semanal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium">Tipos de Notificações</label>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="new-draw" defaultChecked className="w-4 h-4" />
                  <label htmlFor="new-draw" className="text-sm">
                    Novo sorteio realizado
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="strategy-change" defaultChecked className="w-4 h-4" />
                  <label htmlFor="strategy-change" className="text-sm">
                    Mudança de estratégia recomendada
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="pattern" defaultChecked className="w-4 h-4" />
                  <label htmlFor="pattern" className="text-sm">
                    Padrão descoberto pela IA
                  </label>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sincronização */}
        <Card className="bg-gray-900 border-gray-700 mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Sincronização de Dados
            </CardTitle>
            <CardDescription>Controle a atualização automática de sorteios</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
              <div>
                <p className="font-medium">Sincronização Automática</p>
                <p className="text-sm text-gray-400">Sincronize novos sorteios a cada 24h</p>
              </div>
              <Switch defaultChecked />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Próxima Sincronização</p>
                  <p className="text-sm text-gray-400">
                    {syncStatus?.isScheduled ? "Hoje às 02:00 AM" : "Desativada"}
                  </p>
                </div>
                <Button
                  onClick={handleSyncNow}
                  className="gap-2"
                  variant="outline"
                  disabled={syncStatus?.currentlyProcessing}
                >
                  <Zap className="w-4 h-4" />
                  {syncStatus?.currentlyProcessing ? "Sincronizando..." : "Sincronizar Agora"}
                </Button>
              </div>
            </div>

            {/* Histórico de Sincronizações */}
            {syncHistory && syncHistory.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-gray-700">
                <p className="font-medium text-sm">Histórico de Sincronizações</p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {syncHistory.map((sync: any, idx: number) => (
                    <div key={idx} className="p-3 bg-gray-800 rounded-lg text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">
                          {new Date(sync.createdAt).toLocaleDateString("pt-BR")} às{" "}
                          {new Date(sync.createdAt).toLocaleTimeString("pt-BR")}
                        </span>
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            sync.status === "success"
                              ? "bg-green-900 text-green-200"
                              : sync.status === "partial"
                                ? "bg-yellow-900 text-yellow-200"
                                : "bg-red-900 text-red-200"
                          }`}
                        >
                          {sync.status === "success"
                            ? "✓ Sucesso"
                            : sync.status === "partial"
                              ? "⚠ Parcial"
                              : "✗ Falha"}
                        </span>
                      </div>
                      <p className="text-gray-500 mt-1">
                        {sync.drawsSaved} de {sync.drawsFetched} sorteios salvos ({sync.successRate}%)
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Privacidade e Dados */}
        <Card className="bg-gray-900 border-gray-700 mb-6">
          <CardHeader>
            <CardTitle>Privacidade e Dados</CardTitle>
            <CardDescription>Gerencie seus dados pessoais</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
              <div>
                <p className="font-medium">Compartilhar Estatísticas Anônimas</p>
                <p className="text-sm text-gray-400">Ajude a melhorar a IA compartilhando dados anônimos</p>
              </div>
              <Switch defaultChecked />
            </div>

            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start text-left">
                📥 Baixar Meus Dados
              </Button>
              <Button variant="outline" className="w-full justify-start text-left text-red-400 hover:text-red-300">
                🗑️ Deletar Minha Conta
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Ações */}
        <div className="flex gap-3">
          <Button
            onClick={() => setLocation("/profile")}
            variant="outline"
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button
            onClick={() => handleSavePreferences({})}
            disabled={isSaving}
            className="flex-1 gap-2"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Salvando..." : "Salvar Alterações"}
          </Button>
        </div>
      </div>
    </div>
  );
}
