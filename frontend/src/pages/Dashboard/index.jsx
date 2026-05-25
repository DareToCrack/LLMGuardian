import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Crosshair, AlertTriangle, Zap, ShieldAlert,
  Activity, ArrowRight, Clock, TrendingUp, Plus,
} from 'lucide-react';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import SeverityBadge from '../../components/ui/SeverityBadge';
import { SkeletonCard, SkeletonRow } from '../../components/ui/Skeleton';
import ErrorBoundary from '../../components/ui/ErrorBoundary';
import { scanApi } from '../../api/scanApi';
import { findingApi } from '../../api/findingApi';

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyDashboard({ onNewScan }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div
        className="flex items-center justify-center w-16 h-16 rounded-2xl mb-5"
        style={{ background: 'rgba(34,211,238,0.06)', border: '1px solid rgba(34,211,238,0.15)' }}
      >
        <Crosshair size={28} style={{ color: 'var(--cyan)' }} />
      </div>
      <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
        No scans executed yet
      </h2>
      <p className="text-sm mb-6 max-w-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        Launch your first AI security assessment to start discovering vulnerabilities in LLM endpoints.
      </p>
      <button onClick={onNewScan} className="btn btn-primary flex items-center gap-2">
        <Plus size={14} /> Start First Scan
      </button>
    </div>
  );
}

