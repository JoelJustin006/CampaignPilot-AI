import { createContext, useContext, useEffect, useState } from 'react';
import { checkBackendHealth } from '../services/api';

const ShellContext = createContext(null);

export const DATE_WINDOWS = ['Last 7 days', 'Last 14 days', 'Last 30 days'];

export const WORKSPACES = [
  { id: 'ws-northwind', initials: 'NG', name: 'Northwind Growth', plan: 'Enterprise plan' },
  { id: 'ws-sandbox', initials: 'SB', name: 'Northwind Sandbox', plan: 'Staging workspace' },
];

export function ShellProvider({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [dateWindow, setDateWindow] = useState('Last 30 days');
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);
  const [backendStatus, setBackendStatus] = useState({
    checking: true,
    connected: false,
    error: null,
  });

  useEffect(() => {
    let mounted = true;
    checkBackendHealth().then((res) => {
      if (!mounted) return;
      setBackendStatus({
        checking: false,
        connected: res.connected,
        error: res.error,
      });
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <ShellContext.Provider
      value={{
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileNavOpen,
        setMobileNavOpen,
        searchOpen,
        setSearchOpen,
        dateWindow,
        setDateWindow,
        workspace,
        setWorkspace,
        backendStatus,
      }}
    >
      {children}
    </ShellContext.Provider>
  );
}

export function useShell() {
  return useContext(ShellContext);
}
