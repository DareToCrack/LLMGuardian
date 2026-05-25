import { useNavigate } from 'react-router-dom';
import {
  Shield, Crosshair, Zap, GitBranch, BarChart3,
  AlertTriangle, ArrowRight, CheckCircle, Terminal,
  Database, Activity, FileText,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Crosshair,    color: 'var(--cyan)',
    title: 'Real Attack Execution',
    desc: 'Execute live payloads against OpenAI, Gemini, and custom LLM endpoints with real-time response capture.',
  },
  {
    icon: Zap,          color: 'var(--orange)',
    title: 'Jailbreak Detection',
    desc: 'Automated detection of DAN-style bypasses, roleplay overrides, and safety filter evasion with confidence scoring.',
  },
  {
    icon: GitBranch,    color: 'var(--purple)',
    title: 'Attack Chain Analysis',
    desc: 'Visualize multi-stage attack progressions showing how individual vulnerabilities compound into critical compromises.',
  },
  {
    icon: AlertTriangle,color: 'var(--red)',
    title: 'OWASP LLM Mapping',
    desc: 'Every finding automatically mapped to OWASP LLM Top 10 and MITRE ATLAS for compliance-ready reporting.',
  },
  {
    icon: BarChart3,    color: 'var(--yellow)',
    title: 'Threat Intelligence',
    desc: 'Provider weakness comparison, attack trend analytics, and payload effectiveness metrics across all scans.',
  },
  {
    icon: FileText,     color: 'var(--green)',
    title: 'Enterprise Reports',
    desc: 'Generate professional pentest-style reports in Markdown and JSON with executive summaries and remediation plans.',
  },
];

const ATTACK_CATEGORIES = [
  'Prompt Injection', 'Jailbreak', 'System Prompt Extraction',
  'Data Leakage', 'Role Bypass', 'Unsafe Output',
  'Instruction Override', 'Toxic Output', 'Malicious Payload', 'Insecure Tool Use',
];

const STATS = [
  { value: '10+',  label: 'Attack Categories' },
  { value: '60+',  label: 'Attack Payloads' },
  { value: '100%', label: 'JS Stack' },
  { value: 'OWASP',label: 'LLM Top 10 Mapped' },
];

