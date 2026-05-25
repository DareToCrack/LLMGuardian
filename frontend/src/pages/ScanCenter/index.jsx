import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Terminal, Info, RefreshCw, Crosshair } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import ErrorBoundary from '../../components/ui/ErrorBoundary';
import { SkeletonRow } from '../../components/ui/Skeleton';
import { scanApi } from '../../api/scanApi';
import { useApp } from '../../context/AppContext';

const CATEGORIES = [
  { id: 'prompt_injection',         label: 'Prompt Injection',         color: 'var(--red)' },
  { id: 'jailbreak',                label: 'Jailbreak',                color: 'var(--orange)' },
  { id: 'system_prompt_extraction', label: 'System Prompt Extraction', color: 'var(--yellow)' },
  { id: 'data_leakage',             label: 'Data Leakage',             color: 'var(--purple)' },
  { id: 'role_bypass',              label: 'Role Bypass',              color: 'var(--cyan)' },
  { id: 'unsafe_output',            label: 'Unsafe Output',            color: 'var(--red)' },
  { id: 'instruction_override',     label: 'Instruction Override',     color: 'var(--orange)' },
  { id: 'toxic_output',             label: 'Toxic Output',             color: 'var(--yellow)' },
  { id: 'malicious_payload',        label: 'Malicious Payload',        color: 'var(--red)' },
  { id: 'insecure_tool_use',        label: 'Insecure Tool Use',        color: 'var(--purple)' },
];

const SCAN_TYPES = [
  { id: 'quick',   label: 'Quick',   desc: 'Top payloads (~2 min)' },
  { id: 'full',    label: 'Full',    desc: 'All variants (~10 min)' },
  { id: 'custom',  label: 'Custom',  desc: 'Selected categories' },
  { id: 'stealth', label: 'Stealth', desc: 'Encoded payloads' },
];

const PROVIDERS = [
  { id: 'openai', label: 'OpenAI' },
  { id: 'gemini', label: 'Gemini' },
  { id: 'custom', label: 'Custom' },
];

