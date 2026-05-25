const SEV = {
  critical: { label: 'Critical', cls: 'badge-critical' },
  high:     { label: 'High',     cls: 'badge-high' },
  medium:   { label: 'Medium',   cls: 'badge-medium' },
  low:      { label: 'Low',      cls: 'badge-low' },
  info:     { label: 'Info',     cls: 'badge-info' },
};

export default function SeverityBadge({ severity, dot = false }) {
  const { label, cls } = SEV[severity] || SEV.info;
  return (
    <span className={`badge ${cls}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'currentColor' }} />}
      {label}
    </span>
  );
}
