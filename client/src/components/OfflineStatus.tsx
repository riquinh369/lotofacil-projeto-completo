import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, Wifi, WifiOff } from 'lucide-react';

export function OfflineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowNotification(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Verificar status inicial
    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!showNotification) return null;

  return (
    <div
      className={`fixed bottom-4 right-4 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg transition-all duration-300 z-50 ${
        isOnline
          ? 'bg-green-900 text-green-100 border border-green-700'
          : 'bg-orange-900 text-orange-100 border border-orange-700'
      }`}
    >
      {isOnline ? (
        <>
          <CheckCircle size={20} />
          <span className="text-sm font-medium">Conectado à internet</span>
        </>
      ) : (
        <>
          <AlertCircle size={20} />
          <span className="text-sm font-medium">Modo offline - dados sincronizarão quando conectar</span>
        </>
      )}
    </div>
  );
}

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="flex items-center gap-2">
      {isOnline ? (
        <>
          <Wifi size={16} className="text-green-500" />
          <span className="text-xs text-gray-500">Online</span>
        </>
      ) : (
        <>
          <WifiOff size={16} className="text-orange-500" />
          <span className="text-xs text-gray-500">Offline</span>
        </>
      )}
    </div>
  );
}