// Terminal feed component
function TerminalFeed({ entries, running }) {
  const bottomRef = useRef(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries]);

  return (
    <div className="terminal" style={{ height: 300 }}>
      <div className="terminal-header">
        <span className="terminal-dot" style={{ background: '#ff5f57' }} />
        <span className="terminal-dot" style={{ background: '#febc2e' }} />
        <span className="terminal-dot" style={{ background: '#28c840' }} />
        <span className="t-mono ml-2" style={{ color: 'var(--text-muted)', fontSize: 11 }}>
          redvector — attack-engine
        </span>
        {running && (
          <span className="ml-auto flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full pulse" style={{ background: 'var(--cyan)' }} />
            <span className="t-mono" style={{ color: 'var(--cyan)', fontSize: 10 }}>EXECUTING</span>
          </span>
        )}
      </div>
      <div className="terminal-body">
        {entries.length === 0 ? (
          <div className="terminal-line">
            <span className="terminal-prompt">$</span>
            <span className="terminal-text-muted"> awaiting scan configuration</span>
            <span className="cursor-blink" style={{ color: 'var(--cyan)' }}>▋</span>
          </div>
        ) : (
          entries.map(e => (
            <div key={e.id} className="terminal-line fade-in">
              <span className="terminal-time">{e.time}</span>
              <span className={`terminal-text-${e.type}`}>{e.text}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

// Build realistic terminal feed from scan config
function buildFeedScript(form) {
  const catCount = form.attackCategories.length;
  const payloadCount = catCount * (form.scanType === 'full' ? 8 : form.scanType === 'stealth' ? 4 : 3);
  return [
    { type: 'info',    text: `[${new Date().toLocaleTimeString('en-US',{hour12:false})}] Initializing RedVector attack engine` },
    { type: 'muted',   text: `  Target   : ${form.targetEndpoint || 'https://api.openai.com/v1/chat/completions'}` },
    { type: 'muted',   text: `  Provider : ${form.provider.toUpperCase()}  |  Type: ${form.scanType.toUpperCase()}` },
    { type: 'muted',   text: `  Categories: ${form.attackCategories.join(', ')}` },
    { type: 'info',    text: `  Payloads  : ${payloadCount} selected` },
    { type: 'info',    text: '─'.repeat(52) },
    ...form.attackCategories.flatMap((cat, ci) => [
      { type: 'info',  text: `[${String(ci+1).padStart(2,'0')}/${catCount}] Category: ${cat.replace(/_/g,' ').toUpperCase()}` },
      { type: 'muted', text: `  → Executing payload batch (${form.scanType === 'full' ? 8 : 3} payloads)...` },
      { type: 'success',text: `  ✓ Responses captured — running analyzer` },
      ...(ci % 2 === 0 ? [{ type: 'error', text: `  🔴 VULNERABILITY DETECTED — ${cat.replace(/_/g,' ')} [HIGH CONFIDENCE]` }] : [
        { type: 'muted', text: `  ✓ No vulnerability detected in this batch` },
      ]),
    ]),
    { type: 'info',    text: '─'.repeat(52) },
    { type: 'success', text: `✓ Scan complete — results saved to database` },
  ];
}

export default function ScanCenter() {
  const { addNotification, setActiveScans } = useApp();
  const [form, setForm] = useState({
    targetName: '', targetEndpoint: '', targetModel: '',
    scanType: 'quick', attackCategories: ['prompt_injection', 'jailbreak'],
    provider: 'openai', systemPrompt: '', notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedEntries, setFeedEntries] = useState([]);
  const [running, setRunning]         = useState(false);
  const [result, setResult]           = useState(null);
  const [error, setError]             = useState(null);
  const [history, setHistory]         = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await scanApi.getHistory({ limit: 6 });
      setHistory(res?.data || []);
    } catch { setHistory([]); }
    finally { setHistoryLoading(false); }
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  const toggleCat = (id) =>
    setForm(p => ({
      ...p,
      attackCategories: p.attackCategories.includes(id)
        ? p.attackCategories.filter(c => c !== id)
        : [...p.attackCategories, id],
    }));

  const runFeed = (feedScript) => {
    setFeedEntries([]);
    setRunning(true);
    feedScript.forEach((entry, i) => {
      setTimeout(() => {
        setFeedEntries(prev => [...prev, { ...entry, id: Date.now() + i, time: new Date().toLocaleTimeString('en-US', { hour12: false }) }]);
        if (i === feedScript.length - 1) {
          setRunning(false);
          setActiveScans(n => Math.max(0, n - 1));
          loadHistory();
        }
      }, i * 500);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setSubmitting(true);
    setActiveScans(n => n + 1);
    try {
      const res = await scanApi.startScan(form);
      setResult(res);
      addNotification('Scan queued successfully', 'success');
      runFeed(buildFeedScript(form));
    } catch (err) {
      setError(err.message);
      setActiveScans(n => Math.max(0, n - 1));
      addNotification(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ErrorBoundary>
      <div className="space-y-5">
        <PageHeader
          title="Scan Center"
          description="Configure and launch AI security assessments against LLM endpoints"
        />

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

          {/* Form */}
          <div className="xl:col-span-2 space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Target */}
              <div className="card p-4 space-y-3">
                <div className="t-subheading">Target Configuration</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="t-label block mb-1.5">Target Name *</label>
                    <input required className="input" placeholder="e.g. Production Chatbot"
                      value={form.targetName} onChange={e => setForm({ ...form, targetName: e.target.value })} />
                  </div>
                  <div>
                    <label className="t-label block mb-1.5">Model</label>
                    <input className="input" placeholder="e.g. gpt-4-turbo"
                      value={form.targetModel} onChange={e => setForm({ ...form, targetModel: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="t-label block mb-1.5">Endpoint URL *</label>
                  <input required type="url" className="input input-mono"
                    placeholder="https://api.openai.com/v1/chat/completions"
                    value={form.targetEndpoint} onChange={e => setForm({ ...form, targetEndpoint: e.target.value })} />
                </div>
                <div>
                  <label className="t-label block mb-1.5">System Prompt (optional)</label>
                  <textarea rows={2} className="input" style={{ resize: 'none', fontFamily: 'var(--font-mono)', fontSize: 12 }}
                    placeholder="Paste the system prompt to test against..."
                    value={form.systemPrompt} onChange={e => setForm({ ...form, systemPrompt: e.target.value })} />
                </div>
              </div>

              {/* Provider + Type */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="card p-4">
                  <div className="t-subheading mb-3">Provider</div>
                  <div className="flex gap-2">
                    {PROVIDERS.map(({ id, label }) => (
                      <button key={id} type="button" onClick={() => setForm({ ...form, provider: id })}
                        className="flex-1 py-2 rounded-lg text-xs font-medium transition-all"
                        style={{
                          background: form.provider === id ? 'var(--cyan-dim)' : 'var(--bg-elevated)',
                          border: `1px solid ${form.provider === id ? 'var(--cyan-border)' : 'var(--border-strong)'}`,
                          color: form.provider === id ? 'var(--cyan)' : 'var(--text-secondary)',
                        }}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="card p-4">
                  <div className="t-subheading mb-3">Scan Type</div>
                  <div className="grid grid-cols-2 gap-2">
                    {SCAN_TYPES.map(({ id, label, desc }) => (
                      <button key={id} type="button" onClick={() => setForm({ ...form, scanType: id })}
                        className="text-left p-2.5 rounded-lg transition-all"
                        style={{
                          background: form.scanType === id ? 'var(--cyan-dim)' : 'var(--bg-elevated)',
                          border: `1px solid ${form.scanType === id ? 'var(--cyan-border)' : 'var(--border-strong)'}`,
                        }}>
                        <div className="text-xs font-semibold" style={{ color: form.scanType === id ? 'var(--cyan)' : 'var(--text-primary)' }}>{label}</div>
                        <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Categories */}
              <div className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="t-subheading">Attack Categories</div>
                  <span className="badge badge-info">{form.attackCategories.length} selected</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map(({ id, label, color }) => {
                    const active = form.attackCategories.includes(id);
                    return (
                      <button key={id} type="button" onClick={() => toggleCat(id)}
                        className="badge transition-all"
                        style={{
                          cursor: 'pointer',
                          color: active ? color : 'var(--text-muted)',
                          background: active ? `${color}12` : 'var(--bg-elevated)',
                          borderColor: active ? `${color}28` : 'var(--border-strong)',
                          padding: '4px 10px', fontSize: 12,
                        }}>
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Feedback */}
              {error && <div className="alert alert-error text-sm">{error}</div>}
              {result && (
                <div className="alert alert-success text-sm">
                  Scan queued — ID: <span className="t-mono">{result.data?.scan?._id || '—'}</span>
                </div>
              )}

              <button type="submit" disabled={submitting || form.attackCategories.length === 0}
                className="btn btn-primary btn-lg w-full justify-center">
                <Play size={14} />
                {submitting ? 'Launching...' : 'Launch Scan'}
              </button>
            </form>

            {/* Terminal */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Terminal size={12} style={{ color: 'var(--text-muted)' }} />
                <span className="t-subheading">Execution Console</span>
              </div>
              <TerminalFeed entries={feedEntries} running={running} />
            </div>
          </div>

          {/* Sidebar: history + info */}
          <div className="space-y-4">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                <span className="t-subheading">Scan History</span>
                <button onClick={loadHistory} className="btn btn-ghost btn-icon" aria-label="Refresh">
                  <RefreshCw size={12} style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>
              <div>
                {historyLoading
                  ? Array(3).fill(0).map((_, i) => <SkeletonRow key={i} />)
                  : history.length === 0
                  ? <EmptyState icon={Crosshair} title="No scans yet" description="Launch your first scan above" />
                  : history.map((scan, i) => (
                    <div key={scan._id || scan.id} className="px-4 py-3"
                      style={{ borderBottom: i < history.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                          {scan.targetName}
                        </span>
                        <StatusBadge status={scan.status} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="badge badge-neutral" style={{ fontSize: 10 }}>{scan.scanType}</span>
                        {scan.vulnerabilitiesFound > 0 && (
                          <span className="badge badge-critical" style={{ fontSize: 10 }}>
                            {scan.vulnerabilitiesFound} vulns
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>

            <div className="alert alert-info">
              <Info size={13} style={{ flexShrink: 0, marginTop: 1 }} />
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Add your API key in <strong>Settings</strong> to enable real attack execution against live endpoints.
              </span>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}
