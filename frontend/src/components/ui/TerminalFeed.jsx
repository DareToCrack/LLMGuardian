import { useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';

/**
 * Terminal-style scrolling feed for live scan output.
 * @param {Array<{type, text, timestamp}>} lines
 */
export default function TerminalFeed({ lines = [], title = 'Execution Feed', maxHeight = '320px' }) {
  const bottomRef = useRef(null);

  // Auto-scroll to bottom on new lines
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines.length]);

  const lineColor = (type) => {
    switch (type) {
      case 'success':     return '#00ff88';
      case 'error':       return '#ff3366';
      case 'warning':     return '#fbbf24';
      case 'vuln':        return '#ff8c00';
      case 'info':        return '#00d4ff';
      case 'payload':     return '#8b5cf6';
      default:            return '#8892a4';
    }
  };

  const linePrefix = (type) => {
    switch (type) {
      case 'success': return '[+]';
      case 'error':   return '[!]';
      case 'warning': return '[~]';
      case 'vuln':    return '[VULN]';
      case 'payload': return '[>>]';
      case 'info':    return '[*]';
      default:        return '[.]';
    }
  };

  return (
    <div className="rounded-xl overflow-hidden"
      style={{ background: '#0a0b0f', border: '1px solid var(--border-color)' }}>

      {/* Header bar */}
      <div className="flex items-center gap-2 px-4 py-2.5"
        style={{ background: '#0f1117', borderBottom: '1px solid var(--border-color)' }}>
        <div className="flex gap-1.5">
          <span className="w-3 h-3 rounded-full" style={{ background: '#ff3366' }} />
          <span className="w-3 h-3 rounded-full" style={{ background: '#fbbf24' }} />
          <span className="w-3 h-3 rounded-full" style={{ background: '#00ff88' }} />
        </div>
        <Terminal size={12} style={{ color: 'var(--text-muted)', marginLeft: '8px' }} />
        <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{title}</span>
      </div>

      {/* Feed content */}
      <div
        className="p-4 font-mono text-xs overflow-y-auto space-y-1"
        style={{ maxHeight, minHeight: '120px' }}
      >
        {lines.length === 0 ? (
          <div style={{ color: 'var(--text-muted)' }}>
            <span style={{ color: '#00d4ff' }}>llmguardian@redteam</span>
            <span style={{ color: '#8892a4' }}>:~$ </span>
            <span className="animate-pulse">_</span>
          </div>
        ) : (
          lines.map((line, i) => (
            <div key={i} className="flex gap-2 leading-relaxed">
              <span className="flex-shrink-0 w-16 text-right" style={{ color: 'var(--text-muted)' }}>
                {line.timestamp
                  ? new Date(line.timestamp).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
                  : ''}
              </span>
              <span className="flex-shrink-0 w-14" style={{ color: lineColor(line.type) }}>
                {linePrefix(line.type)}
              </span>
              <span style={{ color: lineColor(line.type), wordBreak: 'break-all' }}>
                {line.text}
              </span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
