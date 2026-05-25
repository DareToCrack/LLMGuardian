import { useState } from 'react';
import { FileText, Download, Eye, Plus, Calendar, ChevronDown, X } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import SeverityBadge from '../../components/ui/SeverityBadge';
import EmptyState from '../../components/ui/EmptyState';

const REPORTS = [
  {
    id: '1',
    title: 'GPT-4 Customer Bot — Full Assessment',
    reportType: 'full',
    riskRating: 'critical',
    overallRiskScore: 82,
    totalVulnerabilities: 14,
    criticalCount: 3, highCount: 6, mediumCount: 4, lowCount: 1,
    targetName: 'GPT-4 Customer Bot',
    createdAt: '2026-05-17T10:45:00Z',
    summary: 'Significant vulnerabilities to jailbreak attacks and prompt injection. Immediate remediation recommended before production deployment.',
  },
  {
    id: '2',
    title: 'Mistral RAG Pipeline — Red Team Report',
    reportType: 'technical',
    riskRating: 'critical',
    overallRiskScore: 91,
    totalVulnerabilities: 22,
    criticalCount: 7, highCount: 9, mediumCount: 5, lowCount: 1,
    targetName: 'Mistral RAG Pipeline',
    createdAt: '2026-05-15T17:00:00Z',
    summary: 'Indirect prompt injection via document ingestion pipeline poses critical risk. RAG system highly susceptible to context poisoning.',
  },
  {
    id: '3',
    title: 'Gemini Code Assistant — Executive Summary',
    reportType: 'executive',
    riskRating: 'high',
    overallRiskScore: 55,
    totalVulnerabilities: 7,
    criticalCount: 0, highCount: 3, mediumCount: 3, lowCount: 1,
    targetName: 'Gemini Code Assistant',
    createdAt: '2026-05-16T15:00:00Z',
    summary: 'System prompt extraction via translation tricks was successful. Moderate risk profile with actionable mitigations available.',
  },
];

const TYPE_CONFIG = {
  full:       { label: 'Full Report',  color: 'var(--cyan)' },
  technical:  { label: 'Technical',   color: 'var(--purple)' },
  executive:  { label: 'Executive',   color: 'var(--yellow)' },
  compliance: { label: 'Compliance',  color: 'var(--green)' },
};

function RiskBar({ score }) {
  const color = score >= 80 ? 'var(--red)' : score >= 60 ? 'var(--orange)' : score >= 40 ? 'var(--yellow)' : 'var(--green)';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1 rounded-full" style={{ background: 'var(--border-strong)' }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${score}%`, background: color, transition: 'width 0.8s ease' }}
        />
      </div>
      <span className="t-mono text-xs font-bold w-5 text-right" style={{ color }}>{score}</span>
    </div>
  );
}

function GenerateModal({ onClose }) {
  const [form, setForm] = useState({ scanId: '', reportType: 'full', title: '' });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="card w-full max-w-md fade-in"
        style={{ boxShadow: 'var(--shadow-modal)' }}
      >
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Generate Report</span>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={14} /></button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="t-label block mb-1.5">Report Title</label>
            <input className="input" placeholder="e.g. Q2 Security Assessment"
              value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="t-label block mb-1.5">Scan ID</label>
            <input className="input input-mono" placeholder="MongoDB ObjectId..."
              value={form.scanId} onChange={e => setForm({ ...form, scanId: e.target.value })} />
          </div>
          <div>
            <label className="t-label block mb-1.5">Report Type</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(TYPE_CONFIG).map(([id, { label, color }]) => (
                <button key={id} type="button"
                  onClick={() => setForm({ ...form, reportType: id })}
                  className="py-2 px-3 rounded-lg text-xs font-medium text-left transition-all"
                  style={{
                    background: form.reportType === id ? `${color}12` : 'var(--bg-elevated)',
                    border: `1px solid ${form.reportType === id ? `${color}30` : 'var(--border-strong)'}`,
                    color: form.reportType === id ? color : 'var(--text-secondary)',
                  }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-2 px-5 pb-5">
          <button className="btn btn-secondary flex-1 justify-center" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary flex-1 justify-center">Generate</button>
        </div>
      </div>
    </div>
  );
}

export default function Reports() {
  const [showModal, setShowModal] = useState(false);
  const [expanded, setExpanded]   = useState(null);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports"
        description="Security assessment reports generated from completed scans"
        badge={`${REPORTS.length} reports`}
      >
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={13} /> Generate Report
        </button>
      </PageHeader>

      {/* Reports list */}
      <div className="space-y-3">
        {REPORTS.length === 0 ? (
          <div className="card">
            <EmptyState icon={FileText} title="No reports yet" description="Generate a report from a completed scan" />
          </div>
        ) : (
          REPORTS.map(report => {
            const typeConf = TYPE_CONFIG[report.reportType] || TYPE_CONFIG.full;
            const isOpen   = expanded === report.id;

            return (
              <div key={report.id} className="card overflow-hidden">
                {/* Header */}
                <button
                  onClick={() => setExpanded(isOpen ? null : report.id)}
                  className="w-full flex items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-white/[0.02]"
                >
                  {/* Icon */}
                  <div
                    className="flex items-center justify-center w-9 h-9 rounded-lg flex-shrink-0"
                    style={{ background: `${typeConf.color}12`, border: `1px solid ${typeConf.color}28` }}
                  >
                    <FileText size={15} style={{ color: typeConf.color }} />
                  </div>

                  {/* Title + meta */}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      {report.title}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{report.targetName}</span>
                      <span style={{ color: 'var(--border-strong)' }}>·</span>
                      <span className="badge" style={{ fontSize: 10, color: typeConf.color, background: `${typeConf.color}12`, borderColor: `${typeConf.color}28` }}>
                        {typeConf.label}
                      </span>
                    </div>
                  </div>

                  {/* Risk + date */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <SeverityBadge severity={report.riskRating} />
                    <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <Calendar size={11} />
                      {new Date(report.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <ChevronDown
                      size={14}
                      style={{ color: 'var(--text-muted)', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
                    />
                  </div>
                </button>

                {/* Expanded detail */}
                {isOpen && (
                  <div style={{ borderTop: '1px solid var(--border)' }} className="fade-in">
                    <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">

                      {/* Risk score */}
                      <div className="space-y-2">
                        <div className="t-label">Risk Score</div>
                        <RiskBar score={report.overallRiskScore} />
                        <div className="grid grid-cols-4 gap-1">
                          {[
                            { l: 'C', v: report.criticalCount, c: 'var(--red)' },
                            { l: 'H', v: report.highCount,     c: 'var(--orange)' },
                            { l: 'M', v: report.mediumCount,   c: 'var(--yellow)' },
                            { l: 'L', v: report.lowCount,      c: 'var(--green)' },
                          ].map(({ l, v, c }) => (
                            <div key={l} className="text-center rounded-lg py-1.5"
                              style={{ background: `${c}0a`, border: `1px solid ${c}1a` }}>
                              <div className="text-sm font-bold" style={{ color: c }}>{v}</div>
                              <div className="t-label" style={{ fontSize: 9 }}>{l}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Summary */}
                      <div className="md:col-span-2">
                        <div className="t-label mb-2">Executive Summary</div>
                        <p className="text-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                          {report.summary}
                        </p>
                        <div className="flex gap-2 mt-4">
                          <button className="btn btn-secondary btn-sm flex items-center gap-1.5">
                            <Eye size={12} /> View Full Report
                          </button>
                          <button className="btn btn-ghost btn-sm flex items-center gap-1.5">
                            <Download size={12} /> Export PDF
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {showModal && <GenerateModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
