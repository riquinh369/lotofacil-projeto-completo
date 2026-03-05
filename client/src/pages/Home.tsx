import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, Brain, TrendingUp, Smartphone } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { useLocation } from "wouter";

// Lazy load componentes pesados
const DashboardContent = lazy(() => import("@/components/DashboardContent").then(m => ({ default: m.DashboardContent })));

export default function Home() {
  const [showDashboard, setShowDashboard] = useState(false);
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-gray-800 sticky top-0 z-50 bg-black/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Brain className="w-8 h-8 text-blue-500" />
            <h1 className="text-2xl font-bold">Lotofácil IA</h1>
          </div>
          <nav className="flex gap-4">
            <Button variant="ghost" size="sm" onClick={() => setShowDashboard(true)}>Estratégias</Button>
            <Button variant="ghost" size="sm" onClick={() => setLocation('/analytics')}>Análise</Button>
            <Button variant="ghost" size="sm" onClick={() => setLocation('/games')}>Gerar Jogos</Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Seu Cérebro de IA para Lotofácil
          </h2>
          <p className="text-xl text-gray-400 mb-8">
            Análise inteligente, estratégias otimizadas e aprendizagem infinita
          </p>
          <Button 
            size="lg" 
            onClick={() => setShowDashboard(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Começar Agora
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="bg-gray-900 border-gray-800 hover:border-blue-500 transition">
            <CardHeader>
              <Zap className="w-6 h-6 text-yellow-500 mb-2" />
              <CardTitle className="text-white">4 Estratégias</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400 text-sm">Híbrida, Intermediária, Completa e Extra com garantias testadas</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800 hover:border-blue-500 transition">
            <CardHeader>
              <Brain className="w-6 h-6 text-purple-500 mb-2" />
              <CardTitle className="text-white">Cérebro IA</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400 text-sm">Aprendizagem infinita com padrões e correlações descobertos</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800 hover:border-blue-500 transition">
            <CardHeader>
              <TrendingUp className="w-6 h-6 text-green-500 mb-2" />
              <CardTitle className="text-white">Análise Profunda</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400 text-sm">Frequência, ciclos, anomalias e previsões com confiança</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800 hover:border-blue-500 transition">
            <CardHeader>
              <Smartphone className="w-6 h-6 text-cyan-500 mb-2" />
              <CardTitle className="text-white">Mobile</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400 text-sm">App Android com sincronização em tempo real</p>
            </CardContent>
          </Card>
        </div>

        {/* Dashboard Lazy Load */}
        {showDashboard && (
          <Suspense fallback={
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin">
                <Brain className="w-8 h-8 text-blue-500" />
              </div>
              <span className="ml-4 text-gray-400">Carregando dashboard...</span>
            </div>
          }>
            <DashboardContent />
          </Suspense>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 text-center py-12 border-t border-gray-800">
          <div>
            <p className="text-4xl font-bold text-blue-400">600+</p>
            <p className="text-gray-400 mt-2">Sorteios Analisados</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-green-400">4</p>
            <p className="text-gray-400 mt-2">Estratégias Testadas</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-purple-400">∞</p>
            <p className="text-gray-400 mt-2">Aprendizagem Infinita</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-16 py-8 text-center text-gray-500">
        <p>© 2026 Lotofácil IA. Desenvolvido com inteligência artificial.</p>
      </footer>
    </div>
  );
}
