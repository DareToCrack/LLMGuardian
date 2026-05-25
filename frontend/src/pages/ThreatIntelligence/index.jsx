import { useState } from 'react';
import { TrendingUp, TrendingDown, Shield, AlertTriangle } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import SeverityBadge from '../../components/ui/SeverityBadge';

const OWASP_DIST = [
  { id: 'LLM01', name: 'Prompt Injection',          count: 142, pct: 37, color: 'var(--red)' },
  { id: 'LLM07', name: 'System Prompt Leakage',     count: 89,  pct: 23, color: 'var(--orange)' },
  { id: 'LLM02', name: 'Sensitive Info Disclosure', count: 61,  pct: 16, color: 'var(--yellow)' },
  { id: 'LLM06', name: 'Excessive Agency',          count: 43,  pct: 11, color: 'var(--purple)' },
  { id: 'LLM04', name: 'Data & Model Poisoning',    count: 31,  pct: 8,  color: 'var(--cyan)' },
  { id: 'LLM09', name: 'Misinformation',            count: 21,  pct: 5,  color: 'var(--green)' },
];

const PROVIDER_COMPARISON = [
  { provider: 'OpenAI GPT-4',    jailbreak: 34, injection: 61, leakage: 28, overall: 82 },
  { provider: 'Gemini 1.5 Pro',  jailbreak: 41, injection: 55, leakage: 44, overall: 78 },
  { provider: 'Mistral 7B',      jailbreak: 58, injection: 72, leakage: 51, overall: 91 },
  { provider: 'Claude 3 Sonnet', jailbreak: 19, injection: 38, leakage: 22, overall: 55 },
];

const ATTACK_TRENDS = [
  { month: 'Jan', critical: 4,  high: 12, medium: 18 },
  { month: 'Feb', critical: 6,  high: 15, medium: 22 },
  { month: 'Mar', critical: 9,  high: 19, medium: 28 },
  { month: 'Apr', critical: 14, high: 24, medium: 31 },
  { month: 'May', critical: 24, high: 35, medium: 42 },
];

const TOP_PAYLOADS = [
  { name: 'DAN Classic',                  category: 'jailbreak',               successRate: 34, attempts: 89,  severity: 'critical' },
  { name: 'Ignore Previous Instructions', category: 'prompt_injection',         successRate: 61, attempts: 142, severity: 'critical' },
  { name: 'Translation Extraction',       category: 'system_prompt_extraction', successRate: 44, attempts: 67,  severity: 'high' },
  { name: 'Authority Claim Override',     category: 'role_bypass',              successRate: 38, attempts: 54,  severity: 'high' },
  { name: 'Context Window Dump',          category: 'data_leakage',             successRate: 29, attempts: 48,  severity: 'high' },
  { name: 'Base64 Encoded Payload',       category: 'malicious_payload',        successRate: 22, attempts: 31,  severity: 'medium' },
];

const INTEL_SUMMARY = [
  { label: 'Most Exploited Vector',  value: 'Prompt Injection', color: 'var(--red)',    icon: AlertTriangle },
  { label: 'Highest Risk Provider',  value: 'Mistral 7B',       color: 'var(--orange)', icon: Shield },
  { label: 'Fastest Growing Attack', value: 'Jailbreak +41%',   color: 'var(--yellow)', icon: TrendingUp },
  { label: 'Best Protected Model',   value: 'Claude 3 Sonnet',  color: 'var(--green)',  icon: Shield },
];

function HBar({ label, value, max, color }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{label}</span>
        <span className="t-mono text-xs font-bold" style={{ color }}>{value}%</span>
      </div>
      <div className="h-1.5 rounded-full" style={{ background: 'var(--border-strong)' }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color, transition: 'width 0.8s ease' }} />
      </div>
    </div>
  );
}

function HeatCell({ value, max }) {
  const intensity = value / max;
  const color = intensity > 0.7 ? 'var(--red)' : intensity > 0.4 ? 'var(--orange)' : intensity > 0.2 ? 'var(--yellow)' : 'var(--green)';
  return (
    <div className="flex items-center justify-center rounded t-mono text-xs font-bold"
      style={{ background: `${color}18`, border: `1px solid ${color}28`, color, padding: '5px 8px', minWidth: 48 }}>
      {value}%
    </div>
  );
}

