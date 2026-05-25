/**
 * Animated circular progress ring.
 */
export default function ProgressRing({ progress = 0, size = 80, strokeWidth = 6, color = '#00d4ff' }) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="#1e2130" strokeWidth={strokeWidth} />
        <circle cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.4s ease', filter: `drop-shadow(0 0 4px ${color})` }} />
      </svg>
      <div className="absolute text-sm font-bold font-mono" style={{ color }}>
        {progress}%
      </div>
    </div>
  );
}
