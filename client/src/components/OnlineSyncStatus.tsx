import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RotateCw } from 'lucide-react';
import { useSyncOnline } from '@/_core/hooks/useSyncOnline';

export const OnlineSyncStatus: React.FC = () => {
  const { isOnline, syncStatus, triggerSync } = useSyncOnline();
  const [showStatus, setShowStatus] = useState(false);

  useEffect(() => {
    // Mostrar status por 3 segundos quando muda
    setShowStatus(true);
    const timer = setTimeout(() => setShowStatus(false), 3000);
    return () => clearTimeout(timer);
  }, [isOnline, syncStatus]);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Status Badge */}
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
        isOnline 
          ? 'bg-green-900/20 text-green-400 border border-green-700/50' 
          : 'bg-red-900/20 text-red-400 border border-red-700/50'
      }`}>
        {isOnline ? (
          <>
            <Wifi size={16} />
            <span className="text-sm font-medium">Online</span>
            {syncStatus === 'syncing' && (
              <RotateCw size={14} className="animate-spin ml-1" />
            )}
            {syncStatus === 'synced' && (
              <span className="text-xs ml-1">✓ Sincronizado</span>
            )}
          </>
        ) : (
          <>
            <WifiOff size={16} />
            <span className="text-sm font-medium">Offline</span>
            <span className="text-xs ml-1">Dados locais</span>
          </>
        )}
      </div>

      {/* Sync Button */}
      {isOnline && syncStatus !== 'synced' && (
        <button
          onClick={triggerSync}
          className="mt-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg flex items-center gap-2 transition-colors"
        >
          <RotateCw size={14} />
          Sincronizar
        </button>
      )}
    </div>
  );
};
