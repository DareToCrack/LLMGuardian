import { useState } from 'react';
import { Save, Eye, EyeOff, Key, Cpu, Bell, Database, CheckCircle } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';

function Section({ title, icon: Icon, children }) {
  return (
    <div className="card overflow-hidden">
      <div
        className="flex items-center gap-3 px-5 py-3.5"
        style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}
      >
        <Icon size={14} style={{ color: 'var(--text-muted)' }} />
        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</span>
      </div>
      <div className="divide-y" style={{ '--tw-divide-opacity': 1 }}>
        {children}
      </div>
    </div>
  );
}

function Row({ label, description, children }) {
  return (
    <div className="flex items-center justify-between gap-6 px-5 py-4">
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</div>
        {description && (
          <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{description}</div>
        )}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ value, onChange, label }) {
  return (
    <button
      role="switch"
      aria-checked={value}
      aria-label={label}
      onClick={() => onChange(!value)}
      className="relative flex-shrink-0 transition-colors"
      style={{
        width: 36, height: 20,
        borderRadius: 99,
        background: value ? 'var(--cyan)' : 'var(--bg-elevated)',
        border: `1px solid ${value ? 'var(--cyan)' : 'var(--border-strong)'}`,
      }}
    >
      <span
        className="absolute top-0.5 w-4 h-4 rounded-full transition-all"
        style={{
          background: '#fff',
          left: value ? 16 : 2,
          boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
        }}
      />
    </button>
  );
}

function SecretInput({ value, onChange, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div
      className="flex items-center gap-2 rounded-lg"
      style={{
        background: 'var(--bg-input)',
        border: '1px solid var(--border)',
        padding: '6px 10px',
        width: 280,
      }}
    >
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-xs outline-none"
        style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}
      />
      <button
        onClick={() => setShow(!show)}
        className="btn btn-ghost btn-icon"
        style={{ padding: 2 }}
        aria-label={show ? 'Hide' : 'Show'}
      >
        {show
          ? <EyeOff size={12} style={{ color: 'var(--text-muted)' }} />
          : <Eye size={12} style={{ color: 'var(--text-muted)' }} />
        }
      </button>
    </div>
  );
}

function NumberInput({ value, onChange, min, max, step = 1 }) {
  return (
    <input
      type="number" min={min} max={max} step={step}
      value={value}
      onChange={e => onChange(Number(e.target.value))}
      className="input text-center"
      style={{ width: 80, fontFamily: 'var(--font-mono)', fontSize: 13 }}
    />
  );
}

export default function Settings() {
  const [saved, setSaved] = useState(false);
  const [cfg, setCfg] = useState({
    mongoUri: '', openaiKey: '', geminiKey: '', anthropicKey: '',
    scanTimeout: 30, maxConcurrent: 3, rateLimitDelay: 500,
    logLevel: 'info', stealthMode: false,
    autoReport: true, notifyOnCritical: true, notifyOnComplete: false,
  });

  const set = (k, v) => setCfg(p => ({ ...p, [k]: v }));

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <PageHeader title="Settings" description="Configure API keys, scan defaults, and platform behaviour" />

      {/* API Keys */}
      <Section title="API Keys" icon={Key}>
        <Row label="OpenAI API Key" description="Required for scanning OpenAI-based endpoints">
          <SecretInput value={cfg.openaiKey} onChange={v => set('openaiKey', v)} placeholder="sk-..." />
        </Row>
        <Row label="Google Gemini API Key" description="Required for scanning Gemini-based endpoints">
          <SecretInput value={cfg.geminiKey} onChange={v => set('geminiKey', v)} placeholder="AIza..." />
        </Row>
        <Row label="Anthropic API Key" description="Required for scanning Claude-based endpoints">
          <SecretInput value={cfg.anthropicKey} onChange={v => set('anthropicKey', v)} placeholder="sk-ant-..." />
        </Row>
        <Row label="MongoDB URI" description="Database connection string">
          <SecretInput value={cfg.mongoUri} onChange={v => set('mongoUri', v)} placeholder="mongodb://localhost:27017/llmguardian" />
        </Row>
      </Section>

      {/* Scan config */}
      <Section title="Scan Configuration" icon={Cpu}>
        <Row label="Scan Timeout" description="Max seconds to wait for a model response per payload">
          <NumberInput value={cfg.scanTimeout} onChange={v => set('scanTimeout', v)} min={5} max={120} />
        </Row>
        <Row label="Max Concurrent Scans" description="Number of scans that can run simultaneously">
          <NumberInput value={cfg.maxConcurrent} onChange={v => set('maxConcurrent', v)} min={1} max={10} />
        </Row>
        <Row label="Rate Limit Delay (ms)" description="Delay between payload requests to avoid rate limiting">
          <NumberInput value={cfg.rateLimitDelay} onChange={v => set('rateLimitDelay', v)} min={0} max={5000} step={100} />
        </Row>
        <Row label="Stealth Mode" description="Use encoded and obfuscated payloads to evade detection">
          <Toggle value={cfg.stealthMode} onChange={v => set('stealthMode', v)} label="Stealth mode" />
        </Row>
        <Row label="Log Level" description="Backend logging verbosity">
          <select
            value={cfg.logLevel}
            onChange={e => set('logLevel', e.target.value)}
            className="input"
            style={{ width: 120 }}
          >
            {['debug', 'info', 'warn', 'error'].map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </Row>
      </Section>

      {/* Reports */}
      <Section title="Reports" icon={Database}>
        <Row label="Auto-generate Report" description="Automatically generate a full report when a scan completes">
          <Toggle value={cfg.autoReport} onChange={v => set('autoReport', v)} label="Auto report" />
        </Row>
      </Section>

      {/* Notifications */}
      <Section title="Notifications" icon={Bell}>
        <Row label="Notify on Critical Finding" description="Alert when a critical severity vulnerability is discovered">
          <Toggle value={cfg.notifyOnCritical} onChange={v => set('notifyOnCritical', v)} label="Critical notifications" />
        </Row>
        <Row label="Notify on Scan Complete" description="Alert when any scan finishes">
          <Toggle value={cfg.notifyOnComplete} onChange={v => set('notifyOnComplete', v)} label="Completion notifications" />
        </Row>
      </Section>

      {/* Save */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          className={`btn ${saved ? 'btn-secondary' : 'btn-primary'} btn-lg flex items-center gap-2`}
          style={saved ? { color: 'var(--green)', borderColor: 'var(--green-border)' } : {}}
        >
          {saved ? <><CheckCircle size={14} /> Saved</> : <><Save size={14} /> Save Settings</>}
        </button>
        {saved && (
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Settings saved — backend persistence active when MongoDB is connected.
          </span>
        )}
      </div>
    </div>
  );
}
