export default function PageHeader({ title, description, children, badge }) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="t-heading" style={{ fontSize: 17 }}>{title}</h1>
          {badge && (
            <span className="badge badge-neutral">{badge}</span>
          )}
        </div>
        {description && (
          <p className="t-body mt-0.5" style={{ fontSize: 13 }}>{description}</p>
        )}
      </div>
      {children && (
        <div className="flex items-center gap-2 flex-shrink-0 ml-4">{children}</div>
      )}
    </div>
  );
}
