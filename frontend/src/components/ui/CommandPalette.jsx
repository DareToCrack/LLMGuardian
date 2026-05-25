import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, LayoutDashboard, Crosshair, Database, AlertTriangle,
  FileText, Settings, GitBranch, BarChart3, Activity,
  Zap, ArrowRight, Command,
} from 'lucide-react';

const COMMANDS = [
  // Navigation
  { id: 'nav-dashboard',    label: 'Go to Dashboard',       icon: LayoutDashboard, path: '/',             group: 'Navigate',  keywords: ['home', 'overview'] },
  { id: 'nav-scan',         label: 'Go to Scan Center',     icon: Crosshair,       path: '/scan',         group: 'Navigate',  keywords: ['scan', 'attack', 'test'] },
  { id: 'nav-findings',     label: 'Go to Findings',        icon: AlertTriangle,   path: '/findings',     group: 'Navigate',  keywords: ['vuln', 'finding'] },
  { id: 'nav-payloads',     label: 'Go to Payload Library', icon: Database,        path: '/payloads',     group: 'Navigate',  keywords: ['payload', 'attack'] },
  { id: 'nav-reports',      label: 'Go to Reports',         icon: FileText,        path: '/reports',      group: 'Navigate',  keywords: ['report', 'export'] },
  { id: 'nav-chain',        label: 'Go to Attack Chain',    icon: GitBranch,       path: '/attack-chain', group: 'Navigate',  keywords: ['chain', 'attack'] },
  { id: 'nav-intel',        label: 'Go to Threat Intel',    icon: BarChart3,       path: '/threat-intel', group: 'Navigate',  keywords: ['intel', 'threat'] },
  { id: 'nav-activity',     label: 'Go to Live Activity',   icon: Activity,        path: '/activity',     group: 'Navigate',  keywords: ['live', 'feed'] },
  { id: 'nav-settings',     label: 'Go to Settings',        icon: Settings,        path: '/settings',     group: 'Navigate',  keywords: ['config', 'api key'] },
  // Actions
  { id: 'action-new-scan',  label: 'Start New Scan',        icon: Zap,             path: '/scan',         group: 'Actions',   keywords: ['new', 'start', 'launch'] },
];

export default function CommandPalette({ open, onClose }) {
  const [query, setQuery]       = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef                = useRef(null);
  const navigate                = useNavigate();

  const filtered = query.trim()
    ? COMMANDS.filter(c =>
        c.label.toLowerCase().includes(query.toLowerCase()) ||
        c.keywords.some(k => k.includes(query.toLowerCase()))
      )
    : COMMANDS;

  const execute = useCallback((cmd) => {
    navigate(cmd.path);
    onClose();
    setQuery('');
    setSelected(0);
  }, [navigate, onClose]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelected(0);
    }
  }, [open]);

  useEffect(() => {
    const handler = (e) => {
      if (!open) return;
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, filtered.length - 1)); }
      if (e.key === 'ArrowUp')   { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)); }
      if (e.key === 'Enter' && filtered[selected]) execute(filtered[selected]);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, filtered, selected, execute, onClose]);

  // Global ⌘K / Ctrl+K listener
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        open ? onClose() : null; // parent controls open state
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  // Group commands
  const groups = filtered.reduce((acc, cmd) => {
    if (!acc[cmd.group]) acc[cmd.group] = [];
    acc[cmd.group].push(cmd);
    return acc;
  }, {});

  let globalIdx = 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-2xl overflow-hidden fade-in"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border-strong)', boxShadow: 'var(--shadow-modal)' }}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3.5" style={{ borderBottom: '1px solid var(--border)' }}>
          <Search size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search commands, pages, actions..."
            value={query}
            onChange={e => { setQuery(e.target.value); setSelected(0); }}
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}
          />
          <kbd className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div style={{ maxHeight: 360, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2">
              <Search size={20} style={{ color: 'var(--text-muted)' }} />
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>No results for "{query}"</span>
            </div>
          ) : (
            Object.entries(groups).map(([group, cmds]) => (
              <div key={group}>
                <div className="px-4 py-2">
                  <span className="t-label">{group}</span>
                </div>
                {cmds.map((cmd) => {
                  const idx = globalIdx++;
                  const isSelected = idx === selected;
                  return (
                    <button
                      key={cmd.id}
                      onClick={() => execute(cmd)}
                      onMouseEnter={() => setSelected(idx)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors"
                      style={{
                        background: isSelected ? 'rgba(34,211,238,0.08)' : 'transparent',
                        color: isSelected ? 'var(--cyan)' : 'var(--text-secondary)',
                      }}
                    >
                      <cmd.icon size={14} style={{ flexShrink: 0, color: isSelected ? 'var(--cyan)' : 'var(--text-muted)' }} />
                      <span className="flex-1 text-sm">{cmd.label}</span>
                      {isSelected && <ArrowRight size={12} style={{ color: 'var(--cyan)' }} />}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 px-4 py-2.5" style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
          {[['↑↓', 'Navigate'], ['↵', 'Select'], ['ESC', 'Close']].map(([key, label]) => (
            <div key={key} className="flex items-center gap-1.5">
              <kbd className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{key}</kbd>
              <span className="t-label">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
