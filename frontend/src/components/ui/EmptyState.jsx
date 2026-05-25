export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      {Icon && (
        <div
          className="flex items-center justify-center w-12 h-12 rounded-xl mb-4"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)' }}
        >
          <Icon size={20} style={{ color: 'var(--text-muted)' }} />
        </div>
      )}
      <div className="text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>{title}</div>
      {description && (
        <div className="text-xs max-w-xs" style={{ color: 'var(--text-muted)' }}>{description}</div>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