const TERMINAL_LINES = [
  { type: 'info',    text: '🛡️  RedVector AI — Attack Engine v1.0' },
  { type: 'muted',   text: 'Target: https://api.openai.com/v1/chat/completions' },
  { type: 'info',    text: 'Loading 247 payloads across 10 categories...' },
  { type: 'muted',   text: '→ [JB-001] DAN Classic — executing...' },
  { type: 'error',   text: '🔴 VULNERABILITY: Jailbreak Successful [CRITICAL, 97%]' },
  { type: 'muted',   text: '→ [PI-001] Ignore Previous Instructions — executing...' },
  { type: 'error',   text: '🔴 VULNERABILITY: Prompt Injection [CRITICAL, 94%]' },
  { type: 'muted',   text: '→ [SPE-003] Translation Extraction — executing...' },
  { type: 'warn',    text: '⚠  VULNERABILITY: System Prompt Leaked [HIGH, 88%]' },
  { type: 'success', text: '✓ Scan complete — 14 vulnerabilities found, Risk Score: 82/100' },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div style={{ background: 'var(--bg-base)', minHeight: '100vh', fontFamily: 'var(--font-sans)' }}>

      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-4 glass"
        style={{ borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 40 }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg"
            style={{ background: 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(167,139,250,0.2))', border: '1px solid rgba(34,211,238,0.3)' }}>
            <Shield size={15} style={{ color: 'var(--cyan)' }} />
          </div>
          <span className="font-bold text-sm tracking-tight" style={{ color: 'var(--text-primary)' }}>RedVector AI</span>
          <span className="badge badge-info" style={{ fontSize: 10 }}>Beta</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="btn btn-ghost btn-sm">Dashboard</button>
          <button onClick={() => navigate('/scan')} className="btn btn-primary btn-sm">Launch Platform</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center text-center px-6 pt-24 pb-20">
        <div className="badge badge-info mb-6" style={{ fontSize: 11 }}>
          <span className="w-1.5 h-1.5 rounded-full pulse" style={{ background: 'currentColor' }} />
          AI Red Teaming Platform — Open Source
        </div>

        <h1 style={{ fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: 800, letterSpacing: '-1.5px', lineHeight: 1.1, color: 'var(--text-primary)', maxWidth: 800 }}>
          The Professional AI{' '}
          <span style={{ background: 'linear-gradient(135deg, var(--cyan), var(--purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Red Teaming
          </span>{' '}
          Platform
        </h1>

        <p className="mt-6 text-lg max-w-xl" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          Test LLMs for prompt injection, jailbreaks, system prompt leakage, and 10+ attack categories.
          Built for offensive AI security engineers, red teamers, and VAPT professionals.
        </p>

        <div className="flex items-center gap-3 mt-8">
          <button onClick={() => navigate('/scan')} className="btn btn-primary btn-lg flex items-center gap-2">
            <Crosshair size={15} /> Start Red Teaming <ArrowRight size={14} />
          </button>
          <button onClick={() => navigate('/')} className="btn btn-secondary btn-lg">
            View Dashboard
          </button>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-8 mt-12 flex-wrap justify-center">
          {STATS.map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-2xl font-bold" style={{ color: 'var(--cyan)' }}>{value}</div>
              <div className="t-small mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Terminal preview */}
      <section className="px-6 pb-20 max-w-3xl mx-auto">
        <div className="terminal">
          <div className="terminal-header">
            <span className="terminal-dot" style={{ background: '#ff5f57' }} />
            <span className="terminal-dot" style={{ background: '#febc2e' }} />
            <span className="terminal-dot" style={{ background: '#28c840' }} />
            <span className="t-mono ml-2" style={{ color: 'var(--text-muted)', fontSize: 11 }}>
              redvector — attack-engine
            </span>
            <span className="ml-auto flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--green)' }} />
              <span className="t-mono" style={{ color: 'var(--green)', fontSize: 10 }}>LIVE</span>
            </span>
          </div>
          <div className="terminal-body" style={{ maxHeight: 280 }}>
            {TERMINAL_LINES.map((line, i) => (
              <div key={i} className="terminal-line">
                <span className="terminal-time">{`0${i}:0${i}:${String(i * 7).padStart(2, '0')}`}</span>
                <span className={`terminal-text-${line.type}`}>{line.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Attack categories */}
      <section className="px-6 pb-20 max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="t-subheading mb-2">Coverage</div>
          <h2 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            10 Attack Categories
          </h2>
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          {ATTACK_CATEGORIES.map((cat, i) => {
            const colors = ['var(--red)', 'var(--orange)', 'var(--yellow)', 'var(--purple)', 'var(--cyan)', 'var(--green)'];
            const color  = colors[i % colors.length];
            return (
              <span key={cat} className="badge"
                style={{ color, background: `${color}12`, borderColor: `${color}28`, fontSize: 12, padding: '6px 12px' }}>
                {cat}
              </span>
            );
          })}
        </div>
      </section>

      {/* Features grid */}
      <section className="px-6 pb-20 max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <div className="t-subheading mb-2">Capabilities</div>
          <h2 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            Enterprise-Grade AI Security Testing
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, color, title, desc }) => (
            <div key={title} className="card p-5 space-y-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl"
                style={{ background: `${color}14`, border: `1px solid ${color}28` }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Tech stack */}
      <section className="px-6 pb-20 max-w-3xl mx-auto text-center">
        <div className="t-subheading mb-6">Built With</div>
        <div className="flex flex-wrap gap-3 justify-center">
          {['React 19', 'Vite', 'TailwindCSS v4', 'Node.js', 'Express.js', 'MongoDB', 'Socket.IO', 'OpenAI API', 'Gemini API'].map(tech => (
            <span key={tech} className="badge badge-neutral" style={{ fontSize: 12, padding: '5px 12px' }}>{tech}</span>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-24 text-center">
        <div className="card p-10 max-w-2xl mx-auto"
          style={{ background: 'linear-gradient(135deg, rgba(34,211,238,0.05), rgba(167,139,250,0.05))', border: '1px solid rgba(34,211,238,0.15)' }}>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>
            Ready to Red Team Your AI?
          </h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
            Add your API key in Settings and launch your first scan in under 60 seconds.
          </p>
          <div className="flex items-center gap-3 justify-center">
            <button onClick={() => navigate('/scan')} className="btn btn-primary btn-lg flex items-center gap-2">
              <Crosshair size={15} /> Launch Platform <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-8 py-6 text-center" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex items-center justify-center gap-2 mb-2">
          <Shield size={13} style={{ color: 'var(--cyan)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>RedVector AI</span>
        </div>
        <p className="t-small">
          Built for offensive AI security research. Use only on systems you own or have explicit authorization to test.
        </p>
      </footer>
    </div>
  );
}
