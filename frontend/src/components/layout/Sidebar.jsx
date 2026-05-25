import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Crosshair, Database, AlertTriangle,
  FileText, Settings, Shield, Plus, Radio,
  GitBranch, BarChart3, Activity, Archive,
} from 'lucide-react';

const NAV_GROUPS = [
  {
    label: 'Core',
    items: [
      { to: '/',            icon: LayoutDashboard, label: 'Dashboard',    end: true },
      { to: '/scan',        icon: Crosshair,       label: 'Scan Center' },
      { to: '/activity',    icon: Activity,        label: 'Live Activity' },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { to: '/findings',    icon: AlertTriangle,   label: 'Findings' },
      { to: '/attack-chain',icon: GitBranch,       label: 'Attack Chain' },
      { to: '/threat-intel',icon: BarChart3,       label: 'Threat Intel' },
    ],
  },
  {
    label: 'Assets',
    items: [
      { to: '/payloads',  icon: Database,  label: 'Payload Library' },
      { to: '/evidence',  icon: Archive,   label: 'Evidence Vault' },
      { to: '/reports',   icon: FileText,  label: 'Reports' },
    ],
  },
];

const BOTTOM_NAV = [
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside
      className="fixed left-0 top-0 h-screen w-56 flex flex-col z-40"
      style={{ background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)' }}
    >
      {/* Brand */}
      <div
        className="flex items-center gap-3 px-4 py-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div
          className="flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, rgba(34,211,238,0.15), rgba(167,139,250,0.15))',
            border: '1px solid rgba(34,211,238,0.3)',
          }}
        >
          <Shield size={15} style={{ color: 'var(--cyan)' }} />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            LLMGuardian
          </div>
          <div className="t-label" style={{ marginTop: 1 }}>Red Team Platform</div>
        </div>
      </div>

      {/* Quick action */}
      <div className="px-3 pt-3 pb-1">
        <button
          onClick={() => navigate('/scan')}
          className="btn btn-primary w-full justify-center"
          style={{ fontSize: 12, padding: '7px 12px' }}
        >
          <Plus size={13} />
          New Scan
        </button>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 px-2 py-2 overflow-y-auto">
        {NAV_GROUPS.map(({ label, items }) => (
          <div key={label} className="mb-3">
            <div className="px-2 py-1.5">
              <span className="t-label">{label}</span>
            </div>
            <div className="space-y-0.5">
              {items.map(({ to, icon: Icon, label: itemLabel, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-all duration-150 no-select"
                  style={({ isActive }) => ({
                    background: isActive ? 'rgba(34,211,238,0.08)' : 'transparent',
                    color: isActive ? 'var(--cyan)' : 'var(--text-secondary)',
                    fontWeight: isActive ? 500 : 400,
                  })}
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={14}
                        style={{ color: isActive ? 'var(--cyan)' : 'var(--text-muted)', flexShrink: 0 }}
                      />
                      <span className="flex-1 truncate text-xs">{itemLabel}</span>
                      {isActive && (
                        <span className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: 'var(--cyan)' }} />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-2 pb-3" style={{ borderTop: '1px solid var(--border)', paddingTop: 8 }}>
        {BOTTOM_NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs transition-all no-select"
            style={({ isActive }) => ({
              background: isActive ? 'rgba(34,211,238,0.08)' : 'transparent',
              color: isActive ? 'var(--cyan)' : 'var(--text-secondary)',
            })}
          >
            <Icon size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <span>{label}</span>
          </NavLink>
        ))}

        <div
          className="flex items-center gap-2 px-2.5 py-2 mt-1 rounded-lg"
          style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.12)' }}
        >
          <span className="w-1.5 h-1.5 rounded-full pulse flex-shrink-0" style={{ background: 'var(--green)' }} />
          <span className="text-xs" style={{ color: 'var(--green)' }}>Operational</span>
          <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>v1.0</span>
        </div>
      </div>
    </aside>
  );
}