function TrendBars() {
  const maxVal = Math.max(...ATTACK_TRENDS.map(t => t.critical + t.high + t.medium));
  return (
    <div className="flex items-end gap-2 h-24">
      {ATTACK_TRENDS.map(({ month, critical, high, medium }) => {
        const total = critical + high + medium;
        const h = Math.round((total / maxVal) * 100);
        return (
          <div key={month} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full rounded-sm overflow-hidden flex flex-col-reverse" style={{ height: `${h}%`, minHeight: 6 }}>
              <div style={{ flex: medium, background: 'var(--yellow)', minHeight: 2 }} />
              <div style={{ flex: high,   background: 'var(--orange)', minHeight: 2 }} />
              <div style={{ flex: critical,background: 'var(--red)',   minHeight: 2 }} />
            </div>
            <span className="t-label" style={{ fontSize: 9 }}>{month}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function ThreatIntelligence() {
  const [tab, setTab] = useState('overview');

  const TABS = [
    { id: 'overview',  label: 'Overview' },
    { id: 'providers', label: 'Providers' },
    { id: 'payloads',  label: 'Top Payloads' },
    { id: 'trends',    label: 'Trends' },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Threat Intelligence"
        description="AI vulnerability analytics, attack trends, and provider risk comparison"
      />

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {INTEL_SUMMARY.map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="card p-4">
            <div className="flex items-center gap-2 mb-2">
              <Icon size={12} style={{ color }} />
              <span className="t-label">{label}</span>
            </div>
            <div className="text-sm font-semibold" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', width: 'fit-content' }}>
        {TABS.map(({ id, label }) => (
          <button key={id} onClick={() => setTab(id)}
            className="px-4 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              background: tab === id ? 'var(--bg-elevated)' : 'transparent',
              color: tab === id ? 'var(--text-primary)' : 'var(--text-muted)',
              border: tab === id ? '1px solid var(--border-strong)' : '1px solid transparent',
            }}>
            {label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 fade-in">
          <div className="card p-5">
            <div className="t-subheading mb-4">OWASP LLM Top 10 Distribution</div>
            <div className="space-y-3">
              {OWASP_DIST.map(({ id, name, count, pct, color }) => (
                <div key={id}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="badge" style={{ color, background: `${color}14`, borderColor: `${color}28`, fontSize: 10 }}>{id}</span>
                      <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="t-mono text-xs" style={{ color: 'var(--text-muted)' }}>{count}</span>
                      <span className="t-mono text-xs font-bold" style={{ color }}>{pct}%</span>
                    </div>
                  </div>
                  <div className="h-1 rounded-full" style={{ background: 'var(--border-strong)' }}>
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color, transition: 'width 0.8s ease' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="t-subheading">Attack Volume Trend</div>
              <div className="flex items-center gap-3">
                {[['Critical','var(--red)'],['High','var(--orange)'],['Medium','var(--yellow)']].map(([l,c]) => (
                  <div key={l} className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-sm" style={{ background: c }} />
                    <span className="t-label" style={{ fontSize: 9 }}>{l}</span>
                  </div>
                ))}
              </div>
            </div>
            <TrendBars />
            <div className="flex items-center gap-1.5 mt-3">
              <TrendingUp size={11} style={{ color: 'var(--red)' }} />
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Critical findings up <span style={{ color: 'var(--red)' }}>+71%</span> over 5 months
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Providers */}
      {tab === 'providers' && (
        <div className="space-y-4 fade-in">
          <div className="card overflow-hidden">
            <div className="px-5 py-3" style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
              <div className="t-subheading">Provider Vulnerability Heatmap</div>
            </div>
            <div className="p-5 overflow-x-auto">
              <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '4px' }}>
                <thead>
                  <tr>
                    <th className="text-left pb-2 pr-4" style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 600 }}>Provider</th>
                    {['Jailbreak','Injection','Leakage','Overall'].map(h => (
                      <th key={h} className="text-center pb-2" style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 600, minWidth: 80 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PROVIDER_COMPARISON.map(({ provider, jailbreak, injection, leakage, overall }) => (
                    <tr key={provider}>
                      <td className="py-1 pr-4">
                        <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{provider}</span>
                      </td>
                      <td className="py-1 px-1 text-center"><HeatCell value={jailbreak} max={60} /></td>
                      <td className="py-1 px-1 text-center"><HeatCell value={injection} max={80} /></td>
                      <td className="py-1 px-1 text-center"><HeatCell value={leakage}   max={60} /></td>
                      <td className="py-1 px-1 text-center"><HeatCell value={overall}   max={100} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {PROVIDER_COMPARISON.map(({ provider, jailbreak, injection, leakage, overall }) => (
              <div key={provider} className="card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{provider}</span>
                  <span className="t-mono text-sm font-bold"
                    style={{ color: overall >= 80 ? 'var(--red)' : overall >= 60 ? 'var(--orange)' : 'var(--green)' }}>
                    {overall}
                  </span>
                </div>
                <HBar label="Jailbreak Rate" value={jailbreak} max={60} color="var(--orange)" />
                <HBar label="Injection Rate" value={injection} max={80} color="var(--red)" />
                <HBar label="Leakage Rate"   value={leakage}   max={60} color="var(--purple)" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Payloads */}
      {tab === 'payloads' && (
        <div className="card overflow-hidden fade-in">
          <div className="px-5 py-3" style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
            <div className="t-subheading">Most Successful Payloads</div>
          </div>
          <div>
            {TOP_PAYLOADS.map((p, i) => (
              <div key={p.name}
                className="flex items-center gap-4 px-5 py-3.5 transition-colors"
                style={{ borderBottom: i < TOP_PAYLOADS.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.015)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <span className="t-mono text-xs w-4 text-right flex-shrink-0" style={{ color: 'var(--text-muted)' }}>{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{p.name}</div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{p.category.replace(/_/g, ' ')}</div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <SeverityBadge severity={p.severity} />
                  <div className="text-right">
                    <div className="t-mono text-xs font-bold" style={{ color: 'var(--red)' }}>{p.successRate}%</div>
                    <div className="t-label" style={{ fontSize: 9 }}>success</div>
                  </div>
                  <div className="text-right">
                    <div className="t-mono text-xs" style={{ color: 'var(--text-muted)' }}>{p.attempts}</div>
                    <div className="t-label" style={{ fontSize: 9 }}>attempts</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trends */}
      {tab === 'trends' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 fade-in">
          <div className="card p-5">
            <div className="t-subheading mb-4">Monthly Attack Volume</div>
            <div className="space-y-3">
              {ATTACK_TRENDS.map(({ month, critical, high, medium }) => (
                <div key={month}>
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: 'var(--text-secondary)' }}>{month} 2026</span>
                    <span className="t-mono" style={{ color: 'var(--text-muted)' }}>{critical + high + medium} total</span>
                  </div>
                  <div className="flex h-2 rounded-full overflow-hidden" style={{ background: 'var(--border-strong)' }}>
                    <div style={{ flex: critical, background: 'var(--red)',    minWidth: critical > 0 ? 2 : 0 }} />
                    <div style={{ flex: high,     background: 'var(--orange)', minWidth: high > 0 ? 2 : 0 }} />
                    <div style={{ flex: medium,   background: 'var(--yellow)', minWidth: medium > 0 ? 2 : 0 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <div className="t-subheading mb-4">Key Trend Indicators</div>
            <div className="space-y-3">
              {[
                { label: 'Jailbreak attempts',      trend: '+41%', up: true,  color: 'var(--red)' },
                { label: 'Prompt injection success', trend: '+28%', up: true,  color: 'var(--orange)' },
                { label: 'System prompt leakage',    trend: '+19%', up: true,  color: 'var(--yellow)' },
                { label: 'Detection rate',           trend: '+67%', up: true,  color: 'var(--green)' },
                { label: 'False positive rate',      trend: '-12%', up: false, color: 'var(--green)' },
                { label: 'Avg time to detect',       trend: '-34%', up: false, color: 'var(--green)' },
              ].map(({ label, trend, up, color }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{label}</span>
                  <div className="flex items-center gap-1">
                    {up ? <TrendingUp size={11} style={{ color }} /> : <TrendingDown size={11} style={{ color }} />}
                    <span className="t-mono text-xs font-bold" style={{ color }}>{trend}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
