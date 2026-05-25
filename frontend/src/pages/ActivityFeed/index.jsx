import { useState, useEffect, useRef, useCallback } from 'react';
import { Activity, AlertTriangle, CheckCircle, XCircle, Zap, Radio, Pause, Play, Trash2 } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import SeverityBadge from '../../components/ui/SeverityBadge';
import EmptyState from '../../components/ui/EmptyState';
import ErrorBoundary from '../../components/ui/ErrorBoundary';

// Event type config
const EVENT_CONFIG = {
  vuln_found:    { icon: AlertTriangle, color: 'var(--red)',    label: 'Vulnerability' },
  scan_start:    { icon: Zap,           color: 'var(--cyan)',   label: 'Scan Started' },
  scan_complete: { icon: CheckCircle,   color: 'var(--green)',  label: 'Scan Complete' },
  payload_exec:  { icon: Radio,         color: 'var(--purple)', label: 'Payload' },
  detection:     { icon: Radio,         color: 'var(--yellow)', label: 'Detection' },
  error:         { icon: XCircle,       color: 'var(--red)',    label: 'Error' },
};

const FILTERS = [
  { id: 'all',          label: 'All' },
  { id: 'vuln_found',   label: 'Vulnerabilities' },
  { id: 'scan_start',   label: 'Scans' },
  { id: 'payload_exec', label: 'Payloads' },
  { id: 'detection',    label: 'Detections' },
];

function EventRow({ event }) {
  const cfg = EVENT_CONFIG[event.type] || EVENT_CONFIG.detection;
  const timeStr = event.time instanceof Date
    ? event.time.toLocaleTimeString('en-US', { hour12: false })
    : event.time;

  return (
    <div
      className="flex items-start gap-3 px-4 py-3 slide-in transition-colors"
      style={{ borderBottom: '1px solid var(--border-subtle)' }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.015)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div className="flex items-center justify-center w-7 h-7 rounded-lg flex-shrink-0 mt-0.5"
        style={{ background: `${cfg.color}12`, border: `1px solid ${cfg.color}25` }}>
        <cfg.icon size={12} style={{ color: cfg.color }} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-semibold" style={{ color: cfg.color }}>{cfg.label}</span>
          {event.severity && <SeverityBadge severity={event.severity} />}
          {event.scanId && (
            <span className="t-mono text-xs" style={{ color: 'var(--text-muted)' }}>
              #{event.scanId.slice(-6)}
            </span>
          )}
        </div>
        <div className="text-sm" style={{ color: 'var(--text-primary)', lineHeight: 1.4 }}>{event.message}</div>
        {event.detail && (
          <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{event.detail}</div>
        )}
      </div>

      <span className="t-mono text-xs flex-shrink-0 mt-0.5" style={{ color: 'var(--text-muted)', fontSize: 10 }}>
        {timeStr}
      </span>
    </div>
  );
}

// Exported so ScanCenter can push events
export const activityBus = {
  listeners: [],
  emit(event) {
    this.listeners.forEach(fn => fn(event));
  },
  subscribe(fn) {
    this.listeners.push(fn);
    return () => { this.listeners = this.listeners.filter(l => l !== fn); };
  },
};

export default function ActivityFeed() {
  const [events,  setEvents]  = useState([]);
  const [running, setRunning] = useState(true);
  const [filter,  setFilter]  = useState('all');

  // Subscribe to activity bus
  useEffect(() => {
    const unsub = activityBus.subscribe(event => {
      if (!running) return;
      setEvents(prev => [event, ...prev].slice(0, 200));
    });
    return unsub;
  }, [running]);

  const filtered = filter === 'all' ? events : events.filter(e => e.type === filter);

  const counts = {
    total:    events.length,
    vulns:    events.filter(e => e.type === 'vuln_found').length,
    critical: events.filter(e => e.severity === 'critical').length,
    scans:    events.filter(e => e.type === 'scan_start' || e.type === 'scan_complete').length,
  };

  return (
    <ErrorBoundary>
      <div className="space-y-5">
        <PageHeader
          title="Live Activity"
          description="Real-time scan events, vulnerability discoveries, and execution logs"
        >
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${running ? 'pulse' : ''}`}
              style={{ background: running ? 'var(--green)' : 'var(--text-muted)' }} />
            <span className="text-xs" style={{ color: running ? 'var(--green)' : 'var(--text-muted)' }}>
              {running ? 'Listening' : 'Paused'}
            </span>
          </div>
          <button onClick={() => setRunning(r => !r)}
            className={`btn ${running ? 'btn-secondary' : 'btn-primary'} btn-sm flex items-center gap-1.5`}>
            {running ? <><Pause size={12} /> Pause</> : <><Play size={12} /> Resume</>}
          </button>
          <button onClick={() => setEvents([])} className="btn btn-ghost btn-sm flex items-center gap-1.5">
            <Trash2 size={12} /> Clear
          </button>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: 'Events',          value: counts.total,    color: 'var(--cyan)' },
            { label: 'Vulnerabilities', value: counts.vulns,    color: 'var(--red)' },
            { label: 'Critical',        value: counts.critical, color: 'var(--red)' },
            { label: 'Scans',           value: counts.scans,    color: 'var(--green)' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-3">
              <div className="text-xl font-bold" style={{ color }}>{value}</div>
              <div className="t-label mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Filter bar */}
        <div className="flex gap-1 p-1 rounded-xl"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', width: 'fit-content' }}>
          {FILTERS.map(({ id, label }) => (
            <button key={id} onClick={() => setFilter(id)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                background: filter === id ? 'var(--bg-elevated)' : 'transparent',
                color: filter === id ? 'var(--text-primary)' : 'var(--text-muted)',
                border: filter === id ? '1px solid var(--border-strong)' : '1px solid transparent',
              }}>
              {label}
            </button>
          ))}
        </div>

        {/* Feed */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
            <div className="flex items-center gap-2">
              <Activity size={12} style={{ color: 'var(--text-muted)' }} />
              <span className="t-subheading">Event Stream</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="t-small">{filtered.length} events</span>
              {running && (
                <span className="badge badge-info" style={{ fontSize: 10 }}>
                  <span className="w-1.5 h-1.5 rounded-full pulse" style={{ background: 'currentColor' }} />
                  Live
                </span>
              )}
            </div>
          </div>

          <div style={{ maxHeight: 520, overflowY: 'auto' }}>
            {filtered.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="No activity recorded"
                description={running
                  ? 'Launch a scan from Scan Center to see live events here'
                  : 'Resume the feed and launch a scan to see events'
                }
              />
            ) : (
              filtered.map(event => <EventRow key={event.id} event={event} />)
            )}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}
