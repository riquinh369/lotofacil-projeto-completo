import { useEffect, useState, useCallback } from 'react';

export interface PendingRequest {
  id: string;
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
  timestamp: number;
  retries: number;
}

export interface OfflineSyncState {
  isOnline: boolean;
  pendingRequests: PendingRequest[];
  isSyncing: boolean;
  lastSyncTime: number | null;
  syncError: string | null;
}

/**
 * Hook para sincronização offline/online
 */
export function useOfflineSync() {
  const [state, setState] = useState<OfflineSyncState>({
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    pendingRequests: [],
    isSyncing: false,
    lastSyncTime: null,
    syncError: null,
  });

  // Monitorar conexão
  useEffect(() => {
    const handleOnline = () => {
      console.log('[Offline] Going online');
      setState((prev) => ({
        ...prev,
        isOnline: true,
        syncError: null,
      }));
      
      // Sincronizar dados pendentes
      syncPendingRequests();
    };

    const handleOffline = () => {
      console.log('[Offline] Going offline');
      setState((prev) => ({
        ...prev,
        isOnline: false,
      }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Carregar requisições pendentes do IndexedDB
  const loadPendingRequests = useCallback(async () => {
    try {
      const db = await openIndexedDB();
      const requests = await db.getAllFromStore('pending-requests');
      setState((prev) => ({
        ...prev,
        pendingRequests: requests,
      }));
      return requests;
    } catch (error) {
      console.error('[Offline] Error loading pending requests:', error);
      return [];
    }
  }, []);

  // Adicionar requisição pendente
  const addPendingRequest = useCallback(
    async (request: Omit<PendingRequest, 'id' | 'timestamp' | 'retries'>) => {
      try {
        const db = await openIndexedDB();
        const pendingRequest: PendingRequest = {
          ...request,
          id: `${Date.now()}-${Math.random()}`,
          timestamp: Date.now(),
          retries: 0,
        };

        await db.addToStore('pending-requests', pendingRequest);
        
        setState((prev) => ({
          ...prev,
          pendingRequests: [...prev.pendingRequests, pendingRequest],
        }));

        return pendingRequest;
      } catch (error) {
        console.error('[Offline] Error adding pending request:', error);
        throw error;
      }
    },
    []
  );

  // Sincronizar requisições pendentes
  const syncPendingRequests = useCallback(async () => {
    if (!state.isOnline || state.isSyncing) return;

    setState((prev) => ({
      ...prev,
      isSyncing: true,
      syncError: null,
    }));

    try {
      const requests = await loadPendingRequests();
      const db = await openIndexedDB();
      let successCount = 0;
      let errorCount = 0;

      for (const request of requests) {
        try {
          const response = await fetch(request.url, {
            method: request.method,
            headers: request.headers,
            body: request.body,
          });

          if (response.ok) {
            // Remover requisição bem-sucedida
            await db.deleteFromStore('pending-requests', request.id);
            successCount++;

            // Notificar sucesso
            window.dispatchEvent(
              new CustomEvent('offline-sync-success', {
                detail: { request, response },
              })
            );
          } else {
            errorCount++;
          }
        } catch (error) {
          console.error('[Offline] Sync error for request:', request.id, error);
          errorCount++;

          // Incrementar retry count
          request.retries++;
          if (request.retries < 3) {
            await db.updateInStore('pending-requests', request);
          } else {
            // Remover após 3 tentativas
            await db.deleteFromStore('pending-requests', request.id);
          }
        }
      }

      setState((prev) => ({
        ...prev,
        isSyncing: false,
        lastSyncTime: Date.now(),
        pendingRequests: requests.filter((r) => r.retries < 3),
      }));

      console.log(
        `[Offline] Sync complete: ${successCount} success, ${errorCount} errors`
      );
    } catch (error) {
      console.error('[Offline] Sync failed:', error);
      setState((prev) => ({
        ...prev,
        isSyncing: false,
        syncError: (error as Error).message,
      }));
    }
  }, [state.isOnline, state.isSyncing, loadPendingRequests]);

  // Fazer requisição com fallback offline
  const fetchWithOfflineSupport = useCallback(
    async (
      url: string,
      options: RequestInit = {}
    ): Promise<Response | null> => {
      try {
        // Tentar rede
        const response = await fetch(url, options);

        if (response.ok) {
          return response;
        }

        // Se não está online, adicionar à fila
        if (!state.isOnline) {
          await addPendingRequest({
            url,
            method: options.method || 'GET',
            headers: (options.headers as Record<string, string>) || {},
            body: options.body as string | undefined,
          });
          return null;
        }

        return response;
      } catch (error) {
        console.error('[Offline] Fetch error:', error);

        // Se erro de rede e offline, adicionar à fila
        if (!state.isOnline) {
          await addPendingRequest({
            url,
            method: options.method || 'GET',
            headers: (options.headers as Record<string, string>) || {},
            body: options.body as string | undefined,
          });
        }

        return null;
      }
    },
    [state.isOnline, addPendingRequest]
  );

  // Limpar requisições pendentes
  const clearPendingRequests = useCallback(async () => {
    try {
      const db = await openIndexedDB();
      await db.clearStore('pending-requests');
      setState((prev) => ({
        ...prev,
        pendingRequests: [],
      }));
    } catch (error) {
      console.error('[Offline] Error clearing pending requests:', error);
    }
  }, []);

  return {
    ...state,
    loadPendingRequests,
    addPendingRequest,
    syncPendingRequests,
    fetchWithOfflineSupport,
    clearPendingRequests,
  };
}

/**
 * Abrir IndexedDB
 */
function openIndexedDB(): Promise<{
  getAllFromStore: (storeName: string) => Promise<any[]>;
  addToStore: (storeName: string, data: any) => Promise<void>;
  updateInStore: (storeName: string, data: any) => Promise<void>;
  deleteFromStore: (storeName: string, key: string) => Promise<void>;
  clearStore: (storeName: string) => Promise<void>;
}> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('LotofacilDB', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;

      resolve({
        getAllFromStore: (storeName: string) => {
          return new Promise((res, rej) => {
            const tx = db.transaction([storeName], 'readonly');
            const store = tx.objectStore(storeName);
            const getAllRequest = store.getAll();
            getAllRequest.onsuccess = () => res(getAllRequest.result);
            getAllRequest.onerror = () => rej(getAllRequest.error);
          });
        },
        addToStore: (storeName: string, data: any) => {
          return new Promise((res, rej) => {
            const tx = db.transaction([storeName], 'readwrite');
            const store = tx.objectStore(storeName);
            const addRequest = store.add(data);
            addRequest.onsuccess = () => res();
            addRequest.onerror = () => rej(addRequest.error);
          });
        },
        updateInStore: (storeName: string, data: any) => {
          return new Promise((res, rej) => {
            const tx = db.transaction([storeName], 'readwrite');
            const store = tx.objectStore(storeName);
            const updateRequest = store.put(data);
            updateRequest.onsuccess = () => res();
            updateRequest.onerror = () => rej(updateRequest.error);
          });
        },
        deleteFromStore: (storeName: string, key: string) => {
          return new Promise((res, rej) => {
            const tx = db.transaction([storeName], 'readwrite');
            const store = tx.objectStore(storeName);
            const deleteRequest = store.delete(key);
            deleteRequest.onsuccess = () => res();
            deleteRequest.onerror = () => rej(deleteRequest.error);
          });
        },
        clearStore: (storeName: string) => {
          return new Promise((res, rej) => {
            const tx = db.transaction([storeName], 'readwrite');
            const store = tx.objectStore(storeName);
            const clearRequest = store.clear();
            clearRequest.onsuccess = () => res();
            clearRequest.onerror = () => rej(clearRequest.error);
          });
        },
      });
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('pending-requests')) {
        db.createObjectStore('pending-requests', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('cached-data')) {
        db.createObjectStore('cached-data', { keyPath: 'key' });
      }
    };
  });
}
