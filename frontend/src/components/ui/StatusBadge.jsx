const STATUS = {
  pending:        { label: 'Pending',       cls: 'badge-medium',  pulse: false },
  running:        { label: 'Running',       cls: 'badge-info',    pulse: true  },
  completed:      { label: 'Completed',     cls: 'badge-low',     pulse: false },
  failed:         { label: 'Failed',        cls: 'badge-critical',pulse: false },
  cancelled:      { label: 'Cancelled',     cls: 'badge-neutral', pulse: false },
  open:           { label: 'Open',          cls: 'badge-high',    pulse: false },
  confirmed:      { label: 'Confirmed',     cls: 'badge-critical',pulse: false },
  false_positive: { label: 'False Positive',cls: 'badge-neutral', pulse: false },
  remediated:     { label: 'Remediated',    cls: 'badge-low',     pulse: false },
  accepted:       { label: 'Accepted',      cls: 'badge-purple',  pulse: false },
};

export default function StatusBadge({ status }) {
  const { label, cls, pulse } = STATUS[status] || { label: status, cls: 'badge-neutral', pulse: false };
  return (
    <span className={`badge ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${pulse ? 'pulse' : ''}`} style={{ background: 'currentColor' }} />
      {label}
    </span>
  );
}