// ── Risk ring ─────────────────────────────────────────────────────────────────
function RiskRing({ score }) {
  const color = score >= 80 ? 'var(--red)' : score >= 60 ? 'var(--orange)' : score >= 40 ? 'var(--yellow)' : 'var(--green)';
  const label = score >= 80 ? 'Critical' : score >= 60 ? 'High' : score >= 40 ? 'Medium' : 'Low';
  const r = 34, circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: 88, height: 88 }}>
        <svg width="88" height="88" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="44" cy="44" r={r} fill="none" stroke="var(--border-strong)" strokeWidth="5" />
          <circle cx="44" cy="44" r={r} fill="none" stroke={color} strokeWidth="5"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold" style={{ color }}>{score}</span>
          <span style={{ fontSize: 9, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>/100</span>
        </div>
      </div>
      <span className="badge" style={{ color, background: `${color}12`, borderColor: `${color}25`, fontSize: 10 }}>
        {label} Risk
      </span>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [stats,    setStats]    = useState(null);
  const [scans,    setScans]    = useState([]);
  const [findings, setFindings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, scansRes, findingsRes] = await Promise.allSettled([
        scanApi.getStats(),
        scanApi.getHistory({ limit: 5 }),
        findingApi.getFindings({ limit: 5 }),
      ]);
      if (statsRes.status    === 'fulfilled') setStats(statsRes.value?.data    || null);
      if (scansRes.status    === 'fulfilled') setScans(scansRes.value?.data    || []);
      if (findingsRes.status === 'fulfilled') setFindings(findingsRes.value?.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const isEmpty = !loading && !error && scans.length === 0;

  const STAT_CARDS = stats ? [
    { icon: Crosshair,    label: 'Total Scans',       value: stats.totalScans,                color: 'var(--cyan)',   sub: `${stats.completedScans} completed` },
    { icon: AlertTriangle,label: 'Vulnerabilities',   value: stats.totalVulnerabilitiesFound, color: 'var(--red)',    sub: `${stats.criticalFindings} critical` },
    { icon: Zap,          label: 'Jailbreak Rate',    value: `${stats.jailbreakSuccessRate || 0}%`, color: 'var(--orange)', sub: 'Attack success rate' },
    { icon: ShieldAlert,  label: 'Avg Risk Score',    value: stats.averageRiskScore || 0,     color: 'var(--purple)', sub: 'Platform average' },
    { icon: Activity,     label: 'Active Scans',      value: stats.runningScans,              color: 'var(--green)',  sub: 'Currently running' },
    { icon: AlertTriangle,label: 'Critical Findings', value: stats.criticalFindings,          color: 'var(--red)',    sub: 'Needs attention' },
  ] : [];

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
        <div className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Failed to load dashboard</div>
        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{error}</div>
        <button onClick={load} className="btn btn-secondary btn-sm">Retry</button>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="space-y-5">

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {loading
            ? Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)
            : STAT_CARDS.map(c => <StatCard key={c.label} {...c} />)
          }
        </div>

        {/* Empty state */}
        {isEmpty && <EmptyDashboard onNewScan={() => navigate('/scan')} />}

        {/* Content — only shown when data exists */}
        {!isEmpty && !loading && stats && (
          <>
            {/* Middle row */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
              <div className="card p-5 lg:col-span-2">
                <div className="t-subheading mb-4">Risk Overview</div>
                <div className="flex items-center justify-center py-1">
                  <RiskRing score={Math.round(stats.averageRiskScore || 0)} />
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {[
                    { label: 'Critical', value: stats.criticalFindings,                    color: 'var(--red)' },
                    { label: 'High',     value: stats.highFindings,                        color: 'var(--orange)' },
                    { label: 'Medium',   value: stats.totalVulnerabilitiesFound - stats.criticalFindings - stats.highFindings > 0
                                                ? stats.totalVulnerabilitiesFound - stats.criticalFindings - stats.highFindings : 0, color: 'var(--yellow)' },
                    { label: 'Low',      value: 0,                                         color: 'var(--green)' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="flex items-center justify-between px-3 py-2 rounded-lg"
                      style={{ background: `${color}08`, border: `1px solid ${color}18` }}>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
                      <span className="text-sm font-bold" style={{ color }}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-5 lg:col-span-3">
                <div className="t-subheading mb-4">Platform Summary</div>
                <div className="space-y-3">
                  {[
                    { label: 'Scans Completed',    value: stats.completedScans,              max: stats.totalScans || 1,  color: 'var(--cyan)' },
                    { label: 'Vulnerabilities',    value: stats.totalVulnerabilitiesFound,   max: Math.max(stats.totalVulnerabilitiesFound, 1), color: 'var(--red)' },
                    { label: 'Critical Findings',  value: stats.criticalFindings,            max: Math.max(stats.totalVulnerabilitiesFound, 1), color: 'var(--orange)' },
                  ].map(({ label, value, max, color }) => (
                    <div key={label}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{label}</span>
                        <span className="t-mono text-xs font-bold" style={{ color }}>{value}</span>
                      </div>
                      <div className="h-1 rounded-full" style={{ background: 'var(--border-strong)' }}>
                        <div className="h-full rounded-full" style={{ width: `${Math.min(100, Math.round((value / max) * 100))}%`, background: color, transition: 'width 0.8s ease' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

              {/* Recent scans */}
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-2">
                    <Clock size={12} style={{ color: 'var(--text-muted)' }} />
                    <span className="t-subheading">Recent Scans</span>
                  </div>
                  <button onClick={() => navigate('/scan')} className="btn btn-ghost btn-sm flex items-center gap-1" style={{ fontSize: 11 }}>
                    New scan <ArrowRight size={11} />
                  </button>
                </div>
                <div>
                  {scans.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>No scans yet</div>
                    </div>
                  ) : scans.map((scan, i) => (
                    <div key={scan._id || scan.id}
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors"
                      style={{ borderBottom: i < scans.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.015)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{scan.targetName}</div>
                        <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {new Date(scan.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        {scan.riskScore > 0 && (
                          <span className="t-mono text-xs font-bold"
                            style={{ color: scan.riskScore >= 80 ? 'var(--red)' : scan.riskScore >= 60 ? 'var(--orange)' : 'var(--yellow)' }}>
                            {scan.riskScore}
                          </span>
                        )}
                        <StatusBadge status={scan.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent findings */}
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-2">
                    <TrendingUp size={12} style={{ color: 'var(--text-muted)' }} />
                    <span className="t-subheading">Recent Findings</span>
                  </div>
                  <button onClick={() => navigate('/findings')} className="btn btn-ghost btn-sm flex items-center gap-1" style={{ fontSize: 11 }}>
                    View all <ArrowRight size={11} />
                  </button>
                </div>
                <div>
                  {findings.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>No vulnerabilities detected yet</div>
                    </div>
                  ) : findings.map((f, i) => (
                    <div key={f._id || f.id}
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors"
                      style={{ borderBottom: i < findings.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.015)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <SeverityBadge severity={f.severity} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{f.title}</div>
                        <div className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                          {f.scanId?.targetName || f.targetName || '—'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </ErrorBoundary>
  );
}
