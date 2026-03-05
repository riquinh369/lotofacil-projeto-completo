import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { useLocation } from 'wouter';
import { Menu, X, Home, BarChart3, Zap, Settings, LogOut, User, Brain, TrendingUp, Cpu, Lightbulb, Activity } from 'lucide-react';
import { NotificationBell } from './NotificationBell';
import { FloatingCards } from './FloatingCards';
import { PageTransition } from './PageTransition';
import './AppLayout.css';

interface AppLayoutProps {
  children: React.ReactNode;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  activeTab = 'home',
  onTabChange,
}) => {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [floatingCards, setFloatingCards] = useState(true);

  const navItems = [
    { id: 'home', label: 'Início', icon: Home, path: '/' },
    { id: 'strategies', label: 'Estratégias', icon: Zap, path: '/strategies' },
    { id: 'analytics', label: 'Análise', icon: BarChart3, path: '/analytics' },
    { id: 'analysis', label: 'Frequência', icon: TrendingUp, path: '/analysis' },
    { id: 'brain', label: 'Cérebro', icon: Brain, path: '/brain' },
    { id: 'ai-analysis', label: 'Análises IA', icon: Activity, path: '/ai-analysis' },
    { id: 'ai-insights', label: 'Insights IA', icon: Lightbulb, path: '/ai-insights' },
    { id: 'ai-improvements', label: 'Auto-Improvement', icon: Cpu, path: '/ai-improvements' },
    { id: 'settings', label: 'Configurações', icon: Settings, path: '/settings' },
  ];

  const handleTabChange = (tabId: string, path?: string) => {
    onTabChange?.(tabId);
    if (path) {
      window.location.href = path;
    }
    setSidebarOpen(false);
  };

  return (
    <div className="app-layout">
      {/* Top Navigation */}
      <header className="app-header">
        <div className="header-content">
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div className="header-logo">
            <div className="logo-icon">⚡</div>
            <h1>Lotofácil IA</h1>
          </div>

          <div className="header-user">
            {user && (
              <>
                <NotificationBell />
                <span className="user-name">{user.name || 'Usuário'}</span>
                <button
                  className="logout-btn"
                  onClick={() => {
                    logout();
                    window.location.href = '/';
                  }}
                  title="Sair"
                >
                  <LogOut size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="app-body">
        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <nav className="sidebar-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${location === item.path ? 'active' : ''}`}
                  onClick={() => handleTabChange(item.id, item.path)}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          <div className="content-wrapper">
            <PageTransition direction="forward">
              {children}
            </PageTransition>
          </div>
        </main>
      </div>

      {/* Bottom Navigation (Mobile) */}
      <nav className="bottom-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`bottom-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => handleTabChange(item.id)}
              title={item.label}
            >
              <Icon size={24} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Floating Cards */}
      {floatingCards && (
        <FloatingCards onClose={() => setFloatingCards(false)} />
      )}
    </div>
  );
};
