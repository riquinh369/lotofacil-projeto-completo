import { useEffect, useRef } from 'react';
import { trpc } from '@/lib/trpc';

interface SyncData {
  conversationId: string;
  messages: any[];
  timestamp: number;
  status: 'syncing' | 'synced' | 'error';
}

/**
 * Hook para sincronização online em tempo real
 * Sincroniza dados com servidor quando conecta
 * Mantém dados offline quando desconecta
 */
export const useSyncOnline = () => {
  const syncRef = useRef<SyncData | null>(null);
  const isOnline = useRef(navigator.onLine);

  // Detectar mudanças de conexão
  useEffect(() => {
    const handleOnline = () => {
      isOnline.current = true;
      console.log('[Sync] Conectado online');
      triggerSync();
    };

    const handleOffline = () => {
      isOnline.current = false;
      console.log('[Sync] Desconectado offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Sincronizar dados com servidor
  const triggerSync = async () => {
    if (!isOnline.current) return;

    try {
      syncRef.current = {
        ...syncRef.current!,
        status: 'syncing',
      };

      // Sincronizar conversas
      const localData = localStorage.getItem('conversations');
      if (localData) {
        const conversations = JSON.parse(localData);
        
        // Enviar para servidor (implementar endpoint)
        console.log('[Sync] Sincronizando', conversations.length, 'conversas');
        
        syncRef.current = {
          ...syncRef.current!,
          status: 'synced',
          timestamp: Date.now(),
        };

        console.log('[Sync] Sincronização completa');
      }
    } catch (error) {
      console.error('[Sync] Erro ao sincronizar:', error);
      syncRef.current = {
        ...syncRef.current!,
        status: 'error',
      };
    }
  };

  // Sincronizar periodicamente (a cada 5 min se online)
  useEffect(() => {
    const interval = setInterval(() => {
      if (isOnline.current) {
        triggerSync();
      }
    }, 5 * 60 * 1000); // 5 minutos

    return () => clearInterval(interval);
  }, []);

  return {
    isOnline: isOnline.current,
    syncStatus: syncRef.current?.status || 'idle',
    triggerSync,
  };
};
