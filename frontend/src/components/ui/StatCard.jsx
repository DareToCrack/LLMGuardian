import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ icon: Icon, label, value, sub, color = 'var(--cyan)', trend }) {
  const isPositiveTrend = trend >= 0;

  return (
    <div
      className="card card-interactive p-4 flex flex-col gap-3"
      style={{ '--card-color': color }}
    >
      <div className="flex items-center justify-between">
        <div
          className="flex items-center justify-center w-8 h-8 rounded-lg"
          style={{ background: `${color}14`, border: `1px solid ${color}28` }}
        >
          <Icon size={15} style={{ color }} />
        </div>

        {trend !== undefined && trend !== null && (
          <div
            className="flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
            style={{
              background: isPositiveTrend ? 'var(--green-dim)' : 'var(--red-dim)',
              color: isPositiveTrend ? 'var(--green)' : 'var(--red)',
            }}
          >
            {isPositiveTrend
              ? <TrendingUp size={10} />
              : <TrendingDown size={10} />
            }
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <div>
        <div
          className="text-2xl font-bold tracking-tight count-up"
          style={{ color: 'var(--text-primary)', letterSpacing: '-0.5px' }}
        >
          {value}
        </div>
        <div className="text-xs font-medium mt-0.5" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </div>
        {sub && (
          <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {sub}
          </div>
        )}
      </div>

      {/* Bottom accent line */}
      <div
        className="h-px w-full rounded-full opacity-30"
        style={{ background: `linear-gradient(90deg, ${color}, transparent)` }}
      />
    </div>
  );
}
