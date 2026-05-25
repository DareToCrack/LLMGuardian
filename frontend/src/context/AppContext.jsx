import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [apiOnline, setApiOnline]         = useState(null);
  const [activeScans, setActiveScans]     = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [demoMode, setDemoMode]           = useState(false);

  const addNotification = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4500);
  }, []);

  const checkApiHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/health', { signal: AbortSignal.timeout(4000) });
      setApiOnline(res.ok);
    } catch {
      setApiOnline(false);
    }
  }, []);

  // Check API health on mount and every 30s
  useEffect(() => {
    checkApiHealth();
    const interval = setInterval(checkApiHealth, 30000);
    return () => clearInterval(interval);
  }, [checkApiHealth]);

  return (
    <AppContext.Provider value={{
      apiOnline, checkApiHealth,
      activeScans, setActiveScans,
      notifications, addNotification,
      demoMode, setDemoMode,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
