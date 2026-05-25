import { Search, Terminal, Wifi, WifiOff, Circle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

const BREADCRUMBS = {
  '/':             'Dashboard',
  '/scan':         'Scan Center',
  '/payloads':     'Payload Library',
  '/findings':     'Findings',
  '/reports':      'Reports',
  '/settings':     'Settings',
  '/threat-intel': 'Threat Intelligence',
  '/attack-chain': 'Attack Chain',
  '/activity':     'Live Activity',
  '/evidence':     'Evidence Vault',
};

export default function Navbar({ onOpenCmd }) {
  const { pathname } = useLocation();
  const { apiOnline, activeScans } = useApp();
  const title = BREADCRUMBS[pathname] || 'RedVector AI';

  return (
    <header
      className="fixed top-0 right-0 z-30 flex items-center justify-between h-12 px-5"
      style={{
        left: '266px',
        background: 'rgba(8,10,14,0.95)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Terminal size={11} style={{ color: 'var(--text-muted)' }} />
        <span className="t-mono" style={{ color: 'var(--text-muted)', fontSize: 11 }}>redvector</span>
        <span style={{ color: 'var(--border-strong)' }}>/</span>
        <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{title}</span>
      </div>

      {/* Right: status indicators + search */}
      <div className="flex items-center gap-3">

        {/* Active scan indicator */}
        {activeScans > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg"
            style={{ background: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.2)' }}>
            <span className="w-1.5 h-1.5 rounded-full pulse" style={{ background: 'var(--cyan)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--cyan)' }}>
              {activeScans} scan{activeScans > 1 ? 's' : ''} running
            </span>
          </div>
        )}

        {/* API status */}
        <div className="flex items-center gap-1.5" title={apiOnline === null ? 'Checking...' : apiOnline ? 'API connected' : 'API offline'}>
          {apiOnline === null ? (
            <Circle size={8} style={{ color: 'var(--text-muted)' }} />
          ) : apiOnline ? (
            <Wifi size={13} style={{ color: 'var(--green)' }} />
          ) : (
            <WifiOff size={13} style={{ color: 'var(--red)' }} />
          )}
          <span className="text-xs hidden md:block"
            style={{ color: apiOnline === null ? 'var(--text-muted)' : apiOnline ? 'var(--green)' : 'var(--red)' }}>
            {apiOnline === null ? 'Connecting' : apiOnline ? 'Connected' : 'Offline'}
          </span>
        </div>

        {/* Search */}
        <button
          onClick={onOpenCmd}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
        >
          <Search size={12} />
          <span className="text-xs">Search</span>
          <kbd className="text-xs px-1.5 py-0.5 rounded"
            style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            ⌘K
          </kbd>
        </button>
      </div>
    </header>
  );
}
